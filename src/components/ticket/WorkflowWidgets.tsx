import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import styled, { css, keyframes } from "styled-components";
import {
  Anchor,
  Avatar,
  Button,
  DEFAULT_THEME,
  IconButton,
  LG,
  MD,
  PALETTE,
  Progress,
  SM,
  Stepper,
  Tag,
  Tooltip,
  Well,
} from "@zendesk-ui/react-components";
import CheckCircleIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import CheckCircleFillIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
import CircleIcon from "@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";
import ClipboardListIcon from "@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react";
import InfoIcon from "@zendesk-ui/assets/icons/20px/circle-info-stroke.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import NewWindowIcon from "@zendesk-ui/assets/icons/20px/external-link-fill.svg?react";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UnpinIcon from "../../icons/central-icon-system/pin-off-stroke.svg?react";

import ScheduleWindowTimeline, {
  type ScheduleTimelineVariant,
} from "../ScheduleWindowTimeline";
import ApproverTag from "../ApproverTag";
import ApprovalSummary from "./ApprovalSummary";
import ApprovalRequestPanel from "./ApprovalRequestPanel";
import WidgetTitle from "./WidgetTitle";
import WidgetIconButton from "./WidgetIconButton";
import { MOCK_APPROVALS, type ApprovalRequest } from "./approvalsData";
import { DRAFT_TASK_PHASES } from "./draftTaskPhases";
import type { ApprovalDraft } from "./ApprovalRequestsList";
import type { Task } from "./CustomTasksPanel";
import TaskAssignmentToggleGroup from "./TaskAssignmentToggleGroup";
import {
  AI_TASK_COMPLETION_TOOLTIP,
  getTaskAssignment,
  hasAssignedTasks,
  LINKED_TICKET_TASK_COMPLETION_TOOLTIP,
  SEQUENTIAL_TASK_LOCKED_TOOLTIP,
  type TaskAssignmentCounts,
  type TaskAssignmentFilter,
} from "./taskAssignment";
import TaskAiAgentBadge from "./TaskAiAgentBadge";
import AutomatedTaskCompletionControl from "./AutomatedTaskCompletionControl";
import { isAutomatedTask } from "./taskAutomation";
import { useVisionMode } from "../VisionModeContext";

const WidgetWell = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
`;

const ClickableWidget = styled(WidgetWell)`
  cursor: pointer;
  display: flex;
  flex-direction: column;
`;

// The pinned widget rendered without the prototype's click-to-cycle affordance.
export const StaticWidget = styled(WidgetWell)`
  display: flex;
  flex-direction: column;
`;

const WidgetHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${(p) => p.theme.space.xs};
  /* Same header-to-body gap as SummaryHeader, so every card in the Details
     tab breaks between its heading and its content at the same distance. */
  margin-bottom: ${(p) => p.theme.space.md};
`;

// Keeps a widget's own action and its unpin control together on the right.
const WidgetHeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.xxs};
`;

const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${(p) => p.theme.space.md};
`;

const InfoRow = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const InfoLabel = styled.div`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
  width: 92px;
  flex-shrink: 0;
`;

const InfoValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  flex: 1;
`;

const ApproverList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const AgentAccessHint = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
  color: ${PALETTE.grey[700]};

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }
`;

const Empty = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 24px;
`;

const EmptyIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[600]};
  margin-bottom: 16px;

  svg {
    width: 22px;
    height: 22px;
  }
`;

const EmptyTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const EmptyText = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[600]};
  max-width: 320px;
`;

/* ── Tasks stepper ─────────────────────────────────────────────
   The card reads as position in the phase — what just finished, what is
   happening now, and what follows. The side panel still holds the full list. */

const StepperWrap = styled.div<{ $hasMore?: boolean }>`
  ol {
    margin: 0;
  }

  /* The step marker is the task's completion control, so drop Garden's
     numbered chip and let the icon button sit in its place. */
  [data-garden-id="accordions.step_icon"] {
    background: transparent;
    color: inherit;
    overflow: visible;

    > * {
      flex-shrink: 0;
    }
  }

  /* Garden collapses every step but the active one, and no step here is
     active — each one shows its task. With no padding under the text the
     block is the text, so the task sits centred between the two markers. */
  [data-garden-id="accordions.step_content"] {
    grid-template-rows: 1fr;
    padding-bottom: 0;
    min-width: 0;
  }

  /* The tile around the current task needs clearance before the next marker,
     which the other steps do not: their text ends the block. */
  [data-garden-id="accordions.step"][data-state="todo"]
    [data-garden-id="accordions.step_content"] {
    padding-bottom: ${DEFAULT_THEME.space.sm};
  }

  /* No step is Garden-active, so nothing picks out where the agent is. The
     task in progress takes the weight and colour Garden gives its active step
     label, matching the request wizard. */
  [data-garden-id="accordions.step"][data-state="todo"]
    [data-garden-id="accordions.step_label_text"] {
    font-weight: 600;
    color: ${PALETTE.grey[900]};
  }

  /* Garden ends the connector at the last step. The line continues only when
     the phase carries on past the tasks the card shows. */
  ${({ $hasMore }) =>
    $hasMore &&
    css`
      [data-garden-id="accordions.step"]:last-child
        [data-garden-id="accordions.step_content"] {
        border-left: 1px solid ${PALETTE.grey[300]};
      }
    `}
