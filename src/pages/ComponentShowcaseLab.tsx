import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  Anchor,
  Avatar,
  Code,
  DEFAULT_THEME,
  getColor,
  IconButton,
  LG,
  MD,
  PALETTE,
  SM,
  Tag,
  ThemeProvider,
  ToggleButton,
  Tooltip,
  Well,
  XXL,
} from "@zendesk-ui/react-components";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-single-fill.svg?react";
import CheckCircleFillIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import type { ScheduleTimelineVariant } from "../components/ScheduleWindowTimeline";
import { ChangeRequestsListContent } from "../components/ChangeRequestsList";
import AttachmentTileGrid from "../components/ticket/AttachmentTileGrid";
import { DEFAULT_ATTACHMENT_TILES } from "../components/ticket/attachmentTileData";
import {
  ApprovalRequestWidget,
  ApprovalRequestsWidget,
  ScheduleWidget,
  TasksWidget,
  TASK_STATE_LABELS,
  type ApprovalRequestWidgetLayout,
  type ApprovalRequestsWidgetLayout,
  type TasksWidgetPhase,
  type TasksWidgetState,
} from "../components/ticket/WorkflowWidgets";
import {
  DraftTaskPlanWidget,
  getDraftPlannedPhases,
} from "../components/ticket/DraftTaskPlanWidget";
import { DRAFT_TASK_PHASES } from "../components/ticket/draftTaskPhases";
import AutomatedTaskCompletionControl from "../components/ticket/AutomatedTaskCompletionControl";
import { AUTOMATED_TASK_TOOLTIP } from "../components/ticket/taskAutomation";
import { ParallelApprovalEditor } from "../components/ticket/ParallelApprovalEditor";
import { MOCK_APPROVALS } from "../components/ticket/approvalsData";
import type { ApprovalDraft } from "../components/ticket/ApprovalRequestsList";
import {
  PolicyProcessingPreview,
  type PolicyProcessingState,
} from "./PolicyUploadErrorLab";
import RiskAssessmentModels from "../components/admin/RiskAssessmentModels";
import ChangeManagementIcon from "../icons/change-management-fill.svg?react";
import ChangeTypeLabel from "../components/ChangeTypeLabel";
import RiskPill from "../components/RiskPill";
import {
  getStageTagColors,
  getStageTagStyle,
} from "../components/stageColors";
import PlaybookStatusTag, {
  PLAYBOOK_STATUSES,
} from "../components/admin/PlaybookStatusTag";
import RequestFormFieldVariations from "../components/admin/RequestFormFieldVariations";
import ConfigurationStatusLabel from "../components/admin/ConfigurationStatusLabel";

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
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

// ── Automated-task icon exploration ───────────────────────────────────────────
// Reference is the real read-only completion control (CustomTasksPanel): a 16px
// CircleStrokeIcon inside a 32px basic IconButton, dimmed to opacity 0.6. Each
// variant keeps that exact base and layers an automation marker on top.
const AUTOMATED_TASK_NUMBERS = [1, 9, 14];
const AUTOMATED_PREVIEW_TASKS = DRAFT_TASK_PHASES.Implementation;
const ICON_BUTTON_HOVER_BACKGROUND = getColor({
  theme: DEFAULT_THEME,
  variable: "background.primaryEmphasis",
  transparency: DEFAULT_THEME.opacity[100],
});

const AutoTaskGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${DEFAULT_THEME.space.md};

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const AutoTaskCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.sm};
  padding: ${DEFAULT_THEME.space.md};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
`;

const AutoTaskName = styled(MD).attrs({ tag: "h3" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const AutoTaskDescription = styled(SM).attrs({ tag: "p" })`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const AutoTaskStates = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${DEFAULT_THEME.space.lg};
`;

const AutoTaskState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
`;

const AutoTaskTooltipPreview = styled(AutoTaskState)`
  align-self: stretch;
  padding-top: 48px;
`;

const AutoTaskStateLabel = styled(SM).attrs({ tag: "span" })`
  color: ${PALETTE.grey[600]};
`;

