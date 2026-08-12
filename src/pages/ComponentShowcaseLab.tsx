import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Anchor,
  Avatar,
  Code,
  DEFAULT_THEME,
  LG,
  MD,
  PALETTE,
  SM,
  Tag,
  ThemeProvider,
  ToggleButton,
  XXL,
} from "@zendesk-ui/react-components";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import type { ScheduleTimelineVariant } from "../components/ScheduleWindowTimeline";
import { ChangeRequestsListContent } from "../components/ChangeRequestsList";
import AttachmentTileGrid from "../components/ticket/AttachmentTileGrid";
import { DEFAULT_ATTACHMENT_TILES } from "../components/ticket/attachmentTileData";
import {
  ApprovalDraftCard,
  ApprovalRequestWidget,
  ApprovalRequestsWidget,
  ScheduleWidget,
  StaticWidget,
  TASK_STATE_LABELS,
  type ApprovalRequestWidgetLayout,
  type ApprovalRequestsWidgetLayout,
  type TasksWidgetPhase,
  type TasksWidgetState,
} from "../components/ticket/WorkflowWidgets";
import { DRAFT_TASK_PHASES } from "../components/ticket/draftTaskPhases";
import {
  DraftTaskPlanWidget,
  getDraftPlannedPhases,
  type PlannedPhase,
} from "../components/ticket/DraftTaskPlanWidget";
import { MOCK_APPROVALS } from "../components/ticket/approvalsData";
import {
  ApprovalDraftEditor,
  type ApprovalDraft,
} from "../components/ticket/ApprovalRequestsList";
import ApprovalSummary from "../components/ticket/ApprovalSummary";
import CustomTasksPanel, {
  type Task,
} from "../components/ticket/CustomTasksPanel";
import StillOnSelect from "../components/ticket/StillOnSelect";
import { EapModeProvider } from "../components/EapModeContext";
import {
  PolicyProcessingPreview,
  type PolicyProcessingState,
} from "./PolicyUploadErrorLab";
import RiskAssessmentModels from "../components/admin/RiskAssessmentModels";
import ChangeManagementIcon from "../icons/change-management-fill.svg?react";
import ChangeTypeLabel from "../components/ChangeTypeLabel";
import RiskPill from "../components/RiskPill";
import { getStageTagStyle } from "../components/stageColors";
import PlaybookStatusTag, {
  PLAYBOOK_STATUSES,
} from "../components/admin/PlaybookStatusTag";
import RequestFormFieldVariations from "../components/admin/RequestFormFieldVariations";
import PinnedAppIconVariations from "../components/ticket/PinnedAppIconVariations";
import {
  PIN_SIMULATIONS,
  type PinSimulation,
} from "../components/ticket/pinSimulations";
import ConfigurationStatusLabel from "../components/admin/ConfigurationStatusLabel";

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
  /* A filter swaps out part of a preview, and the browser re-anchors the scroll
     to whatever it can still find — which throws the reader up the page. The
     previews are what they came to look at, so hold the scroll where it is. */
  overflow-anchor: none;
`;

const PageLayout = styled.div`
  display: grid;
  grid-template-columns: 200px minmax(0, 1120px);
  align-items: start;
  gap: ${DEFAULT_THEME.space.lg};
  width: 100%;
  max-width: 1352px;
  margin: 0 auto;

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Inner = styled.div`
  width: 100%;
  max-width: 1120px;
  min-width: 0;
`;

const SideNav = styled.nav`
  position: sticky;
  top: ${DEFAULT_THEME.space.md};
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  overflow-anchor: none;

  @media (max-width: 900px) {
    position: static;
    max-height: none;
    overflow: visible;
  }
`;

const SideNavGroups = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.md};
`;

const SideNavGroupTitle = styled(SM)`
  margin: 0 0 ${DEFAULT_THEME.space.xxs};
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const SideNavList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.xxs};
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: 900px) {
    flex-direction: row;
    flex-wrap: wrap;
  }
`;

const SideNavLink = styled(Anchor)<{ $active: boolean }>`
  && {
    display: flex;
    width: 100%;
    box-sizing: border-box;
    padding: ${DEFAULT_THEME.space.xs};
    border-radius: ${DEFAULT_THEME.borderRadii.md};
    background: ${(p) => (p.$active ? PALETTE.blue[100] : "transparent")};
    color: ${(p) => (p.$active ? PALETTE.blue[700] : PALETTE.grey[700])};
    font-weight: ${(p) => (p.$active ? 600 : 400)};
    text-decoration: none;

    &:hover {
      background: ${(p) => (p.$active ? PALETTE.blue[100] : PALETTE.grey[200])};
      color: ${(p) => (p.$active ? PALETTE.blue[700] : PALETTE.grey[900])};
    }
  }
`;

const PageHeader = styled.header`
  margin-bottom: 40px;
`;

const PageTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0 0 8px;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  max-width: 760px;
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const Section = styled.section`
  margin-bottom: ${DEFAULT_THEME.space.xxl};
  scroll-margin-top: ${DEFAULT_THEME.space.md};

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${DEFAULT_THEME.space.base * 6}px;
  margin-bottom: ${DEFAULT_THEME.space.base * 4}px;
`;

const SectionCopy = styled.div`
  min-width: 0;
`;

const SectionTitle = styled(LG).attrs({ tag: "h2" })`
  margin: 0 0 ${DEFAULT_THEME.space.xxs};
  color: ${PALETTE.grey[900]};