`;

// Completing a task moves the sequence on. The tile collapses so the steps
// below travel up into its place, which is the sequence advancing rather than
// the card redrawing.
const tileEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

// The marker lands on its completed state with a beat of its own, so the click
// is acknowledged before everything moves.
const markerPop = keyframes`
  0% {
    transform: scale(0.5);
    opacity: 0.3;
  }
  60% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`;

// The task in hand gets a tile, so the one thing to act on reads as an object
// rather than another line of history.
const StepTile = styled.div`
  padding: ${DEFAULT_THEME.space.base * 4}px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
  animation: ${tileEnter} 240ms ease both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// Collapsing a grid row from 1fr to 0fr animates the height without pinning a
// pixel value the content has to stay under.
const StepTileWrap = styled.div<{ $completing?: boolean }>`
  display: grid;
  grid-template-rows: ${({ $completing }) => ($completing ? "0fr" : "1fr")};
  opacity: ${({ $completing }) => ($completing ? 0 : 1)};
  transition:
    grid-template-rows 280ms ease,
    opacity 220ms ease;

  > * {
    overflow: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const MarkerPop = styled.span`
  display: inline-flex;
  animation: ${markerPop} 260ms ease both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const StepTileAction = styled.div`
  margin-top: ${DEFAULT_THEME.space.sm};
`;

// A task tracked in its own ticket is closed out there, so the card explains
// that instead of offering an action it cannot honour. One line, so the icon
// sits on the text's centre line rather than its first line.
const StepTileNote = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xxs};
  margin-top: ${DEFAULT_THEME.space.sm};
  color: ${PALETTE.grey[700]};

  svg {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
  }
`;

const StepTitle = styled(MD).attrs({ tag: "p" })<{ $done?: boolean }>`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  text-decoration: ${({ $done }) => ($done ? "line-through" : "none")};
`;

const StepDescription = styled(SM).attrs({ tag: "p" })`
  margin: ${DEFAULT_THEME.space.xxs} 0 0;
  color: ${PALETTE.grey[700]};
  line-height: 18px;
`;

// Closes out the sequence under the last task shown.
const StepperMore = styled(SM).attrs({ tag: "p" })`
  margin: ${DEFAULT_THEME.space.xs} 0 0;
  color: ${PALETTE.grey[700]};
`;

const TaskRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;

  & + & {
    margin-top: 12px;
  }
`;

const TaskBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const TaskLinkedTicket = styled.div`
  display: flex;
  align-items: center;
  padding: ${DEFAULT_THEME.space.sm};
  gap: ${DEFAULT_THEME.space.sm};
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: ${DEFAULT_THEME.borderRadii.sm};
  margin-top: ${DEFAULT_THEME.space.xs};
`;

const TaskLinkIcon = styled.div`
  width: 16px;
  height: 16px;
  color: ${PALETTE.grey[700]};
  flex-shrink: 0;
  display: flex;
  align-items: center;
`;

const TaskLinkMeta = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
  white-space: nowrap;
`;

const TaskDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const TaskPersonBadge = styled(Tag)`
  margin-top: 8px;
`;

const TaskProgress = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ProgressBar = styled.div`
  width: 40px;
`;

const WidgetTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
`;

const TaskAssignmentFilters = styled.div`
  margin-bottom: 16px;
`;

const APPROVAL_STEP_TWO = MOCK_APPROVALS.slice(3).map((approval) => ({
  name: approval.title,
  isGroup: approval.isGroup ?? false,
}));