// The glyph shown inside the completion IconButton: grey 16px stroke, dimmed to
// read as read-only. Matches the icon box Garden gives a small IconButton
// (iconSizes.md = 16px) so the circle renders at the same size as the real control.
const AutoSlot = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: ${PALETTE.grey[700]};
  opacity: 0.6;

  & > svg {
    width: 16px;
    height: 16px;
  }
`;

const ForcedIconButtonHover = styled.div`
  width: 32px;
  height: 32px;

  button {
    background-color: ${ICON_BUTTON_HOVER_BACKGROUND};
  }
`;

// The solid numbered step badge (see DraftTaskPlanWidget TaskNumber).
const NumberBadge = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  flex-shrink: 0;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[900]};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
`;

const NumberBadgeRange = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 24px);
  gap: ${DEFAULT_THEME.space.md} ${DEFAULT_THEME.space.sm};
`;

const NumberBadgeCornerSparkle = styled.span`
  position: absolute;
  top: -5px;
  right: -5px;
  display: inline-flex;
  width: 16px;
  height: 16px;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.purple[900]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const AutoTaskExamples = styled.div`
  margin-top: ${DEFAULT_THEME.space.lg};
  padding-top: ${DEFAULT_THEME.space.lg};
  border-top: 1px solid ${PALETTE.grey[200]};
`;

const AutoTaskExamplesTitle = styled(MD).attrs({ tag: "h3" })`
  margin: 0 0 ${DEFAULT_THEME.space.sm};
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const AutoTaskPreviewGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: start;
  gap: ${DEFAULT_THEME.space.md};

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const AutoTaskPreviewCard = styled(Well)`
  && {
    display: flex;
    min-width: 0;
    flex-direction: column;
    padding: ${DEFAULT_THEME.space.md};
  }
`;

const AutoTaskPreviewHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${DEFAULT_THEME.space.sm};
  margin-bottom: ${DEFAULT_THEME.space.md};
`;

const AutoTaskPreviewMeta = styled(SM).attrs({ tag: "span" })`
  margin: 0;
  color: ${PALETTE.grey[700]};
  white-space: nowrap;
`;

const AutoTaskPreviewLabel = styled(MD).attrs({ tag: "h5" })`
  margin: 0 0 ${DEFAULT_THEME.space.sm};
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const AutoTaskPreviewRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.sm};
`;

const AutoTaskPreviewRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${DEFAULT_THEME.space.xs};
  min-width: 0;
`;

const AutoTaskPreviewCopy = styled.div`
  min-width: 0;
  flex: 1;
`;

const AutoTaskPreviewTaskTitle = styled(MD).attrs({ tag: "p" })<{
  $completed?: boolean;
}>`
  margin: 0;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
  text-decoration: ${({ $completed }) =>
    $completed ? "line-through" : "none"};
`;

const AutoTaskPreviewDescription = styled(SM).attrs({ tag: "p" })`
  display: -webkit-box;
  margin: ${DEFAULT_THEME.space.xxs} 0 0;
  overflow: hidden;
  color: ${PALETTE.grey[700]};
  line-height: 18px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const AutoTaskReadOnlyIconButton = styled(IconButton)`
  cursor: default;
  opacity: 0.6;
`;

const AutoTaskPlanHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
  margin-bottom: ${DEFAULT_THEME.space.md};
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

// Every phase the Tasks card can be shown in. Review and Rolled back inherit
// the finished tasks of the phases before them, which is what gives them a
// "Previous" step.
const TASK_PHASES: { phase: TasksWidgetPhase; completedBefore: string[] }[] = [
  { phase: "Implementation", completedBefore: [] },
  { phase: "Review", completedBefore: ["Implementation"] },
  { phase: "Rolled back", completedBefore: ["Implementation"] },
];

const allPlannedTaskPhases = getDraftPlannedPhases();
const plannedTaskExamples = [
  { label: "3 planned steps", phases: allPlannedTaskPhases },
  { label: "1 planned step", phases: allPlannedTaskPhases.slice(0, 1) },
  { label: "2 planned steps", phases: allPlannedTaskPhases.slice(0, 2) },
];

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
    links: [
      { id: "approval-request", label: "Approval request" },
      { id: "parallel-approval-editor", label: "Parallel approval editor" },
      { id: "approval-requests", label: "Approval requests" },
    ],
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
      { id: "automated-task-icon", label: "Automated task icon" },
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