`;

const SectionDescription = styled(MD).attrs({ tag: "p" })`
  max-width: 720px;
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const Source = styled(SM).attrs({ tag: "p" })`
  margin: ${DEFAULT_THEME.space.xs} 0 0;
  color: ${PALETTE.grey[600]};
`;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
  margin-bottom: ${DEFAULT_THEME.space.base * 4}px;
`;

// A section with more than one filter keeps them on a single line, so the
// preview stays where the reader left it while they change what it shows.
const ControlRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${DEFAULT_THEME.space.sm};
  margin-bottom: ${DEFAULT_THEME.space.base * 4}px;

  ${Controls} {
    margin-bottom: 0;
  }
`;

const ControlDivider = styled.span`
  color: ${PALETTE.grey[500]};
`;

const IndicatorGroups = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: ${DEFAULT_THEME.space.lg};
`;

const IndicatorGroupTitle = styled(MD).attrs({ tag: "h3" })`
  margin: 0 0 ${DEFAULT_THEME.space.sm};
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const IndicatorList = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
`;

const IndicatorItem = styled.div`
  display: inline-flex;
  align-items: center;
`;

const ControlLabel = styled(SM).attrs({ tag: "span" })`
  margin: 0 ${DEFAULT_THEME.space.xxs} 0 0;
  color: ${PALETTE.grey[700]};
  font-weight: 600;
`;

const Preview = styled.div`
  padding: ${DEFAULT_THEME.space.base * 6}px;
  overflow: hidden;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.lg};
`;

// The widgets that read differently per release: the card V9 renders today,
// the simplified early-access one where nothing can be pinned, and the odd
// section where the two are proposed to merge after GA.
const ReleaseVariants = styled.div`
  display: grid;
  gap: ${DEFAULT_THEME.space.base * 4}px;
`;

const ReleaseHeading = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: ${DEFAULT_THEME.space.xs};
  margin-bottom: ${DEFAULT_THEME.space.xs};
`;

const ReleaseLabel = styled(SM).attrs({ tag: "h3" })`
  margin: 0;
  color: ${PALETTE.grey[700]};
  font-weight: 600;
`;

// What a release does differently, where the label alone doesn't say it.
const ReleaseNote = styled(SM).attrs({ tag: "span" })`
  margin: 0;
  color: ${PALETTE.grey[600]};
`;

// Widgets are previewed at the width of the Details column they're read in.
// Wider than that and the card's own padding stops matching the ticket.
const WidgetPreview = styled(Preview)`
  box-sizing: content-box;
  max-width: 852px;
`;

const PolicyPreview = styled(Preview)`
  padding: ${DEFAULT_THEME.space.lg} ${DEFAULT_THEME.space.xl}
    ${DEFAULT_THEME.space.xxl};
`;

const ScreenPreview = styled(Preview)`
  height: 720px;
  padding: 0;
`;

const IconRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 28px;
`;

const IconSwatch = styled.div<{ $dark?: boolean; $tint?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: ${(p) =>
    p.$dark ? PALETTE.white : p.$tint ? PALETTE.blue[600] : PALETTE.grey[900]};
`;

const IconTile = styled.div<{ $dark?: boolean; $tint?: boolean }>`
  --change-management-icon-cutout: ${(p) =>
    p.$dark ? PALETTE.grey[900] : p.$tint ? PALETTE.blue[100] : PALETTE.white};
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  border-radius: 12px;
  border: 1px solid ${(p) => (p.$dark ? "transparent" : PALETTE.grey[200])};
  background: ${(p) =>
    p.$dark ? PALETTE.grey[900] : p.$tint ? PALETTE.blue[100] : PALETTE.white};
`;

const IconCaption = styled(SM)`
  color: ${PALETTE.grey[600]};
`;

const IconNavSample = styled.div`
  --change-management-icon-cutout: ${PALETTE.grey[900]};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: ${PALETTE.grey[900]};
  color: ${PALETTE.white};

  span {
    font-weight: 600;
    font-size: 14px;
  }
`;

const DEFAULT_APPROVAL_DRAFT: ApprovalDraft = {
  approvers: MOCK_APPROVALS.slice(0, 3).map((approval) => ({
    name: approval.title,
    isGroup: approval.isGroup ?? false,
  })),
  subject: "Approval to proceed with this change",
  description:
    "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling.",
};

const scheduleLabels: Record<ScheduleTimelineVariant, string> = {
  clear: "Clear",
  others: "Other changes",
  conflict: "Conflict",
};

type ScheduleTimingState = "upcoming" | "progress" | "overdue";

const scheduleTimingLabels: Record<ScheduleTimingState, string> = {
  upcoming: "Upcoming",
  progress: "In progress",
  overdue: "Overdue",
};

const scheduleTimingReadouts: Record<
  ScheduleTimingState,
  { headline: string; value: string; now: number }
> = {
  upcoming: { headline: "Starts in", value: "2 days", now: 0.1 },
  progress: { headline: "Ends in", value: "2 days", now: 0.74 },
  overdue: { headline: "Overdue by", value: "3 hours", now: 0.92 },
};

// The phase the card is read at. Implementation opens the run of work, so its
// list is the phase's own tasks with nothing carried in from before it.
const TASK_PHASE: { phase: TasksWidgetPhase; completedBefore: string[] } = {
  phase: "Implementation",
  completedBefore: [],
};