const renderApprovers = (approvers: { name: string; isGroup: boolean }[]) => (
  <ApproverList>
    {approvers.map((approver) => (
      <ApproverTag
        key={approver.name}
        name={approver.name}
        isGroup={approver.isGroup}
      />
    ))}
  </ApproverList>
);

// The Details card a draft's approvals live in before the request is sent: the
// heading and its unpin control around the form that edits the draft.
export function ApprovalDraftCard({
  onUnpin,
  children,
}: {
  onUnpin?: () => void;
  children: React.ReactNode;
}) {
  return (
    <StaticWidget>
      <SummaryHeader>
        <WidgetTitle section="approvals">Approval requests</WidgetTitle>
        {onUnpin && (
          <Tooltip content="Unpin">
            <WidgetIconButton
              aria-label="Unpin approval requests"
              onClick={onUnpin}
            >
              <UnpinIcon />
            </WidgetIconButton>
          </Tooltip>
        )}
      </SummaryHeader>
      {children}
    </StaticWidget>
  );
}

export type ApprovalRequestWidgetLayout = "stepped" | "single";

export function ApprovalRequestWidget({
  approvalDraft,
  layout,
  onLayoutChange,
  onUnpin,
  onEdit,
  hideHeader = false,
  agentsCanEdit,
}: {
  approvalDraft: ApprovalDraft;
  layout: ApprovalRequestWidgetLayout;
  onLayoutChange?: (layout: ApprovalRequestWidgetLayout) => void;
  // Releases the form into its side panel, which is where a draft is edited.
  onUnpin?: () => void;
  // Where the card can't be pinned, the header carries the section icon the
  // other Details cards use and this action opens the panel to edit the draft.
  onEdit?: () => void;
  hideHeader?: boolean;
  agentsCanEdit?: boolean;
}) {
  const approvalSteps = approvalDraft.steps?.map((step) => step.approvers) ?? [
    approvalDraft.approvers,
    APPROVAL_STEP_TWO,
  ];
  const allApprovers = approvalSteps.flat();
  const approversAreEditable = layout === "single" && agentsCanEdit === true;
  // When approver editing is a live concept (agentsCanEdit is set) and it's
  // currently Read-only, the approval collapses to just the primary approver
  // (Line manager 1). While Editable, every approver is shown.
  const approverEditingEnforced = agentsCanEdit !== undefined;
  const readOnlyApprovers = approverEditingEnforced && !approversAreEditable;
  const lineManagerOnly = allApprovers.filter(
    (approver) => approver.name === "Line manager 1",
  );
  const readOnlyApproverList = lineManagerOnly.length
    ? lineManagerOnly
    : allApprovers.slice(0, 1);
  const approvalEditingTooltip = approversAreEditable
    ? "Allow editing approvals during change request creation"
    : "Editing approvals during change request creation is turned off";
  const toggleLayout = () =>
    onLayoutChange?.(layout === "stepped" ? "single" : "stepped");
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;

    if (onLayoutChange && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      toggleLayout();
    }
  };

  return (
    <ClickableWidget
      role={onLayoutChange ? "button" : undefined}
      tabIndex={onLayoutChange ? 0 : undefined}
      aria-label={
        onLayoutChange
          ? layout === "stepped"
            ? "Show approvers as a single list"
            : "Show approvers grouped by step"
          : undefined
      }
      onClick={toggleLayout}
      onKeyDown={handleKeyDown}
      style={onLayoutChange ? undefined : { cursor: "default" }}
    >
      {!hideHeader && (
        <SummaryHeader>
          {onEdit ? (
            <WidgetTitle section="approvals">Approval requests</WidgetTitle>
          ) : (
            <LG style={{ margin: 0 }}>Approval request</LG>
          )}
          {onEdit && (
            <Button
              isBasic
              onClick={(event) => {
                event.stopPropagation();
                onEdit();
              }}
            >
              Edit
            </Button>
          )}
          {onUnpin && (
            <Tooltip content="Unpin">
              <WidgetIconButton
                aria-label="Unpin approval request"
                onClick={(event) => {
                  event.stopPropagation();
                  onUnpin();
                }}
              >
                <UnpinIcon />
              </WidgetIconButton>
            </Tooltip>
          )}
        </SummaryHeader>
      )}

      {readOnlyApprovers ? (
        <InfoRow>
          <InfoLabel>Approvers</InfoLabel>
          <InfoValue>{renderApprovers(readOnlyApproverList)}</InfoValue>
        </InfoRow>
      ) : layout === "stepped" && approvalSteps.length > 1 ? (
        <>
          {approvalSteps.map((approvers, index) => (
            <InfoRow key={index}>
              <InfoLabel>Step {index + 1}</InfoLabel>
              <InfoValue>{renderApprovers(approvers)}</InfoValue>
            </InfoRow>
          ))}
        </>
      ) : (
        <InfoRow>
          <InfoLabel>Approvers</InfoLabel>
          <InfoValue>{renderApprovers(allApprovers)}</InfoValue>
        </InfoRow>
      )}

      {agentsCanEdit !== undefined && (
        <InfoRow>
          <InfoLabel aria-hidden="true" />
          <AgentAccessHint>
            <InfoIcon aria-hidden="true" />
            <SM style={{ margin: 0 }}>
              {approversAreEditable
                ? "Approvers can be edited while creating a change request."
                : "Approvers can't be edited while creating a change request."}
            </SM>
          </AgentAccessHint>
        </InfoRow>
      )}

      {approvalDraft.subject && (
        <InfoRow>
          <InfoLabel>Subject</InfoLabel>
          <InfoValue>{approvalDraft.subject}</InfoValue>
        </InfoRow>
      )}
      {approvalDraft.description && (
        <InfoRow>
          <InfoLabel>Description</InfoLabel>
          <InfoValue>{approvalDraft.description}</InfoValue>
        </InfoRow>
      )}
    </ClickableWidget>
  );
}