function AutomatedTaskListPreview({ completed }: { completed: boolean }) {
  return (
    <AutoTaskPreviewCard>
      <AutoTaskPreviewHeader>
        <AutoTaskPreviewMeta>
          {completed ? AUTOMATED_PREVIEW_TASKS.length : 0} of{" "}
          {AUTOMATED_PREVIEW_TASKS.length} done
        </AutoTaskPreviewMeta>
      </AutoTaskPreviewHeader>
      <AutoTaskPreviewLabel>
        {completed ? "Completed" : "Up next"}
      </AutoTaskPreviewLabel>
      <AutoTaskPreviewRows>
        {AUTOMATED_PREVIEW_TASKS.slice(0, 3).map((task) => {
          const isAutomated = task.isAutomated === true;

          return (
            <AutoTaskPreviewRow key={task.title}>
              {isAutomated ? (
                <AutomatedTaskCompletionControl
                  completed={completed}
                  iconSize={20}
                />
              ) : (
                <AutoTaskReadOnlyIconButton
                  isBasic
                  size="small"
                  aria-disabled="true"
                  aria-label={`${task.title} is ${completed ? "complete" : "to do"}`}
                >
                  {completed ? (
                    <CheckCircleFillIcon />
                  ) : (
                    <CircleStrokeIcon />
                  )}
                </AutoTaskReadOnlyIconButton>
              )}
              <AutoTaskPreviewCopy>
                <AutoTaskPreviewTaskTitle $completed={completed}>
                  {task.title}
                </AutoTaskPreviewTaskTitle>
                <AutoTaskPreviewDescription>
                  {task.description}
                </AutoTaskPreviewDescription>
              </AutoTaskPreviewCopy>
            </AutoTaskPreviewRow>
          );
        })}
      </AutoTaskPreviewRows>
    </AutoTaskPreviewCard>
  );
}

function AutomatedTaskPlanPreview() {
  return (
    <AutoTaskPreviewCard>
      <AutoTaskPreviewHeader>
        <AutoTaskPreviewMeta>
          {AUTOMATED_PREVIEW_TASKS.length} tasks
        </AutoTaskPreviewMeta>
      </AutoTaskPreviewHeader>
      <AutoTaskPlanHeader>
        <Tag size="medium" style={getStageTagColors("Implementation")}>
          <span>Implementation</span>
        </Tag>
      </AutoTaskPlanHeader>
      <AutoTaskPreviewRows>
        {AUTOMATED_PREVIEW_TASKS.map((task, index) => {
          const number = index + 1;
          const isAutomated = task.isAutomated === true;

          return (
            <AutoTaskPreviewRow key={task.title}>
              {isAutomated ? (
                <Tooltip content={AUTOMATED_TASK_TOOLTIP} isLabel>
                  <NumberBadge role="img" tabIndex={0}>
                    {number}
                    <NumberBadgeCornerSparkle aria-hidden="true">
                      <SparkleIcon />
                    </NumberBadgeCornerSparkle>
                  </NumberBadge>
                </Tooltip>
              ) : (
                <NumberBadge>{number}</NumberBadge>
              )}
              <AutoTaskPreviewCopy>
                <AutoTaskPreviewTaskTitle>
                  {task.title}
                </AutoTaskPreviewTaskTitle>
                <AutoTaskPreviewDescription>
                  {task.description}
                </AutoTaskPreviewDescription>
              </AutoTaskPreviewCopy>
            </AutoTaskPreviewRow>
          );
        })}
      </AutoTaskPreviewRows>
    </AutoTaskPreviewCard>
  );
}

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
  const [isPanelOpen, setPanelOpen] = useState(false);

  return (
    <ApprovalRequestsWidget
      layout={layout}
      onLayoutChange={onLayoutChange}
      subject={DEFAULT_APPROVAL_DRAFT.subject}
      description={DEFAULT_APPROVAL_DRAFT.description}
      onViewAll={() => setPanelOpen((open) => !open)}
      isPanelOpen={isPanelOpen}
    />
  );
}