// The card has no planned tasks of its own at this stage, which is what the
// "No tasks" position previews.
const EMPTY_TASK_STAGE = "Scheduled";

// The phase's planned tasks, ticked off as far as the position being previewed.
// Seeding by title is what the card matches its own planned tasks against.
function tasksAtPosition(
  phase: TasksWidgetPhase,
  state: TasksWidgetState,
): Task[] {
  const planned = DRAFT_TASK_PHASES[phase] ?? [];
  const total = planned.length;
  const doneCount =
    state === "middle"
      ? Math.min(1, total)
      : state === "last"
        ? Math.max(total - 1, 0)
        : state === "complete"
          ? total
          : 0;

  return planned.map((task, index) => ({
    id: 10000 + index,
    title: task.title,
    description: task.description,
    completed: index < doneCount,
    isAdHoc: false,
  }));
}

// Ticking tasks off in the card moves the change along the phase, so the
// pressed position is read back from the list rather than left on whichever
// button was last used.
function positionForTasks(
  selected: TasksWidgetState,
  tasks: Task[],
): TasksWidgetState {
  if (selected === "empty" || tasks.length === 0) return "empty";

  const doneCount = tasks.filter((task) => task.completed).length;

  if (doneCount === 0) return "first";
  if (doneCount >= tasks.length) return "complete";
  if (doneCount === tasks.length - 1) return "last";
  return "middle";
}

const allPlannedTaskPhases = getDraftPlannedPhases();
const plannedTaskExamples = [
  { label: "3 planned steps", phases: allPlannedTaskPhases },
  { label: "1 planned step", phases: allPlannedTaskPhases.slice(0, 1) },
  { label: "2 planned steps", phases: allPlannedTaskPhases.slice(0, 2) },
];

// The field cards ship in two forms: the plain grid a released version renders,
// and the Vision one that marks what's required and previews a field's setup.
const formFieldVariantLabels = {
  simple: "Simple",
  advanced: "Advanced",
} as const;

type FormFieldVariant = keyof typeof formFieldVariantLabels;

const policyLabels: Record<PolicyProcessingState, string> = {
  loading: "Loading",
  "wrong-document": "Wrong document",
  error: "Processing failed",
};

const changeTypes = [
  "Standard",
  "Normal",
  "Emergency",
  "Minor",
  "Operational",
] as const;
const riskLevels = ["Low", "Medium", "High"] as const;

const changeStatuses = [
  "Draft",
  "Pending approval",
  "Scheduled",
  "Implemented",
  "Review",
  "Closed",
  "Rolled back",
  "Canceled",
] as const;

type AuditLogTagExample = {
  label: string;
  kind: "event" | "approval" | "ticket" | "actor";
  isGroup?: boolean;
  hasMutedBackground?: boolean;
};

const auditLogTagExamples: AuditLogTagExample[] = [
  { label: "CI/CD", kind: "event" },
  { label: "Edit", kind: "event" },
  { label: "Open", kind: "ticket" },
  { label: "Status change", kind: "event" },
  { label: "Created", kind: "event" },
];

function AuditLogTagExamplePreview({
  example,
}: {
  example: AuditLogTagExample;
}) {
  if (example.kind === "approval") {
    return (
      <Tag size="small" hue="green">
        <span>{example.label}</span>
      </Tag>
    );
  }

  if (example.kind === "ticket") {
    return (
      <Tag size="small">
        <span>{example.label}</span>
      </Tag>
    );
  }

  if (example.kind === "actor") {
    return (
      <Tag
        size="medium"
        isPill
        style={
          example.hasMutedBackground
            ? { background: PALETTE.grey[200] }
            : undefined
        }
      >
        <Tag.Avatar>
          <Avatar size="extraextrasmall" backgroundColor="grey">
            {example.isGroup ? (
              <UserGroupIcon aria-hidden="true" />
            ) : (
              <UserIcon aria-hidden="true" />
            )}
          </Avatar>
        </Tag.Avatar>
        <span>{example.label}</span>
      </Tag>
    );
  }

  return (
    <Tag size="small">
      <span>{example.label}</span>
    </Tag>
  );
}

const sectionGroups = [
  {
    label: "Foundations",
    links: [
      { id: "change-management-icon", label: "Change management icon" },
      { id: "pinned-app-icon", label: "Pinned app icon" },
      { id: "table-tags", label: "Table tags" },
    ],
  },
  {
    label: "Request",
    links: [
      { id: "request-form-fields", label: "Request form fields" },
      { id: "attachment-tiles", label: "Attachment tiles" },
    ],
  },
  {
    label: "Approvals",
    links: [{ id: "approval-requests", label: "Approval requests" }],
  },
  {
    label: "Scheduling",
    links: [{ id: "schedule", label: "Schedule" }],
  },
  {
    label: "Tasks",
    links: [
      { id: "planned-tasks", label: "Planned tasks" },
      { id: "tasks", label: "Tasks" },
    ],
  },
  {
    label: "Policy",
    links: [
      { id: "risk-assessment-models", label: "Risk assessment models" },
    ],
  },
  {
    label: "States",
    links: [
      { id: "policy-processing", label: "Policy processing" },
      { id: "change-requests-empty-state", label: "Empty state" },
    ],
  },
] as const;

type SectionLink = (typeof sectionGroups)[number]["links"][number];

const sectionLinks = sectionGroups.flatMap<SectionLink>(({ links }) => links);

