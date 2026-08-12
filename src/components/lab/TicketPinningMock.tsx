import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  DEFAULT_THEME,
  LG,
  MD,
  PALETTE,
  SM,
  Stepper,
  Tabs,
  Tag,
  Tooltip,
  getColor,
} from "@zendesk-ui/react-components";

import AppsBar from "../ticket/AppsBar";
import ChangeMetadata from "../ticket/ChangeMetadata";
import CustomTasksPanel, { type Task } from "../ticket/CustomTasksPanel";
import PinControl from "../ticket/PinControl";
import PinCycleControl from "./PinCycleControl";
import PinHoldControl from "./PinHoldControl";
import ScheduleGate from "../ticket/ScheduleGate";
import WidgetIconButton from "../ticket/WidgetIconButton";
import WidgetTitle from "../ticket/WidgetTitle";
import {
  ApprovalDraftCard,
  ApprovalRequestsWidget,
  ScheduleWidget,
  StaticWidget,
  type ApprovalRequestsWidgetLayout,
} from "../ticket/WorkflowWidgets";
import {
  ApprovalDraftEditor,
  type ApprovalDraft,
} from "../ticket/ApprovalRequestsList";
import StillOnSelect from "../ticket/StillOnSelect";
import ScheduleEditor from "../ScheduleEditor";
import { MOCK_APPROVALS } from "../ticket/approvalsData";
import StageMoveNotification from "../ticket/StageMoveNotification";
import {
  MOVE_TOAST_DISMISS_MS,
  STAGE_ARRIVAL,
  buildMoveLines,
} from "../ticket/stageMoveMessage";
import PinIcon from "../../icons/central-icon-system/pin-stroke.svg?react";
import { getStageTagStyle } from "../stageColors";

/**
 * The pinning behaviour on its own, so approaches to it can be tried without a
 * ticket behind them. A section lives in one of two places, never both: pinned
 * into the Details tab, or in its side panel. Each stage places the sections
 * nobody has moved, and a pin or unpin holds from then on.
 *
 * The cards, the dock, the pin controls, and the Scheduled dates accordion are
 * the real components. The side panels are stand-ins — what a section says once
 * it's in one isn't what this is for.
 */

// The stage's own name and the label the stepper and header tag show for it,
// which differ for Approvals the same way they do in the ticket.
const STAGES = [
  { id: "Draft", label: "Draft" },
  { id: "Approvals", label: "Pending approval" },
  { id: "Scheduled", label: "Scheduled" },
  { id: "Implementation", label: "Implementation" },
  { id: "Review", label: "Review" },
  { id: "Closed", label: "Closed" },
] as const;

type Stage = (typeof STAGES)[number]["id"];

type Section = "approvals" | "tasks" | "schedule" | "comments";

// What each stage puts in Details on its own, mirroring the rules the ticket
// applies today. No stage pins the conversation — it's only ever pinned by hand.
const PINNED_BY_STAGE: Record<Stage, Section[]> = {
  Draft: ["approvals", "tasks"],
  Approvals: ["approvals"],
  Scheduled: ["schedule"],
  Implementation: ["tasks"],
  Review: ["tasks"],
  Closed: [],
};

// Lowercase, for the accessible labels on the pin controls.
const SECTION_LABELS: Record<Section, string> = {
  approvals: "approval requests",
  tasks: "tasks",
  schedule: "schedule",
  comments: "comments",
};

const PANEL_TITLES: Record<Section, string> = {
  approvals: "Approval requests",
  tasks: "Tasks",
  schedule: "Schedule",
  comments: "Comments",
};

// Where a section goes when the stage takes it out of Details, for the message
// that reports the move.
const SECTION_HOMES: Record<Section, string> = {
  approvals: "the side panel",
  tasks: "the side panel",
  comments: "the side panel",
  schedule: "Scheduled dates",
};

const ALL_SECTIONS: Section[] = ["approvals", "tasks", "comments", "schedule"];

// One line per card, for the stand-ins the second approach uses so the control
// rather than the card is what's being read.
const SECTION_BLURBS: Record<Section, string> = {
  approvals: "Three approvers, and how far the request has got with each.",
  tasks: "The work this step plans, and what has been ticked off so far.",
  schedule: "The window this change runs in.",
  comments: "The conversation on this change.",
};

/**
 * Which pin control the cards carry.
 *
 * "unpin-only" is what ships: one button that releases the card, and a pin or
 * unpin holds at every stage from then on.
 *
 * "hold-and-unpin" splits the two decisions. The pin fills or empties to say
 * whether the section is held for every stage, and every pinned card offers it.
 * Releasing is only offered on a card the reader put there, so a card the stage
 * placed can't be unpinned.
 *
 * "cycle" puts the three places a card can be behind one button: here for this
 * stage, here for every stage, and gone. Every card carries it, so a stage's
 * own card can be unpinned the same way as one the reader pinned.
 */