function TasksPreview({
  state,
  phase,
  completedTaskPhases,
  onStateChange,
}: {
  state: TasksWidgetState;
  phase: TasksWidgetPhase;
  completedTaskPhases: string[];
  onStateChange: (state: TasksWidgetState) => void;
}) {
  const [isPanelOpen, setPanelOpen] = useState(false);

  return (
    <TasksWidget
      tasks={[]}
      phase={phase}
      state={state}
      completedTaskPhases={completedTaskPhases}
      maxVisible={3}
      onStateChange={onStateChange}
      onViewAll={() => setPanelOpen((open) => !open)}
      isPanelOpen={isPanelOpen}
    />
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

// Owns its own visibility state: Garden's Combobox scrolls its input back into
// view whenever it re-renders, so toggling these tooltips from the page level
// would drag the page back up to the approver field while scrolling past.
function AutomatedTaskIconSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [areTooltipsVisible, setTooltipsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setTooltipsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <Section id="automated-task-icon" ref={sectionRef}>
      <SectionHeader>
        <SectionCopy>
          <SectionTitle>Automated task icon</SectionTitle>
          <SectionDescription>
            Shows ways to mark automated tasks. Each icon uses the same hover and
            focus states as the task completion control. The plain circle
            provides a reference.
          </SectionDescription>
          <Source>
            Built with <Code>AutomatedTaskCompletionControl</Code>,{" "}
            <Code>DRAFT_TASK_PHASES</Code>,{" "}
            <Code>@zendeskgarden/svg-icons</Code>, and{" "}
            <Code>@zendesk-ui/assets</Code>
          </Source>
        </SectionCopy>
      </SectionHeader>
      <Preview>
        <AutoTaskGrid>
          <AutoTaskCard>
            <AutoTaskName>Task list</AutoTaskName>
            <AutoTaskDescription>
              Places a sparkle inside the circle to mark an automated task.
            </AutoTaskDescription>
            <AutoTaskStates>
              <AutoTaskState>
                <IconButton
                  isBasic
                  size="small"
                  aria-label="Reference task completion control"
                >
                  <AutoSlot aria-hidden="true">
                    <CircleStrokeIcon />
                  </AutoSlot>
                </IconButton>
                <AutoTaskStateLabel>Reference</AutoTaskStateLabel>
              </AutoTaskState>
              <AutoTaskState>
                <AutomatedTaskCompletionControl completed={false} />
                <AutoTaskStateLabel>Automated</AutoTaskStateLabel>
              </AutoTaskState>
              <AutoTaskState>
                <ForcedIconButtonHover>
                  <AutomatedTaskCompletionControl completed={false} />
                </ForcedIconButtonHover>
                <AutoTaskStateLabel>Hover</AutoTaskStateLabel>
              </AutoTaskState>
              <AutoTaskState>
                <AutomatedTaskCompletionControl completed />
                <AutoTaskStateLabel>Completed</AutoTaskStateLabel>
              </AutoTaskState>
            </AutoTaskStates>
            <AutoTaskTooltipPreview>
              <AutomatedTaskCompletionControl
                completed
                isTooltipVisible={areTooltipsVisible}
              />
              <AutoTaskStateLabel>Tooltip</AutoTaskStateLabel>
            </AutoTaskTooltipPreview>
          </AutoTaskCard>

          <AutoTaskCard>
            <AutoTaskName>Task plan</AutoTaskName>
            <AutoTaskDescription>
              Keeps the step number inside the badge and adds a sparkle in the
              corner to mark the task as automated.
            </AutoTaskDescription>
            <AutoTaskStates>
              <AutoTaskState>
                <NumberBadge aria-hidden="true">1</NumberBadge>
                <AutoTaskStateLabel>Reference</AutoTaskStateLabel>
              </AutoTaskState>
              <AutoTaskState>
                <Tooltip content={AUTOMATED_TASK_TOOLTIP} isLabel>
                  <NumberBadgeRange role="img" tabIndex={0}>
                    {AUTOMATED_TASK_NUMBERS.map((number) => (
                      <NumberBadge key={number}>
                        {number}
                        <NumberBadgeCornerSparkle aria-hidden="true">
                          <SparkleIcon />
                        </NumberBadgeCornerSparkle>
                      </NumberBadge>
                    ))}
                  </NumberBadgeRange>
                </Tooltip>
                <AutoTaskStateLabel>Automated</AutoTaskStateLabel>
              </AutoTaskState>
            </AutoTaskStates>
            <AutoTaskTooltipPreview>
              <Tooltip
                content={AUTOMATED_TASK_TOOLTIP}
                isLabel
                isVisible={areTooltipsVisible}
              >
                <NumberBadge role="img" tabIndex={0}>
                  1
                  <NumberBadgeCornerSparkle aria-hidden="true">
                    <SparkleIcon />
                  </NumberBadgeCornerSparkle>
                </NumberBadge>
              </Tooltip>
              <AutoTaskStateLabel>Tooltip</AutoTaskStateLabel>
            </AutoTaskTooltipPreview>
          </AutoTaskCard>
        </AutoTaskGrid>
        <AutoTaskExamples>
          <AutoTaskExamplesTitle>Task list examples</AutoTaskExamplesTitle>
          <AutoTaskPreviewGrid>
            <AutomatedTaskListPreview completed={false} />
            <AutomatedTaskListPreview completed />
            <AutomatedTaskPlanPreview />
          </AutoTaskPreviewGrid>
        </AutoTaskExamples>
      </Preview>
    </Section>
  );
}

export default function ComponentShowcaseLab() {
  const [draftApprovalLayout, setDraftApprovalLayout] =
    useState<ApprovalRequestWidgetLayout>("single");
  const [approvalLayout, setApprovalLayout] =
    useState<ApprovalRequestsWidgetLayout>("single");
  const [scheduleVariant, setScheduleVariant] =
    useState<ScheduleTimelineVariant>("conflict");
  const [scheduleTiming, setScheduleTiming] =
    useState<ScheduleTimingState>("upcoming");
  const [taskState, setTaskState] = useState<TasksWidgetState>("first");
  const [taskPhaseIndex, setTaskPhaseIndex] = useState(0);
  const [plannedTaskExampleIndex, setPlannedTaskExampleIndex] = useState(0);
  const [policyState, setPolicyState] =
    useState<PolicyProcessingState>("wrong-document");
  const plannedTaskExample = plannedTaskExamples[plannedTaskExampleIndex];

  useEffect(() => {
    if (window.location.hash) return;

    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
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
                    type column.
                  </SectionDescription>
                  <Source>
                    Built with <Code>RequestFormFieldVariations</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Preview>
                <RequestFormFieldVariations />
              </Preview>
            </Section>

            <Section id="approval-request">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Approval request</SectionTitle>
                  <SectionDescription>
                    Shows the approval request configured during Draft. Compare
                    the sequential workflow with the condensed approver list.
                  </SectionDescription>
                  <Source>
                    Built with <Code>ApprovalRequestWidget</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Controls aria-label="Approval request layouts">
                <ControlLabel>Layout</ControlLabel>
                {(["stepped", "single"] as const).map((layout) => (
                  <ToggleButton
                    key={layout}
                    size="small"
                    isPressed={draftApprovalLayout === layout}
                    onClick={() => setDraftApprovalLayout(layout)}
                  >
                    {layout === "stepped" ? "Multistep" : "Single step"}
                  </ToggleButton>
                ))}
              </Controls>
              <Preview>
                <ApprovalRequestWidget
                  approvalDraft={DEFAULT_APPROVAL_DRAFT}
                  layout={draftApprovalLayout}
                  onLayoutChange={setDraftApprovalLayout}
                  onEdit={() => undefined}
                />
              </Preview>
            </Section>

            <Section id="parallel-approval-editor">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Parallel approval editor</SectionTitle>
                  <SectionDescription>
                    Select the approvers who receive the request at the same
                    time.
                  </SectionDescription>
                  <Source>
                    Built with <Code>ParallelApprovalEditor</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Preview>
                <ParallelApprovalEditor />
              </Preview>
            </Section>

            <Section id="approval-requests">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Approval requests</SectionTitle>
                  <SectionDescription>
                    Shows approval progress and approver status in single-step
                    and multistep layouts. Select a layout to compare them.
                  </SectionDescription>
                  <Source>
                    Built with <Code>ApprovalRequestsWidget</Code> and{" "}
                    <Code>ApprovalSummary</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Controls aria-label="Approval request layouts">
                <ControlLabel>Layout</ControlLabel>
                {(["single", "stepped"] as const).map((layout) => (
                  <ToggleButton
                    key={layout}
                    size="small"
                    isPressed={approvalLayout === layout}
                    onClick={() => setApprovalLayout(layout)}
                  >
                    {layout === "stepped" ? "Multistep" : "Single step"}
                  </ToggleButton>
                ))}
              </Controls>
              <Preview>
                <ApprovalRequestsPreview
                  layout={approvalLayout}
                  onLayoutChange={setApprovalLayout}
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
              <Controls aria-label="Calendar states">
                <ControlLabel>Calendar state</ControlLabel>
                {(Object.keys(scheduleLabels) as ScheduleTimelineVariant[]).map(
                  (variant) => (
                    <ToggleButton
                      key={variant}
                      size="small"
                      isPressed={scheduleVariant === variant}
                      onClick={() => setScheduleVariant(variant)}
                    >
                      {scheduleLabels[variant]}
                    </ToggleButton>
                  ),
                )}
              </Controls>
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
              <Preview>
                <ScheduleWidget
                  variant={scheduleVariant}
                  headline={scheduleTimingReadouts[scheduleTiming].headline}
                  headlineValue={scheduleTimingReadouts[scheduleTiming].value}
                  now={scheduleTimingReadouts[scheduleTiming].now}
                  onVariantChange={setScheduleVariant}
                  onOpenCalendar={() => undefined}
                />
              </Preview>
            </Section>

            <Section id="planned-tasks">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Planned tasks</SectionTitle>
                  <SectionDescription>
                    Shows planned task counts for each upcoming step during
                    Draft. Select a step to open its tasks in the side panel.
                  </SectionDescription>
                  <Source>
                    Built with <Code>DraftTaskPlanWidget</Code> and{" "}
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
              <Preview>
                <DraftTaskPlanWidget
                  plannedPhases={plannedTaskExample.phases}
                />
              </Preview>
            </Section>

            <Section id="tasks">
              <SectionHeader>
                <SectionCopy>
                  <SectionTitle>Tasks</SectionTitle>
                  <SectionDescription>
                    The card reads as position in the phase — what just
                    finished, what is happening now, and what follows. Pick a
                    stage and a position to compare them. The side panel shows
                    the full list.
                  </SectionDescription>
                  <Source>
                    Built with <Code>TasksWidget</Code> and{" "}
                    <Code>DRAFT_TASK_PHASES</Code>
                  </Source>
                </SectionCopy>
              </SectionHeader>
              <Controls aria-label="Task stages">
                <ControlLabel>Stage</ControlLabel>
                {TASK_PHASES.map((option, index) => (
                  <ToggleButton
                    key={option.phase}
                    size="small"
                    isPressed={taskPhaseIndex === index}
                    onClick={() => setTaskPhaseIndex(index)}
                  >
                    {option.phase}
                  </ToggleButton>
                ))}
              </Controls>
              <Controls aria-label="Task states">
                <ControlLabel>Position</ControlLabel>
                {(Object.keys(TASK_STATE_LABELS) as TasksWidgetState[]).map(
                  (state) => (
                    <ToggleButton
                      key={state}
                      size="small"
                      isPressed={taskState === state}
                      onClick={() => setTaskState(state)}
                    >
                      {TASK_STATE_LABELS[state]}
                    </ToggleButton>
                  ),
                )}
              </Controls>
              <Preview>
                <TasksPreview
                  state={taskState}
                  phase={TASK_PHASES[taskPhaseIndex].phase}
                  completedTaskPhases={
                    TASK_PHASES[taskPhaseIndex].completedBefore
                  }
                  onStateChange={setTaskState}
                />
              </Preview>
            </Section>

            <AutomatedTaskIconSection />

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