// The lab has no side panel to open, so the header action only flips its own
// label. Holding the state here also keeps the click from re-rendering the rest
// of the page, which would drag the scroll position back to the approver field.
function ApprovalRequestsPreview({
  layout,
  onLayoutChange,
}: {
  layout: ApprovalRequestsWidgetLayout;
  onLayoutChange: (layout: ApprovalRequestsWidgetLayout) => void;
}) {
  return (
    <ApprovalRequestsWidget
      layout={layout}
      onLayoutChange={onLayoutChange}
      subject={DEFAULT_APPROVAL_DRAFT.subject}
      description={DEFAULT_APPROVAL_DRAFT.description}
      onUnpin={() => {}}
      canWithdraw
    />
  );
}

// GA edits the draft in the Details card itself, the way V9 does.
function GaApprovalDraftPreview() {
  const [draft, setDraft] = useState<ApprovalDraft>(DEFAULT_APPROVAL_DRAFT);

  return (
    <ApprovalDraftCard onUnpin={() => undefined}>
      <StillOnSelect>
        <ApprovalDraftEditor savedDraft={draft} onSaveDraft={setDraft} />
      </StillOnSelect>
    </ApprovalDraftCard>
  );
}

function ApprovalRequestPreviews({
  stage,
  draftLayout,
  sentLayout,
  onSentLayoutChange,
}: {
  stage: ApprovalStage;
  draftLayout: ApprovalRequestWidgetLayout;
  sentLayout: ApprovalRequestsWidgetLayout;
  onSentLayoutChange: (layout: ApprovalRequestsWidgetLayout) => void;
}) {
  return (
    <ReleaseVariants>
      <ReleasePreview label="EAP" isEap>
        {stage === "draft" ? (
          <ApprovalRequestWidget
            approvalDraft={DEFAULT_APPROVAL_DRAFT}
            layout={draftLayout}
            onEdit={() => undefined}
          />
        ) : (
          <EapApprovalRequestsPreview layout={sentLayout} />
        )}
      </ReleasePreview>
      <ReleasePreview label="GA">
        {stage === "draft" ? (
          <GaApprovalDraftPreview />
        ) : (
          <ApprovalRequestsPreview
            layout={sentLayout}
            onLayoutChange={onSentLayoutChange}
          />
        )}
      </ReleasePreview>
    </ReleaseVariants>
  );
}

function ReleasePreview({
  label,
  note,
  isEap = false,
  children,
}: {
  label: string;
  note?: string;
  isEap?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <ReleaseHeading>
        <ReleaseLabel>{label}</ReleaseLabel>
        {note && <ReleaseNote>{note}</ReleaseNote>}
      </ReleaseHeading>
      <WidgetPreview>
        <EapModeProvider enabled={isEap}>{children}</EapModeProvider>
      </WidgetPreview>
    </div>
  );
}

// A request reads differently either side of being sent: in Draft it's who
// will approve it, afterwards it's what they decided.
const approvalStageLabels = {
  draft: "Draft",
  sent: "Sent",
} as const;

type ApprovalStage = keyof typeof approvalStageLabels;

// EAP keeps the progress and who the request is with. Both an approver tile and
// View all lead to the side panel, which is where the request is worked.
function EapApprovalRequestsPreview({
  layout,
}: {
  layout: ApprovalRequestsWidgetLayout;
}) {
  return (
    <StaticWidget>
      <ApprovalSummary
        approvals={MOCK_APPROVALS}
        layout={layout}
        hideMeta
        onSelectApproval={() => undefined}
        onShowAll={() => undefined}
      />
    </StaticWidget>
  );
}

// Draft has no tasks of its own yet, so the card is the plan for the steps
// ahead: the phase strip and the empty state that starts the first task.
function GaPlannedTasksPreview({ phases }: { phases: PlannedPhase[] }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  return (
    <StaticWidget>
      <CustomTasksPanel
        inline
        currentStage="Draft"
        previewPhases={phases.map((entry) => entry.phase)}
        tasks={tasks}
        setTasks={setTasks}
        onUnpin={() => undefined}
      />
    </StaticWidget>
  );
}

// Both releases read the same list, so ticking a task off in the GA card moves
// the EAP progress with it rather than letting the two disagree.
interface TasksPreviewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  isEmpty: boolean;
}

function tasksPreviewProps({ tasks, setTasks, isEmpty }: TasksPreviewProps) {
  return {
    inline: true,
    currentStage: isEmpty ? EMPTY_TASK_STAGE : TASK_PHASE.phase,
    completedTaskPhases: isEmpty ? [] : TASK_PHASE.completedBefore,
    tasks,
    setTasks,
  };
}

// The same row, counting the phase's tasks the way the panel does.
function EapTasksPreview(props: TasksPreviewProps) {
  return (
    <CustomTasksPanel
      {...tasksPreviewProps(props)}
      summaryOnly
      onShowAll={() => undefined}
    />
  );
}

// GA works the phase's tasks in the Details card itself, the way V9 does.
function GaTasksPreview(props: TasksPreviewProps) {
  return (
    <StaticWidget>
      <CustomTasksPanel {...tasksPreviewProps(props)} onUnpin={() => undefined} />
    </StaticWidget>
  );
}