export type PinningVariant = "unpin-only" | "hold-and-unpin" | "cycle";

const CHANGE_SUBJECT = "User Access Provisioning";

const APPROVAL_SUBJECT = "Approval to proceed with this change";
const APPROVAL_DESCRIPTION =
  "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling.";

// Before the request is sent there is nothing to report on, so the Draft card
// is the editor that writes it.
const DEFAULT_APPROVAL_DRAFT: ApprovalDraft = {
  approvers: MOCK_APPROVALS.slice(0, 3).map((approval) => ({
    name: approval.title,
    isGroup: approval.isGroup ?? false,
  })),
  subject: APPROVAL_SUBJECT,
  description: APPROVAL_DESCRIPTION,
};

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    title: "Verify the request against the joiner record",
    description: "Check the access asked for against the joiner record in HR.",
    completed: true,
    isAdHoc: true,
  },
  {
    id: 2,
    title: "Reserve a licence for each app in the request",
    description: "Hold a seat in every SaaS app the request covers.",
    completed: false,
    isAdHoc: true,
  },
  {
    id: 3,
    title: "Confirm the user can sign in to each app",
    description:
      "Sign in to every app in the request to prove the access works.",
    completed: false,
    isAdHoc: true,
  },
];

const Page = styled.div`
  position: relative;
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: ${PALETTE.white};
`;

// Where the ticket's toast lands, but measured from the screen being mocked
// rather than from the window.
const MessageSlot = styled.div`
  position: absolute;
  top: ${DEFAULT_THEME.space.md};
  right: ${DEFAULT_THEME.space.md};
  z-index: 1;
`;

const Main = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.sm};
  flex-shrink: 0;
  padding: 16px 20px 12px;
`;

const TabsBar = styled.div`
  flex-shrink: 0;
  padding: 0 20px;
  border-bottom: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};

  [role="tablist"] {
    margin-bottom: -1px;
  }
`;

const StageBand = styled.div`
  flex-shrink: 0;
  padding: 32px 24px 20px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  background: linear-gradient(
    180deg,
    ${PALETTE.grey[100]} 0%,
    ${PALETTE.white} 100%
  );
`;

const StageBandInner = styled.div`
  max-width: 900px;
  margin: 0 auto;

  /* Every stage is selectable here, since moving between them is the whole
     point of the mock. */
  [data-garden-id="steppers.label"] {
    cursor: pointer;
  }
`;

const Body = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: 24px;
  overflow-y: auto;
`;

const SectionIntro = styled.div`
  margin-bottom: ${DEFAULT_THEME.space.md};
`;

const CardStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.md};
  max-width: 852px;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${DEFAULT_THEME.space.xs};
  margin-bottom: ${DEFAULT_THEME.space.md};
`;

const EmptyNote = styled(SM).attrs({ tag: "p" })`
  margin: 0;
  color: ${PALETTE.grey[600]};
`;

// The column the change's own information and the Scheduled dates accordion
// keep, which is where an unpinned schedule goes rather than a side panel.
const Context = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 360px;
  overflow-y: auto;
  border-left: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
`;

const ContextSection = styled.div`
  padding: ${DEFAULT_THEME.space.md};
  border-top: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 360px;
  min-height: 0;
  border-left: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${DEFAULT_THEME.space.xs};
  padding: ${DEFAULT_THEME.space.sm} ${DEFAULT_THEME.space.md};
  border-bottom: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
`;

const PanelBody = styled(SM).attrs({ tag: "p" })`
  margin: 0;
  padding: ${DEFAULT_THEME.space.md};
  color: ${PALETTE.grey[700]};
`;