export type ApprovalRequestsWidgetLayout = "stepped" | "single";

export function ApprovalRequestsWidget({
  layout,
  onLayoutChange,
  onUnpin,
  onSelectApproval,
  selectedApprovalId,
  onCloseApproval,
  forceApproved = false,
  canWithdraw = false,
  subject,
  description,
  approvals,
  stepApproverNames,
}: {
  layout: ApprovalRequestsWidgetLayout;
  onLayoutChange?: (layout: ApprovalRequestsWidgetLayout) => void;
  // Moves the section back out of the Details tab and into its side panel.
  onUnpin?: () => void;
  onSelectApproval?: (approvalId: string) => void;
  // Drilling into an approver swaps the widget body for the approval detail,
  // the same way the side panel replaces its list.
  selectedApprovalId?: string | null;
  onCloseApproval?: () => void;
  forceApproved?: boolean;
  canWithdraw?: boolean;
  subject?: string;
  description?: string;
  approvals?: ApprovalRequest[];
  stepApproverNames?: string[][];
}) {
  if (selectedApprovalId && onCloseApproval) {
    return (
      <StaticWidget>
        <ApprovalRequestPanel
          inline
          approvalId={selectedApprovalId}
          onClose={onCloseApproval}
          forceApproved={forceApproved}
        />
      </StaticWidget>
    );
  }

  // Without a layout to switch to, the card is just a card — no pointer cursor
  // or button role promising a click that does nothing.
  const Frame = onLayoutChange ? ClickableWidget : StaticWidget;

  return (
    <Frame
      role={onLayoutChange ? "button" : undefined}
      tabIndex={onLayoutChange ? 0 : undefined}
      aria-label={
        onLayoutChange
          ? layout === "stepped"
            ? "Show single approval layout"
            : "Show stepped approval layout"
          : undefined
      }
      onClick={
        onLayoutChange
          ? () => onLayoutChange(layout === "stepped" ? "single" : "stepped")
          : undefined
      }
    >
      <ApprovalSummary
        subject={subject}
        description={description}
        approvals={approvals}
        onUnpin={onUnpin}
        onSelectApproval={onSelectApproval}
        canWithdraw={canWithdraw}
        layout={layout}
        stepApproverNames={stepApproverNames}
      />
    </Frame>
  );
}

const SCHEDULE_VARIANTS: ScheduleTimelineVariant[] = [
  "clear",
  "others",
  "conflict",
];