function ComponentSideNav() {
  const [activeSection, setActiveSection] = useState<
    (typeof sectionLinks)[number]["id"]
  >(sectionLinks[0].id);

  useEffect(() => {
    const sections = sectionLinks
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top),
          )[0];

        if (visibleSection) {
          setActiveSection(
            visibleSection.target.id as (typeof sectionLinks)[number]["id"],
          );
        }
      },
      { rootMargin: "-10% 0px -70% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <SideNav aria-label="Component sections">
      <SideNavGroups>
        {sectionGroups.map((group) => (
          <div key={group.label}>
            <SideNavGroupTitle>{group.label}</SideNavGroupTitle>
            <SideNavList>
              {group.links.map(({ id, label }) => {
                const isActive = activeSection === id;

                return (
                  <li key={id}>
                    <SideNavLink
                      href={`#${id}`}
                      $active={isActive}
                      aria-current={isActive ? "location" : undefined}
                    >
                      {label}
                    </SideNavLink>
                  </li>
                );
              })}
            </SideNavList>
          </div>
        ))}
      </SideNavGroups>
    </SideNav>
  );
}

export default function ComponentShowcaseLab() {
  const [approvalStage, setApprovalStage] = useState<ApprovalStage>("draft");
  const [draftApprovalLayout, setDraftApprovalLayout] =
    useState<ApprovalRequestWidgetLayout>("single");
  const [approvalLayout, setApprovalLayout] =
    useState<ApprovalRequestsWidgetLayout>("single");
  const [scheduleVariant, setScheduleVariant] =
    useState<ScheduleTimelineVariant>("clear");
  const [scheduleTiming, setScheduleTiming] =
    useState<ScheduleTimingState>("upcoming");
  const [formFieldVariant, setFormFieldVariant] =
    useState<FormFieldVariant>("simple");
  const [isAppIconPinned, setIsAppIconPinned] = useState(true);
  const [pinSimulation, setPinSimulation] = useState<PinSimulation>("none");
  const [taskState, setTaskState] = useState<TasksWidgetState>("first");
  const [previewTasks, setPreviewTasks] = useState<Task[]>(() =>
    tasksAtPosition(TASK_PHASE.phase, "first"),
  );
  const [plannedTaskExampleIndex, setPlannedTaskExampleIndex] = useState(0);
  const [policyState, setPolicyState] =
    useState<PolicyProcessingState>("loading");
  const plannedTaskExample = plannedTaskExamples[plannedTaskExampleIndex];
  const taskPosition = positionForTasks(taskState, previewTasks);

  const selectTaskState = (state: TasksWidgetState) => {
    setTaskState(state);
    setPreviewTasks(
      state === "empty" ? [] : tasksAtPosition(TASK_PHASE.phase, state),
    );
  };

  useEffect(() => {
    const { hash } = window.location;

    const frame = window.requestAnimationFrame(() => {
      if (!hash) {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        return;
      }

      // The sections don't exist yet when the browser looks for the fragment,
      // so a link straight to one lands at the top of the page instead.
      document.getElementById(hash.slice(1))?.scrollIntoView();
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <ThemeProvider>
      <Page>
        <PageLayout>
          <ComponentSideNav />

          <Inner>
            <PageHeader>
              <PageTitle>Change management components</PageTitle>
              <PageDescription>
                Review shared production components and their supported
                variations. Updates to these components appear here
                automatically.
              </PageDescription>
            </PageHeader>

            <Section id="change-management-icon">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Change management icon</SectionTitle>
                  <SectionDescription>
                    Navigation icon for change management. The looping arrows
                    stay clear at navigation sizes and inherit color on light,
                    tinted, and dark backgrounds.
                  </SectionDescription>
                  <Source>
                    Built with{" "}
                    <Code>@zendeskgarden/svg-icons · arrow-retweet-fill</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Preview>
                <IconRow>
                  <IconSwatch>
                    <IconTile>
                      <ChangeManagementIcon width={64} height={64} />
                    </IconTile>
                    <IconCaption>64px</IconCaption>
                  </IconSwatch>
                  <IconSwatch>
                    <IconTile>
                      <ChangeManagementIcon width={32} height={32} />
                    </IconTile>
                    <IconCaption>32px</IconCaption>
                  </IconSwatch>
                  <IconSwatch>
                    <IconTile>
                      <ChangeManagementIcon width={20} height={20} />
                    </IconTile>
                    <IconCaption>20px · navigation</IconCaption>
                  </IconSwatch>
                  <IconSwatch $tint>
                    <IconTile $tint>
                      <ChangeManagementIcon width={20} height={20} />
                    </IconTile>
                    <IconCaption>20px · tinted background</IconCaption>
                  </IconSwatch>
                  <IconSwatch $dark>
                    <IconTile $dark>
                      <ChangeManagementIcon width={20} height={20} />
                    </IconTile>
                    <IconCaption>20px · dark background</IconCaption>
                  </IconSwatch>
                  <IconSwatch>
                    <IconNavSample>
                      <ChangeManagementIcon width={20} height={20} />
                      <span>Change management</span>
                    </IconNavSample>
                    <IconCaption>In navigation</IconCaption>
                  </IconSwatch>
                </IconRow>
              </Preview>
            </Section>

            <Section id="pinned-app-icon">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Pinned app icon</SectionTitle>
                  <SectionDescription>
                    How the apps rail shows that a section is pinned into the
                    Details tab: the pinned apps drop below a short rule at the
                    end of the rail and carry a pin badge in the icon's corner,
                    so position and badge say the same thing twice. The
                    simulations check that the state survives blur, lost
                    contrast, and lost colour.
                  </SectionDescription>
                  <Source>
                    Built with <Code>PinnedAppIconVariations</Code>, compared
                    against <Code>AppsBar</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <ControlRow>
                <Controls role="group" aria-label="Pinned state">
                  <ControlLabel>State</ControlLabel>
                  <ToggleButton
                    size="small"
                    isPressed={isAppIconPinned}
                    onClick={() => setIsAppIconPinned(true)}
                  >
                    Pinned
                  </ToggleButton>
                  <ToggleButton
                    size="small"
                    isPressed={!isAppIconPinned}
                    onClick={() => setIsAppIconPinned(false)}
                  >
                    Not pinned
                  </ToggleButton>
                </Controls>
                <ControlDivider aria-hidden="true">·</ControlDivider>
                <Controls role="group" aria-label="Vision simulation">
                  <ControlLabel>Simulate</ControlLabel>
                  {(Object.keys(PIN_SIMULATIONS) as PinSimulation[]).map(
                    (simulation) => (
                      <ToggleButton
                        key={simulation}
                        size="small"
                        isPressed={pinSimulation === simulation}
                        onClick={() => setPinSimulation(simulation)}
                      >
                        {PIN_SIMULATIONS[simulation]}
                      </ToggleButton>
                    ),
                  )}
                </Controls>
              </ControlRow>
              <Preview>
                <PinnedAppIconVariations
                  isPinned={isAppIconPinned}
                  simulation={pinSimulation}
                />
              </Preview>
            </Section>

            <Section id="table-tags">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Table tags</SectionTitle>
                  <SectionDescription>
                    Shows type, risk, and status indicators for change requests,
                    playbooks, and configuration, policy version tags, and event
                    tags for the audit log.
                  </SectionDescription>
                  <Source>
                    Built with <Code>ChangeTypeLabel</Code>, <Code>RiskPill</Code>,
                    {" "}
                    <Code>PlaybookStatusTag</Code>,{" "}
                    <Code>ConfigurationStatusLabel</Code>,{" "}
                    <Code>ChangeManagementWorkspace</Code>, and{" "}
                    <Code>AuditLog</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Preview>
                <IndicatorGroups>
                  <div>
                    <IndicatorGroupTitle>Type</IndicatorGroupTitle>
                    <IndicatorList role="list" aria-label="Change types">
                      {changeTypes.map((type) => (
                        <IndicatorItem role="listitem" key={type}>
                          <ChangeTypeLabel type={type} />
                        </IndicatorItem>
                      ))}
                    </IndicatorList>
                  </div>
                  <div>
                    <IndicatorGroupTitle>Risk</IndicatorGroupTitle>
                    <IndicatorList role="list" aria-label="Risk levels">
                      {riskLevels.map((level) => (
                        <IndicatorItem role="listitem" key={level}>
                          <RiskPill level={level} />
                        </IndicatorItem>
                      ))}
                    </IndicatorList>
                  </div>
                  <div>
                    <IndicatorGroupTitle>Status</IndicatorGroupTitle>
                    <IndicatorList role="list" aria-label="Change statuses">
                      {changeStatuses.map((status) => (
                        <IndicatorItem role="listitem" key={status}>
                          <Tag style={getStageTagStyle(status)}>
                            <span>{status}</span>
                          </Tag>
                        </IndicatorItem>
                      ))}
                    </IndicatorList>
                  </div>
                  <div>
                    <IndicatorGroupTitle>Playbook status</IndicatorGroupTitle>
                    <IndicatorList role="list" aria-label="Playbook statuses">
                      {PLAYBOOK_STATUSES.map((status) => (
                        <IndicatorItem role="listitem" key={status}>
                          <PlaybookStatusTag status={status} />
                        </IndicatorItem>
                      ))}
                    </IndicatorList>
                  </div>
                  <div>
                    <IndicatorGroupTitle>
                      Configuration status
                    </IndicatorGroupTitle>
                    <IndicatorList
                      role="list"
                      aria-label="Configuration status labels"
                    >
                      <IndicatorItem role="listitem">
                        <ConfigurationStatusLabel status="completed" />
                      </IndicatorItem>
                      <IndicatorItem role="listitem">
                        <ConfigurationStatusLabel status="action-needed" />
                      </IndicatorItem>
                    </IndicatorList>
                  </div>
                  <div>
                    <IndicatorGroupTitle>Policy version</IndicatorGroupTitle>
                    <IndicatorList role="list" aria-label="Policy version tags">
                      <IndicatorItem role="listitem">
                        <Tag hue="green">
                          <span>Active</span>
                        </Tag>
                      </IndicatorItem>
                      <IndicatorItem role="listitem">
                        <Tag>
                          <span>Default</span>
                        </Tag>
                      </IndicatorItem>
                    </IndicatorList>
                  </div>
                  <div>
                    <IndicatorGroupTitle>Audit log</IndicatorGroupTitle>
                    <IndicatorList role="list" aria-label="Audit log tags">
                      {auditLogTagExamples.map((example) => (
                        <IndicatorItem role="listitem" key={example.label}>
                          <AuditLogTagExamplePreview example={example} />
                        </IndicatorItem>
                      ))}
                    </IndicatorList>
                  </div>
                </IndicatorGroups>
              </Preview>
            </Section>

            <Section id="request-form-fields">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Request form fields</SectionTitle>
                  <SectionDescription>
                    Shows playbook fields in icon-led cards without a separate
                    type column. Simple is the grid the released versions ship.
                    Advanced marks the required fields, gathers them under tabs,
                    and opens a field to preview how it's set up.
                  </SectionDescription>
                  <Source>
                    Built with <Code>RequestFormFieldVariations</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Controls role="group" aria-label="Request form field cards">
                <ControlLabel>Fields</ControlLabel>
                {(
                  Object.keys(formFieldVariantLabels) as FormFieldVariant[]
                ).map((variant) => (
                  <ToggleButton
                    key={variant}
                    size="small"
                    isPressed={formFieldVariant === variant}
                    onClick={() => setFormFieldVariant(variant)}
                  >
                    {formFieldVariantLabels[variant]}
                  </ToggleButton>
                ))}
              </Controls>
              <Preview>
                <RequestFormFieldVariations
                  isGrouped={formFieldVariant === "advanced"}
                />
              </Preview>
            </Section>

            <Section id="attachment-tiles">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Attachment tiles</SectionTitle>
                  <SectionDescription>
                    Shows compact Flora tiles for supported and unsupported file
                    types. Previews appear only for supported files.
                  </SectionDescription>
                  <Source>
                    Built with <Code>AttachmentTileGrid</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Preview>
                <AttachmentTileGrid
                  files={DEFAULT_ATTACHMENT_TILES}
                  onPreview={() => undefined}
                  onDownload={() => undefined}
                />
              </Preview>
            </Section>

            <Section id="approval-requests">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Approval requests</SectionTitle>
                  <SectionDescription>
                    Shows the request as configured in Draft, and as sent with
                    each approver's decision. Select a stage and a layout to
                    compare them. EAP can't pin either card. Draft edits the
                    request in the panel, and a sent one keeps its progress and
                    opens the panel for the rest.
                  </SectionDescription>
                  <Source>
                    Built with <Code>ApprovalRequestWidget</Code>,{" "}
                    <Code>ApprovalRequestsWidget</Code>, and{" "}
                    <Code>ApprovalSummary</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <ControlRow>
                <Controls aria-label="Approval request stages">
                  <ControlLabel>Stage</ControlLabel>
                  {(Object.keys(approvalStageLabels) as ApprovalStage[]).map(
                    (stage) => (
                      <ToggleButton
                        key={stage}
                        size="small"
                        isPressed={approvalStage === stage}
                        onClick={() => setApprovalStage(stage)}
                      >
                        {approvalStageLabels[stage]}
                      </ToggleButton>
                    ),
                  )}
                </Controls>
                <ControlDivider aria-hidden="true">·</ControlDivider>
                <Controls aria-label="Approval request layouts">
                  <ControlLabel>Layout</ControlLabel>
                  {(["single", "stepped"] as const).map((layout) => (
                    <ToggleButton
                      key={layout}
                      size="small"
                      isPressed={
                        (approvalStage === "draft"
                          ? draftApprovalLayout
                          : approvalLayout) === layout
                      }
                      onClick={() =>
                        approvalStage === "draft"
                          ? setDraftApprovalLayout(layout)
                          : setApprovalLayout(layout)
                      }
                    >
                      {layout === "stepped" ? "Multistep" : "Single step"}
                    </ToggleButton>
                  ))}
                </Controls>
              </ControlRow>
              <ApprovalRequestPreviews
                stage={approvalStage}
                draftLayout={draftApprovalLayout}
                sentLayout={approvalLayout}
                onSentLayoutChange={setApprovalLayout}
              />
            </Section>

            <Section id="schedule">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Schedule</SectionTitle>
                  <SectionDescription>
                    Shows calendar timing for a scheduled change. Compare clear,
                    overlapping, and conflicting windows before, during, and
                    after the planned time.
                  </SectionDescription>
                  <Source>
                    Built with <Code>ScheduleWidget</Code> and{" "}
                    <Code>ScheduleWindowTimeline</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <ControlRow>
                <Controls aria-label="Calendar states">
                  <ControlLabel>Calendar state</ControlLabel>
                  {(
                    Object.keys(scheduleLabels) as ScheduleTimelineVariant[]
                  ).map((variant) => (
                    <ToggleButton
                      key={variant}
                      size="small"
                      isPressed={scheduleVariant === variant}
                      onClick={() => setScheduleVariant(variant)}
                    >
                      {scheduleLabels[variant]}
                    </ToggleButton>
                  ))}
                </Controls>
                <ControlDivider aria-hidden="true">·</ControlDivider>
                <Controls aria-label="Schedule timings">
                  <ControlLabel>Timing</ControlLabel>
                  {(
                    Object.keys(scheduleTimingLabels) as ScheduleTimingState[]
                  ).map((timing) => (
                    <ToggleButton
                      key={timing}
                      size="small"
                      isPressed={scheduleTiming === timing}
                      onClick={() => setScheduleTiming(timing)}
                    >
                      {scheduleTimingLabels[timing]}
                    </ToggleButton>
                  ))}
                </Controls>
              </ControlRow>
              <ReleaseVariants>
                <ReleasePreview label="EAP" isEap>
                  <ScheduleWidget
                    variant={scheduleVariant}
                    headline={scheduleTimingReadouts[scheduleTiming].headline}
                    headlineValue={scheduleTimingReadouts[scheduleTiming].value}
                    now={scheduleTimingReadouts[scheduleTiming].now}
                    onVariantChange={setScheduleVariant}
                    onOpenCalendar={() => undefined}
                  />
                </ReleasePreview>
                <ReleasePreview label="GA">
                  <ScheduleWidget
                    variant={scheduleVariant}
                    headline={scheduleTimingReadouts[scheduleTiming].headline}
                    headlineValue={scheduleTimingReadouts[scheduleTiming].value}
                    now={scheduleTimingReadouts[scheduleTiming].now}
                    onVariantChange={setScheduleVariant}
                    onOpenCalendar={() => undefined}
                    onUnpin={() => undefined}
                  />
                </ReleasePreview>
              </ReleaseVariants>
            </Section>

            <Section id="planned-tasks">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Planned tasks</SectionTitle>
                  <SectionDescription>
                    Shows what Draft plans for the steps ahead. EAP previews
                    each step as a count and opens its tasks in the side panel.
                    Post GA folds the plan into the tasks card, so Draft has 1
                    card rather than a preview and a list.
                  </SectionDescription>
                  <Source>
                    Built with <Code>DraftTaskPlanWidget</Code>,{" "}
                    <Code>CustomTasksPanel</Code>, and{" "}
                    <Code>DRAFT_TASK_PHASES</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Controls role="group" aria-label="Planned task examples">
                <ControlLabel>Planned steps</ControlLabel>
                {plannedTaskExamples.map((example, index) => (
                  <ToggleButton
                    key={example.label}
                    size="small"
                    isPressed={plannedTaskExampleIndex === index}
                    onClick={() => setPlannedTaskExampleIndex(index)}
                  >
                    {example.label}
                  </ToggleButton>
                ))}
              </Controls>
              <ReleaseVariants>
                <ReleasePreview label="EAP" isEap>
                  <DraftTaskPlanWidget
                    plannedPhases={plannedTaskExample.phases}
                  />
                </ReleasePreview>
                <ReleasePreview
                  label="Post GA"
                  note="Combines the task list and the plan in 1 card"
                >
                  <GaPlannedTasksPreview
                    key={plannedTaskExampleIndex}
                    phases={plannedTaskExample.phases}
                  />
                </ReleasePreview>
              </ReleaseVariants>
            </Section>

            <Section id="tasks">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Tasks</SectionTitle>
                  <SectionDescription>
                    Shows the tasks a stage asks for, in the order they're
                    worked, with the finished ones behind them. Select a
                    position to compare them. GA works the list in the Details
                    card. EAP keeps only the progress and sends the reader to
                    the side panel.
                  </SectionDescription>
                  <Source>
                    Built with <Code>CustomTasksPanel</Code> and{" "}
                    <Code>DRAFT_TASK_PHASES</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Controls role="group" aria-label="Task positions">
                <ControlLabel>Position</ControlLabel>
                {(Object.keys(TASK_STATE_LABELS) as TasksWidgetState[]).map(
                  (state) => (
                    <ToggleButton
                      key={state}
                      size="small"
                      isPressed={taskPosition === state}
                      onClick={() => selectTaskState(state)}
                    >
                      {TASK_STATE_LABELS[state]}
                    </ToggleButton>
                  ),
                )}
              </Controls>
              <ReleaseVariants>
                <ReleasePreview label="EAP" isEap>
                  <EapTasksPreview
                    tasks={previewTasks}
                    setTasks={setPreviewTasks}
                    isEmpty={taskState === "empty"}
                  />
                </ReleasePreview>
                <ReleasePreview label="GA">
                  <GaTasksPreview
                    tasks={previewTasks}
                    setTasks={setPreviewTasks}
                    isEmpty={taskState === "empty"}
                  />
                </ReleasePreview>
              </ReleaseVariants>
            </Section>

            <Section id="risk-assessment-models">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Risk assessment models</SectionTitle>
                  <SectionDescription>
                    Compare matrix-based, rule-based, and manual approaches to
                    assigning risk.
                  </SectionDescription>
                  <Source>
                    Built with <Code>RiskAssessmentModels</Code>,{" "}
                    <Code>Table</Code>, <Code>RiskPill</Code>, and{" "}
                    <Code>Alert</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <RiskAssessmentModels showControls />
            </Section>

            <Section id="policy-processing">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Policy processing</SectionTitle>
                  <SectionDescription>
                    Shows policy processing after upload. Compare loading, wrong
                    document, and processing error states.
                  </SectionDescription>
                  <Source>
                    Built with <Code>PolicyProcessingPreview</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Controls role="group" aria-label="Policy processing states">
                <ControlLabel>State</ControlLabel>
                {(Object.keys(policyLabels) as PolicyProcessingState[]).map(
                  (state) => (
                    <ToggleButton
                      key={state}
                      size="small"
                      isPressed={policyState === state}
                      onClick={() => setPolicyState(state)}
                    >
                      {policyLabels[state]}
                    </ToggleButton>
                  ),
                )}
              </Controls>
              <PolicyPreview>
                <PolicyProcessingPreview state={policyState} />
              </PolicyPreview>
            </Section>

            <Section id="change-requests-empty-state">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Empty state</SectionTitle>
                  <SectionDescription>
                    Shows the initial view when there are no change requests.
                  </SectionDescription>
                  <Source>
                    Built with <Code>ChangeRequestsListContent</Code> and{" "}
                    <Code>ChangeRequestsEmptyState</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <ScreenPreview>
                <ChangeRequestsListContent
                  initialData={[]}
                  onSelectRequest={() => undefined}
                  onCreateRequest={() => undefined}
                />
              </ScreenPreview>
            </Section>
          </Inner>
        </PageLayout>
      </Page>
    </ThemeProvider>
  );
}