export default function TicketPinningMock({
  variant = "unpin-only",
}: {
  variant?: PinningVariant;
}) {
  const [stageId, setStageId] = useState<Stage>("Approvals");
  // What ships: an answer about the stage the reader is on, dropped when they
  // move to a stage that lays the tab out for itself.
  const [overrides, setOverrides] = useState<Partial<Record<Section, boolean>>>(
    {},
  );
  // The second approach keeps the two decisions apart: whether the reader holds
  // a section for every stage, and which stages they added it to on its own.
  const [held, setHeld] = useState<Partial<Record<Section, boolean>>>({});
  const [addedByStage, setAddedByStage] = useState<
    Partial<Record<Stage, Section[]>>
  >({});
  // The third approach can send a stage's own card away, so it needs to record
  // that this stage's answer was overruled as well as which sections are held.
  const [stageAnswers, setStageAnswers] = useState<
    Partial<Record<Stage, Partial<Record<Section, "here" | "off">>>>
  >({});
  const [openPanel, setOpenPanel] = useState<Section | null>(null);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [approvalLayout, setApprovalLayout] =
    useState<ApprovalRequestsWidgetLayout>("single");
  const [approvalDraft, setApprovalDraft] = useState<ApprovalDraft>(
    DEFAULT_APPROVAL_DRAFT,
  );
  const [schedule, setSchedule] = useState({
    plannedStart: "2026-05-15T02:00",
    plannedEnd: "2026-05-15T04:00",
  });

  const stage = STAGES.find(({ id }) => id === stageId) ?? STAGES[0];

  const isStageDefault = (section: Section) =>
    PINNED_BY_STAGE[stageId].includes(section);

  // What ships hands the placing back to each stage on arrival. The other two
  // approaches are about carrying a choice between stages, so theirs survives.
  const goToStage = (next: Stage) => {
    setStageId(next);
    if (variant === "unpin-only") setOverrides({});
  };

  // A section the reader has moved holds that place at every stage. Anything
  // else follows whatever the stage does with it. The second approach can't be
  // told to drop a stage's own card, so its answer is the other way up: the
  // stage's choice stands, and the reader adds to it.
  const isPinned = (section: Section) => {
    if (variant === "unpin-only") {
      return overrides[section] ?? isStageDefault(section);
    }

    if (variant === "cycle") {
      if (held[section]) return true;
      return (
        stageAnswers[stageId]?.[section] === "here" ||
        (stageAnswers[stageId]?.[section] !== "off" && isStageDefault(section))
      );
    }

    return (
      isStageDefault(section) ||
      held[section] === true ||
      (addedByStage[stageId] ?? []).includes(section)
    );
  };

  const setStageAnswer = (section: Section, answer: "here" | "off") =>
    setStageAnswers((current) => ({
      ...current,
      [stageId]: { ...(current[stageId] ?? {}), [section]: answer },
    }));

  // Here for this stage, then here for every stage, then gone.
  const advance = (section: Section) => {
    if (held[section]) {
      setHeld((current) => ({ ...current, [section]: false }));
      setStageAnswer(section, "off");
      setOpenPanel(section === "schedule" ? null : section);
      return;
    }

    setHeld((current) => ({ ...current, [section]: true }));
  };

  const pin = (section: Section) => {
    if (variant === "unpin-only") {
      setOverrides((current) => ({ ...current, [section]: true }));
    } else if (variant === "cycle") {
      setStageAnswer(section, "here");
    } else {
      setAddedByStage((current) => ({
        ...current,
        [stageId]: [...(current[stageId] ?? []), section],
      }));
    }
    setOpenPanel((open) => (open === section ? null : open));
  };

  const unpin = (section: Section) => {
    if (variant === "unpin-only") {
      setOverrides((current) => ({ ...current, [section]: false }));
    } else {
      setHeld((current) => ({ ...current, [section]: false }));
      setAddedByStage((current) => ({
        ...current,
        [stageId]: (current[stageId] ?? []).filter((id) => id !== section),
      }));
    }
    // The schedule has no panel to open in its place: it goes back to the
    // Scheduled dates accordion, which is always in the context column.
    setOpenPanel(section === "schedule" ? null : section);
  };

  const toggleHold = (section: Section) =>
    setHeld((current) => ({ ...current, [section]: !current[section] }));

  // A pinned section has no panel to open, so its dock button does nothing
  // rather than putting the section in two places at once.
  const togglePanel = (section: Section) => {
    if (isPinned(section)) return;
    setOpenPanel((open) => (open === section ? null : section));
  };

  const pinControlFor = (section: Section) => (
    <PinControl
      section={SECTION_LABELS[section]}
      onUnpin={() => unpin(section)}
    />
  );

  // The approaches after the first read the same on every card, so their cards
  // are stand-ins: the control is what's being compared, not the card.
  const holdControlFor = (section: Section) => (
    <PinHoldControl
      section={SECTION_LABELS[section]}
      isHeld={held[section] === true}
      onToggleHold={() => toggleHold(section)}
      onUnpin={isStageDefault(section) ? undefined : () => unpin(section)}
    />
  );

  const cycleControlFor = (section: Section) => (
    <PinCycleControl
      section={SECTION_LABELS[section]}
      isHeld={held[section] === true}
      onAdvance={() => advance(section)}
    />
  );

  // The same message the ticket shows when a stage rearranges the tab. The
  // ticket's toast goes through a portal to the document, which would put it
  // over the page rather than in the screen being mocked, so the mock keeps its
  // own and places it inside.
  const [message, setMessage] = useState<{
    title: string;
    moves: string[];
  } | null>(null);
  const dismissRef = useRef<number | null>(null);

  const showMessage = (title: string, moves: string[]) => {
    if (dismissRef.current) window.clearTimeout(dismissRef.current);
    setMessage({ title, moves });
    dismissRef.current = window.setTimeout(
      () => setMessage(null),
      MOVE_TOAST_DISMISS_MS,
    );
  };

  useEffect(
    () => () => {
      if (dismissRef.current) window.clearTimeout(dismissRef.current);
    },
    [],
  );

  const placement = Object.fromEntries(
    ALL_SECTIONS.map((section) => [section, isPinned(section)]),
  ) as Record<Section, boolean>;
  const placementRef = useRef<{
    stage: Stage;
    placement: Record<Section, boolean>;
  } | null>(null);

  useEffect(() => {
    const previous = placementRef.current;
    placementRef.current = { stage: stageId, placement };

    // Only a stage change moves sections for the reader; a pin they made
    // themselves keeps the stage it was made in.
    if (!previous || previous.stage === stageId) return;

    const moves = buildMoveLines([
      ...ALL_SECTIONS.filter(
        (section) => placement[section] && !previous.placement[section],
      ).map((section) => ({
        label: PANEL_TITLES[section],
        home: "Details",
      })),
      ...ALL_SECTIONS.filter(
        (section) => !placement[section] && previous.placement[section],
      ).map((section) => ({
        label: PANEL_TITLES[section],
        home: SECTION_HOMES[section],
      })),
    ]);

    const stageIndex = STAGES.findIndex(({ id }) => id === stageId);
    const previousIndex = STAGES.findIndex(({ id }) => id === previous.stage);
    const arrival =
      stageIndex > previousIndex ? STAGE_ARRIVAL[stageId] : undefined;

    showMessage(
      `Change request ${arrival ?? `moved to ${stage.label}`}`,
      moves,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId, overrides]);

  return (
    <Page>
      {message && (
        <MessageSlot>
          <StageMoveNotification
            title={message.title}
            moves={message.moves}
            onClose={() => setMessage(null)}
          />
        </MessageSlot>
      )}

      <Main>
        <Header>
          <LG isBold style={{ margin: 0 }}>
            {CHANGE_SUBJECT}
          </LG>
          <SM style={{ margin: 0, color: PALETTE.grey[600] }}>CHG-1270</SM>
          <Tag style={getStageTagStyle(stage.label)} size="medium">
            <span>{stage.label}</span>
          </Tag>
        </Header>

        <TabsBar>
          <Tabs selectedItem="details" onChange={() => undefined}>
            <Tabs.TabList>
              <Tabs.Tab item="details">Details</Tabs.Tab>
              <Tabs.Tab item="linked">Linked resources</Tabs.Tab>
              <Tabs.Tab item="audit">Audit log</Tabs.Tab>
            </Tabs.TabList>
          </Tabs>
        </TabsBar>

        <StageBand>
          <StageBandInner>
            <Stepper
              isHorizontal
              activeIndex={STAGES.findIndex(({ id }) => id === stageId)}
            >
              {STAGES.map(({ id, label }) => (
                <Stepper.Step key={id}>
                  <Stepper.Label onClick={() => goToStage(id)}>
                    {label}
                  </Stepper.Label>
                </Stepper.Step>
              ))}
            </Stepper>
          </StageBandInner>
        </StageBand>

        <Body>
          <SectionIntro>
            <MD isBold style={{ margin: 0 }}>
              Review before submitting to the next status
            </MD>
            <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
              Fill in any missing details.
            </SM>
          </SectionIntro>

          <CardStack>
            {variant !== "unpin-only" &&
              ALL_SECTIONS.filter(isPinned).map((section) => (
                <StaticWidget key={section}>
                  <CardHeader>
                    <WidgetTitle section={section}>
                      {PANEL_TITLES[section]}
                    </WidgetTitle>
                    {variant === "cycle"
                      ? cycleControlFor(section)
                      : holdControlFor(section)}
                  </CardHeader>
                  <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                    {SECTION_BLURBS[section]}
                  </SM>
                </StaticWidget>
              ))}

            {/* A draft is still writing the request, so its card is the
                  editor. Once it's sent there's progress to report instead. */}
            {variant === "unpin-only" &&
              isPinned("approvals") &&
              (stageId === "Draft" ? (
                <ApprovalDraftCard onUnpin={() => unpin("approvals")}>
                  <StillOnSelect>
                    <ApprovalDraftEditor
                      savedDraft={approvalDraft}
                      onSaveDraft={setApprovalDraft}
                    />
                  </StillOnSelect>
                </ApprovalDraftCard>
              ) : (
                <ApprovalRequestsWidget
                  subject={approvalDraft.subject}
                  description={approvalDraft.description}
                  approvals={MOCK_APPROVALS}
                  layout={approvalLayout}
                  onLayoutChange={setApprovalLayout}
                  onUnpin={() => unpin("approvals")}
                  canWithdraw
                />
              ))}

            {variant === "unpin-only" && isPinned("tasks") && (
              <StaticWidget>
                <CustomTasksPanel
                  inline
                  currentStage={stage.id}
                  tasks={tasks}
                  setTasks={setTasks}
                  onUnpin={() => unpin("tasks")}
                />
              </StaticWidget>
            )}

            {/* A draft hasn't committed to a window yet, so its card picks
                  one rather than counting down to it. */}
            {variant === "unpin-only" &&
              isPinned("schedule") &&
              (stageId === "Draft" ? (
                <StaticWidget>
                  <CardHeader>
                    <WidgetTitle section="schedule">Schedule</WidgetTitle>
                    {pinControlFor("schedule")}
                  </CardHeader>
                  <StillOnSelect>
                    <ScheduleEditor
                      plannedStart={schedule.plannedStart}
                      plannedEnd={schedule.plannedEnd}
                      onChange={setSchedule}
                      showRecommended={false}
                      compact
                    />
                  </StillOnSelect>
                </StaticWidget>
              ) : (
                <ScheduleWidget
                  variant="clear"
                  headline="Starts in"
                  headlineValue="2 days"
                  now={0.1}
                  onUnpin={() => unpin("schedule")}
                />
              ))}

            {variant === "unpin-only" && isPinned("comments") && (
              <StaticWidget>
                <CardHeader>
                  <WidgetTitle section="comments">Comments</WidgetTitle>
                  {pinControlFor("comments")}
                </CardHeader>
                <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                  {SECTION_BLURBS.comments}
                </SM>
              </StaticWidget>
            )}

            {ALL_SECTIONS.every((section) => !isPinned(section)) && (
              <EmptyNote>
                Nothing is pinned at this stage. Open a section from the dock
                and pin it to bring it here.
              </EmptyNote>
            )}
          </CardStack>
        </Body>
      </Main>

      {/* The change's own information, the panel, and the dock all belong to
          the change rather than to the tab, so they run the height of the page
          together down its right side. There's no room for two columns beside
          the change, so the information steps aside while a panel is open. */}
      {!openPanel && (
        <Context>
          <ChangeMetadata title={CHANGE_SUBJECT} readOnly />
          <ContextSection>
            <ScheduleGate
              plannedStart={schedule.plannedStart}
              plannedEnd={schedule.plannedEnd}
              onSave={(plannedStart, plannedEnd) =>
                setSchedule({ plannedStart, plannedEnd })
              }
              canPin={!isPinned("schedule")}
              onPin={() => pin("schedule")}
              isPinned={isPinned("schedule")}
            />
          </ContextSection>
        </Context>
      )}

      {openPanel && (
        <Panel>
          <PanelHeader>
            <MD isBold style={{ margin: 0 }}>
              {PANEL_TITLES[openPanel]}
            </MD>
            <Tooltip content="Pin to details">
              <WidgetIconButton
                aria-label={`Pin ${SECTION_LABELS[openPanel]} to details`}
                onClick={() => pin(openPanel)}
              >
                <PinIcon />
              </WidgetIconButton>
            </Tooltip>
          </PanelHeader>
          <PanelBody>
            A stand-in for the {SECTION_LABELS[openPanel]} panel. Pin it to move
            the section into Details.
          </PanelBody>
        </Panel>
      )}

      <AppsBar
        isChangeManagementOpen={false}
        onToggleChangeManagement={() => undefined}
        isCommentsOpen={openPanel === "comments"}
        onToggleComments={() => togglePanel("comments")}
        isTasksPanelOpen={openPanel === "tasks"}
        onToggleTasks={() => togglePanel("tasks")}
        isApprovalsPanelOpen={openPanel === "approvals"}
        onToggleApprovals={() => togglePanel("approvals")}
        isApprovalsPinned={isPinned("approvals")}
        isTasksPinned={isPinned("tasks")}
        isCommentsPinned={isPinned("comments")}
      />
    </Page>
  );
}