export function ScheduleWidget({
  variant,
  headline = "Starts in",
  headlineValue = "2 days",
  now,
  onVariantChange,
  onOpenCalendar,
  onUnpin,
}: {
  variant: ScheduleTimelineVariant;
  headline?: string;
  headlineValue?: string;
  now?: number;
  onVariantChange?: (variant: ScheduleTimelineVariant) => void;
  onOpenCalendar?: () => void;
  // Releases the section from the Details tab back to the schedule accordion.
  onUnpin?: () => void;
}) {
  const nextVariant =
    SCHEDULE_VARIANTS[
      (SCHEDULE_VARIANTS.indexOf(variant) + 1) % SCHEDULE_VARIANTS.length
    ];

  return (
    <ClickableWidget
      role={onVariantChange ? "button" : undefined}
      tabIndex={onVariantChange ? 0 : undefined}
      aria-label={
        onVariantChange ? `Show ${nextVariant} calendar state` : undefined
      }
      onClick={() => onVariantChange?.(nextVariant)}
    >
      <WidgetHeader>
        <WidgetTitle section="schedule">Schedule</WidgetTitle>
        <WidgetHeaderActions>
          {onOpenCalendar && (
            <Button
              isBasic
              isPill={false}
              aria-label="Calendar (opens in a new tab)"
              onClick={(event) => {
                event.stopPropagation();
                onOpenCalendar();
              }}
            >
              Calendar
              <Button.EndIcon>
                <NewWindowIcon />
              </Button.EndIcon>
            </Button>
          )}
          {onUnpin && (
            <Tooltip content="Unpin">
              <WidgetIconButton
                aria-label="Unpin schedule"
                onClick={(event) => {
                  event.stopPropagation();
                  onUnpin();
                }}
              >
                <UnpinIcon />
              </WidgetIconButton>
            </Tooltip>
          )}
        </WidgetHeaderActions>
      </WidgetHeader>
      <ScheduleWindowTimeline
        variant={variant}
        headline={headline}
        headlineValue={headlineValue}
        now={now}
      />
    </ClickableWidget>
  );
}

export type TasksWidgetState =
  | "empty"
  | "first"
  | "middle"
  | "last"
  | "complete";
export type TasksWidgetPhase = "Implementation" | "Review" | "Rolled back";

// The step marker doubles as the task's completion control, so it carries that
// task's real state: done, open and actionable, or waiting on the task above.
function TaskStepControl({
  task,
  state,
  showAutomationMarker,
  justCompleted = false,
  onToggle,
}: {
  task: Task;
  state: "done" | "todo" | "locked";
  showAutomationMarker: boolean;
  justCompleted?: boolean;
  onToggle?: (taskId: number) => void;
}) {
  if (showAutomationMarker) {
    return <AutomatedTaskCompletionControl completed={task.completed} />;
  }

  if (state === "done") {
    const check = <CheckCircleFillIcon />;
    return (
      <IconButton
        isBasic
        size="small"
        disabled
        aria-label={`${task.title} is complete`}
      >
        {justCompleted ? <MarkerPop>{check}</MarkerPop> : check}
      </IconButton>
    );
  }

  if (state === "locked") {
    return (
      <Tooltip content={SEQUENTIAL_TASK_LOCKED_TOOLTIP}>
        <IconButton
          isBasic
          size="small"
          onClick={(event) => event.stopPropagation()}
          aria-label={SEQUENTIAL_TASK_LOCKED_TOOLTIP}
          style={{ cursor: "default", opacity: 0.6 }}
        >
          <CircleStrokeIcon />
        </IconButton>
      </Tooltip>
    );
  }

  // The linked ticket carries this task, so it is no more tickable here than a
  // task still waiting its turn — same dashed marker, its own reason. The
  // completed case is already handled above.
  if (task.linkedTicket) {
    return (
      <Tooltip content={LINKED_TICKET_TASK_COMPLETION_TOOLTIP}>
        <IconButton
          isBasic
          size="small"
          onClick={(event) => event.stopPropagation()}
          aria-label={LINKED_TICKET_TASK_COMPLETION_TOOLTIP}
          style={{ cursor: "default", opacity: 0.6 }}
        >
          <CircleStrokeIcon />
        </IconButton>
      </Tooltip>
    );
  }

  return (
    <IconButton
      isBasic
      size="small"
      onClick={(event) => {
        event.stopPropagation();
        onToggle?.(task.id);
      }}
      aria-label={`Mark ${task.title} as complete`}
    >
      <CircleIcon />
    </IconButton>
  );
}

// Clicking the card walks the agent through the phase, so the states are
// positions in the task list rather than loose descriptions of it.
const TASK_STATES: TasksWidgetState[] = [
  "first",
  "middle",
  "last",
  "complete",
  "empty",
];

export const TASK_STATE_LABELS: Record<TasksWidgetState, string> = {
  empty: "No tasks",
  first: "On first task",
  middle: "On middle task",
  last: "On last task",
  complete: "All done",
};

// Finishing the current task moves the agent one place along the phase.
const POSITION_AFTER_COMPLETE: Partial<
  Record<TasksWidgetState, TasksWidgetState>
