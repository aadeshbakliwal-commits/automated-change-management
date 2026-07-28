import type { KeyboardEvent } from "react";
import styled from "styled-components";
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

import ScheduleWindowTimeline, {
  type ScheduleTimelineVariant,
} from "../ScheduleWindowTimeline";
import ApproverTag from "../ApproverTag";
import ApprovalSummary from "./ApprovalSummary";
import { MOCK_APPROVALS } from "./approvalsData";
import { DRAFT_TASK_PHASES } from "./draftTaskPhases";
import type { ApprovalDraft } from "./ApprovalRequestsList";
import type { Task } from "./CustomTasksPanel";
import TaskAssignmentToggleGroup from "./TaskAssignmentToggleGroup";
import {
  AI_TASK_COMPLETION_TOOLTIP,
  getTaskAssignment,
  hasAssignedTasks,
  LINKED_TICKET_TASK_COMPLETION_TOOLTIP,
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

const WidgetHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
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
  padding: 8px 8px 8px 12px;
  gap: 12px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 4px;
  margin-top: 8px;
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
  gap: 8px;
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

export type ApprovalRequestWidgetLayout = "stepped" | "single";

export function ApprovalRequestWidget({
  approvalDraft,
  layout,
  onLayoutChange,
  onEdit,
  hideHeader = false,
  agentsCanEdit,
}: {
  approvalDraft: ApprovalDraft;
  layout: ApprovalRequestWidgetLayout;
  onLayoutChange?: (layout: ApprovalRequestWidgetLayout) => void;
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
    : "Editing approvals during change request creation is disabled";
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
    >
      {!hideHeader && (
        <SummaryHeader>
          <LG style={{ margin: 0 }}>Approval request</LG>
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
                : "Approvers cannot be edited while creating a change request."}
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
  onViewAll,
  isPanelOpen = false,
  onSelectApproval,
  subject,
  description,
  stepApproverNames,
}: {
  layout: ApprovalRequestsWidgetLayout;
  onLayoutChange?: (layout: ApprovalRequestsWidgetLayout) => void;
  onViewAll?: () => void;
  // Drives the header action label: the approvals side panel is already showing.
  isPanelOpen?: boolean;
  onSelectApproval?: (approvalId: string) => void;
  subject?: string;
  description?: string;
  stepApproverNames?: string[][];
}) {
  return (
    <ClickableWidget
      role={onLayoutChange ? "button" : undefined}
      tabIndex={onLayoutChange ? 0 : undefined}
      aria-label={
        onLayoutChange
          ? layout === "stepped"
            ? "Show single approval layout"
            : "Show stepped approval layout"
          : undefined
      }
      onClick={() =>
        onLayoutChange?.(layout === "stepped" ? "single" : "stepped")
      }
    >
      <ApprovalSummary
        subject={subject}
        description={description}
        onViewAll={onViewAll}
        isPanelOpen={isPanelOpen}
        onSelectApproval={onSelectApproval}
        layout={layout}
        stepApproverNames={stepApproverNames}
      />
    </ClickableWidget>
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
}: {
  variant: ScheduleTimelineVariant;
  headline?: string;
  headlineValue?: string;
  now?: number;
  onVariantChange?: (variant: ScheduleTimelineVariant) => void;
  onOpenCalendar?: () => void;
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
        <LG style={{ margin: 0 }}>Schedule</LG>
        {onOpenCalendar && (
          <Button
            isBasic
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

export type TasksWidgetState = "todo" | "progress" | "done" | "empty";
export type TasksWidgetPhase = "Implementation" | "Review" | "Rolled back";

const TASK_STATES: TasksWidgetState[] = ["todo", "progress", "done", "empty"];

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
  const isDonePreview = state === "done";
  const effectiveTasks =
    state === "progress"
      ? phaseTasks.map((task, index) => ({
          ...task,
          completed: index < 3,
        }))
      : phaseTasks;
  const completedTasks = effectiveTasks.filter((task) => task.completed);
  const openTasks = effectiveTasks.filter((task) => !task.completed);
  const stateTasks =
    state === "todo" || state === "progress"
      ? [...completedTasks, ...openTasks]
      : openTasks;
  const effectiveAssignmentFilter =
    assignmentFilter !== null &&
    assignmentCounts &&
    assignmentCounts[assignmentFilter] === 0
      ? null
      : assignmentFilter;
  const displayTasks =
    effectiveAssignmentFilter === null
      ? stateTasks
      : stateTasks.filter(
          (task) => getTaskAssignment(task) === effectiveAssignmentFilter,
        );
  const totalCount = phaseTasks.length + historicalTasks.length;
  const completedCount = isDonePreview
    ? totalCount
    : historicalTasks.length +
      effectiveTasks.filter((task) => task.completed).length;
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <ClickableWidget
      role={onStateChange ? "button" : undefined}
      tabIndex={onStateChange ? 0 : undefined}
      aria-label={onStateChange ? `Show ${nextState} tasks state` : undefined}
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
                {isPanelOpen ? "Hide all" : "View all"}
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
                {isPanelOpen ? "Hide all" : "View all"}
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

          {isDonePreview || displayTasks.length === 0 ? (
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
            <>
              <MD
                isBold
                style={{ marginBottom: "8px", color: PALETTE.grey[900] }}
              >
                Up next
              </MD>
              {displayTasks.slice(0, maxVisible).map((task) => (
                <TaskRow key={task.id}>
                  {shouldShowAutomationMarkers && isAutomatedTask(task) ? (
                    <AutomatedTaskCompletionControl
                      completed={task.completed}
                    />
                  ) : task.linkedTicket ? (
                    <Tooltip content={LINKED_TICKET_TASK_COMPLETION_TOOLTIP}>
                      <IconButton
                        isBasic
                        size="small"
                        onClick={(event) => event.stopPropagation()}
                        aria-label={LINKED_TICKET_TASK_COMPLETION_TOOLTIP}
                        style={{ cursor: "default", opacity: 0.6 }}
                      >
                        {task.completed ? (
                          <CheckCircleFillIcon />
                        ) : (
                          <CircleStrokeIcon />
                        )}
                      </IconButton>
                    </Tooltip>
                  ) : getTaskAssignment(task) === "ai" ? (
                    <Tooltip content={AI_TASK_COMPLETION_TOOLTIP}>
                      <IconButton
                        isBasic
                        size="small"
                        onClick={(event) => event.stopPropagation()}
                        aria-label={AI_TASK_COMPLETION_TOOLTIP}
                        style={{ cursor: "default", opacity: 0.6 }}
                      >
                        {task.completed ? (
                          <CheckCircleFillIcon />
                        ) : (
                          <CircleStrokeIcon />
                        )}
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <IconButton
                      isBasic
                      size="small"
                      onClick={(event) => {
                        event.stopPropagation();
                        onTaskToggle?.(task.id);
                      }}
                      aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
                    >
                      {task.completed ? (
                        <CheckCircleFillIcon />
                      ) : (
                        <CircleIcon />
                      )}
                    </IconButton>
                  )}
                  <TaskBody>
                    <MD
                      style={{
                        color: PALETTE.grey[900],
                        margin: 0,
                        marginBottom: "2px",
                        textDecoration: task.completed
                          ? "line-through"
                          : "none",
                      }}
                    >
                      {task.title}
                    </MD>
                    {task.linkedTicket ? (
                      <TaskLinkedTicket>
                        <TaskLinkIcon>
                          <LinkIcon />
                        </TaskLinkIcon>
                        <TaskLinkMeta>
                          <Tag
                            size="small"
                            hue={
                              task.linkedTicket.status === "Open"
                                ? undefined
                                : task.linkedTicket.status === "Pending"
                                  ? "blue"
                                  : "green"
                            }
                          >
                            {task.linkedTicket.status}
                          </Tag>
                          <Anchor
                            href="#"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {task.linkedTicket.ticketNumber}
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
                          <span>{task.linkedTicket.assignee.name}</span>
                        </Tag>
                        <TaskDescription>{task.description}</TaskDescription>
                      </TaskLinkedTicket>
                    ) : (
                      <TaskDescription>{task.description}</TaskDescription>
                    )}
                    {getTaskAssignment(task) === "ai" && <TaskAiAgentBadge />}
                    {getTaskAssignment(task) === "people" &&
                      task.assignedPerson && (
                        <TaskPersonBadge size="medium" isPill>
                          <Tag.Avatar>
                            <Avatar
                              size="extraextrasmall"
                              backgroundColor="grey"
                            >
                              <UserIcon aria-hidden="true" />
                            </Avatar>
                          </Tag.Avatar>
                          <span>{task.assignedPerson.name}</span>
                        </TaskPersonBadge>
                      )}
                  </TaskBody>
                </TaskRow>
              ))}
            </>
          )}
        </>
      )}
    </ClickableWidget>
  );
}