> = {
  first: "middle",
  middle: "last",
  last: "complete",
};

// How many of the phase's own tasks are finished at each position. Tasks
// carried in from an earlier phase are always done and counted separately.
function doneCountForState(state: TasksWidgetState, total: number) {
  switch (state) {
    case "empty":
    case "first":
      return 0;
    case "middle":
      return Math.min(1, total);
    case "last":
      return Math.max(total - 1, 0);
    case "complete":
      return total;
  }
}

export function TasksWidget({
  tasks,
  phase,
  state,
  completedTaskPhases = [],
  maxVisible = 3,
  onStateChange,
  onViewAll,
  isPanelOpen = false,
  onTaskToggle,
  assignmentFilter = null,
  assignmentCounts,
  onAssignmentFilterChange,
  showAutomationMarkers = false,
}: {
  tasks: Task[];
  phase: TasksWidgetPhase;
  state: TasksWidgetState;
  completedTaskPhases?: string[];
  maxVisible?: number;
  onStateChange?: (state: TasksWidgetState) => void;
  onViewAll?: (phase: TasksWidgetPhase) => void;
  // Drives the header action label: the tasks side panel is already showing.
  isPanelOpen?: boolean;
  onTaskToggle?: (taskId: number) => void;
  assignmentFilter?: TaskAssignmentFilter;
  assignmentCounts?: TaskAssignmentCounts;
  onAssignmentFilterChange?: (filter: TaskAssignmentFilter) => void;
  showAutomationMarkers?: boolean;
}) {
  const isVisionMode = useVisionMode();
  const shouldShowAutomationMarkers =
    showAutomationMarkers || isVisionMode;
  // Held only for the length of the hand-off: the marker shows its completed
  // state and the tile collapses before the sequence moves on.
  const [completingTaskId, setCompletingTaskId] = useState<number | null>(null);
  const handOffTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (handOffTimer.current !== null) {
        window.clearTimeout(handOffTimer.current);
      }
    },
    [],
  );
  const plannedTasks = DRAFT_TASK_PHASES[phase] ?? [];
  const plannedTaskTitles = new Set(
    plannedTasks.map((plannedTask) => plannedTask.title),
  );
  const plannedPhaseTasks: Task[] = plannedTasks.map(
    (plannedTask, index) => {
      const savedTask = tasks.find(
        (task) => task.title === plannedTask.title,
      );

      return {
        ...(savedTask ?? {
          id: 20000 + index,
          title: plannedTask.title,
          description: plannedTask.description,
          completed: false,
          isAdHoc: false,
        }),
        isAutomated: plannedTask.isAutomated,
        linkedTicket: savedTask?.linkedTicket ?? plannedTask.linkedTicket,
      };
    },
  );
  const customPhaseTasks = tasks.filter(
    (task) =>
      task.isAdHoc &&
      !plannedTaskTitles.has(task.title) &&
      (task.stage === phase || task.stage == null),
  );
  const phaseTasks = [...plannedPhaseTasks, ...customPhaseTasks];
  const completedPhaseSet = new Set(completedTaskPhases);
  const historicalPlannedTasks: Task[] = completedTaskPhases.flatMap(
    (completedPhase, phaseIndex) =>
      (DRAFT_TASK_PHASES[completedPhase] ?? []).map(
        (plannedTask, taskIndex) => {
          const savedTask = tasks.find(
            (task) => task.title === plannedTask.title,
          );

          return {
            ...(savedTask ?? {
              id: 30000 + phaseIndex * 100 + taskIndex,
              title: plannedTask.title,
              description: plannedTask.description,
              isAdHoc: false,
            }),
            isAutomated: plannedTask.isAutomated,
            linkedTicket: savedTask?.linkedTicket ?? plannedTask.linkedTicket,
            completed: true,
          };
        },
      ),
  );
  const historicalPlannedTitles = new Set(
    historicalPlannedTasks.map((task) => task.title),
  );
  const historicalCustomTasks = tasks
    .filter(
      (task) =>
        task.isAdHoc &&
        task.stage != null &&
        completedPhaseSet.has(task.stage) &&
        !historicalPlannedTitles.has(task.title),
    )
    .map((task) => ({ ...task, completed: true }));
  const historicalTasks = [
    ...historicalPlannedTasks,
    ...historicalCustomTasks,
  ];
  const nextState =
    TASK_STATES[(TASK_STATES.indexOf(state) + 1) % TASK_STATES.length];
  const isDonePreview = state === "complete";
  // The state names a position in the phase, so it decides how far through the
  // phase's own tasks the agent is.
  const phaseDoneCount = doneCountForState(state, phaseTasks.length);
  const effectiveTasks =
    state === "empty"
      ? []
      : phaseTasks.map((task, index) => ({
          ...task,
          completed: index < phaseDoneCount,
        }));
  const effectiveAssignmentFilter =
    assignmentFilter !== null &&
    assignmentCounts &&
    assignmentCounts[assignmentFilter] === 0
      ? null
      : assignmentFilter;
  // Tasks carried in from a phase the change has already passed are done, so
  // they only count towards progress rather than the steps on show.
  const sequenceTasks = [...historicalTasks, ...effectiveTasks];
  const filteredSequence =
    effectiveAssignmentFilter === null
      ? sequenceTasks
      : sequenceTasks.filter(
          (task) => getTaskAssignment(task) === effectiveAssignmentFilter,
        );
  const openSequence = filteredSequence.filter((task) => !task.completed);
  // Everything past the two steps the card shows.
  const remainingAfterSteps = Math.max(openSequence.length - 2, 0);
  // The card looks forward only: what is being worked on and what follows it.
  const steps = [
    {
      key: "now",
      stage: "Now",
      task: openSequence[0],
      state: "todo" as const,
    },
    {
      key: "next",
      stage: "Next",
      task: openSequence[1],
      state: "locked" as const,
    },
  ].filter((step) => step.task);
  const totalCount = phaseTasks.length + historicalTasks.length;
  const completedCount = isDonePreview
    ? totalCount
    : historicalTasks.length +
      effectiveTasks.filter((task) => task.completed).length;
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleMarkComplete = (task: Task) => {
    if (completingTaskId !== null) return;
    setCompletingTaskId(task.id);
    onTaskToggle?.(task.id);

    const nextPosition = POSITION_AFTER_COMPLETE[state];
    handOffTimer.current = window.setTimeout(() => {
      handOffTimer.current = null;
      setCompletingTaskId(null);
      if (nextPosition) onStateChange?.(nextPosition);
    }, 340);
  };

  return (
    <ClickableWidget
      role={onStateChange ? "button" : undefined}
      tabIndex={onStateChange ? 0 : undefined}
      aria-label={
        onStateChange
          ? `Show tasks state: ${TASK_STATE_LABELS[nextState]}`
          : undefined
      }
      onClick={() => onStateChange?.(nextState)}
    >
      {state === "empty" ? (
        <>
          <WidgetHeader>
            <LG style={{ margin: 0 }}>Tasks</LG>
            {onViewAll && (
              <Button
                isBasic
                onClick={(event) => {
                  event.stopPropagation();
                  onViewAll(phase);
                }}
              >
                {isPanelOpen ? "Hide all" : "Show all"}
              </Button>
            )}
          </WidgetHeader>
          <Empty>
            <EmptyIcon>
              <ClipboardListIcon />
            </EmptyIcon>
            <EmptyTitle>No tasks yet</EmptyTitle>
            <EmptyText>There are no planned tasks for this status.</EmptyText>
          </Empty>
        </>
      ) : (
        <>
          <WidgetHeader>
            <WidgetTitleGroup>
              <LG style={{ margin: 0 }}>Tasks</LG>
              <TaskProgress>
                <ProgressBar>
                  <Progress value={percentage} size="medium" />
                </ProgressBar>
                <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                  {completedCount} of {totalCount} done
                </SM>
              </TaskProgress>
            </WidgetTitleGroup>
            {onViewAll && (
              <Button
                isBasic
                onClick={(event) => {
                  event.stopPropagation();
                  onViewAll(phase);
                }}
              >
                {isPanelOpen ? "Hide all" : "Show all"}
              </Button>
            )}
          </WidgetHeader>

          {assignmentCounts &&
            hasAssignedTasks(assignmentCounts) &&
            onAssignmentFilterChange && (
              <TaskAssignmentFilters>
                <TaskAssignmentToggleGroup
                  value={effectiveAssignmentFilter}
                  counts={assignmentCounts}
                  onChange={onAssignmentFilterChange}
                />
              </TaskAssignmentFilters>
            )}

          {isDonePreview || steps.length === 0 ? (
            <Empty>
              <EmptyIcon
                style={{
                  background: PALETTE.green[100],
                  color: PALETTE.green[700],
                }}
              >
                <CheckCircleIcon />
              </EmptyIcon>
              <EmptyTitle>All tasks done</EmptyTitle>
              <EmptyText>Every task for this status is complete.</EmptyText>
            </Empty>
          ) : (
            <StepperWrap $hasMore={remainingAfterSteps > 0}>
              {/* Garden swaps in its own check for any step before activeIndex,
                  which would override the completion controls, so no step is
                  marked active. The label names where the step sits in the
                  sequence and the task itself goes in the content. */}
              <Stepper activeIndex={-1}>
                {steps.map((step) => (
                  <Stepper.Step key={step.key} data-state={step.state}>
                    <Stepper.Label
                      icon={
                        <TaskStepControl
                          task={step.task}
                          state={
                            completingTaskId === step.task.id
                              ? "done"
                              : step.state
                          }
                          justCompleted={completingTaskId === step.task.id}
                          showAutomationMarker={
                            shouldShowAutomationMarkers &&
                            isAutomatedTask(step.task)
                          }
                          onToggle={() => handleMarkComplete(step.task)}
                        />
                      }
                    >
                      {step.stage}
                    </Stepper.Label>
                    <Stepper.Content>
                      {step.key === "now" ? (
                        <StepTileWrap
                          $completing={completingTaskId === step.task.id}
                        >
                          <StepTile key={step.task.id}>
                            <StepTitle
                              $done={completingTaskId === step.task.id}
                            >
                              {step.task.title}
                            </StepTitle>
                            {/* A task tracked in its own ticket keeps the
                                ticket, owner, and description together the way
                                the task list shows them, and closes out with
                                that ticket rather than offering an action the
                                card cannot honour. An automated task completes
                                itself, so it offers no action either. */}
                            {step.task.linkedTicket ? (
                              <>
                                <StepDescription>
                                  {step.task.description}
                                </StepDescription>
                                <TaskLinkedTicket>
                                  <TaskLinkIcon>
                                    <LinkIcon />
                                  </TaskLinkIcon>
                                  <TaskLinkMeta>
                                    <Tag
                                      size="small"
                                      hue={
                                        step.task.linkedTicket.status === "Open"
                                          ? undefined
                                          : step.task.linkedTicket.status ===
                                              "Pending"
                                            ? "blue"
                                            : "green"
                                      }
                                    >
                                      {step.task.linkedTicket.status}
                                    </Tag>
                                    <Anchor
                                      href="#"
                                      onClick={(event) =>
                                        event.stopPropagation()
                                      }
                                    >
                                      {step.task.linkedTicket.ticketNumber}
                                    </Anchor>
                                  </TaskLinkMeta>
                                  <Tag size="medium" isPill>
                                    <Tag.Avatar>
                                      <Avatar
                                        size="extraextrasmall"
                                        backgroundColor="grey"
                                      >
                                        <UserIcon aria-hidden="true" />
                                      </Avatar>
                                    </Tag.Avatar>
                                    <span>
                                      {step.task.linkedTicket.assignee.name}
                                    </span>
                                  </Tag>
                                </TaskLinkedTicket>
                                <StepTileNote>
                                  <InfoIcon aria-hidden="true" />
                                  <SM style={{ margin: 0 }}>
                                    {LINKED_TICKET_TASK_COMPLETION_TOOLTIP}
                                  </SM>
                                </StepTileNote>
                              </>
                            ) : (
                              <>
                                <StepDescription>
                                  {step.task.description}
                                </StepDescription>
                                {!(
                                  shouldShowAutomationMarkers &&
                                  isAutomatedTask(step.task)
                                ) && (
                                  <StepTileAction>
                                    <Button
                                      size="small"
                                      disabled={completingTaskId !== null}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleMarkComplete(step.task);
                                      }}
                                    >
                                      Mark as complete
                                    </Button>
                                  </StepTileAction>
                                )}
                              </>
                            )}
                          </StepTile>
                        </StepTileWrap>
                      ) : (
                        <StepTitle>{step.task.title}</StepTitle>
                      )}
                      {step.key === "next" && remainingAfterSteps > 0 && (
                        <StepperMore>
                          +{remainingAfterSteps} more{" "}
                          {remainingAfterSteps === 1 ? "task" : "tasks"}
                        </StepperMore>
                      )}
                    </Stepper.Content>
                  </Stepper.Step>
                ))}
              </Stepper>
            </StepperWrap>
          )}
        </>
      )}
    </ClickableWidget>
  );
}
