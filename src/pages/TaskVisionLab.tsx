import { useId, useState } from "react";
import styled from "styled-components";
import {
  Anchor,
  Avatar,
  Button,
  Combobox,
  ComboboxField,
  DEFAULT_THEME,
  IconButton,
  Item,
  LG,
  MD,
  Menu,
  Modal,
  OffsetPagination,
  Option,
  PALETTE,
  Separator,
  SM,
  Stepper,
  Tag,
  ThemeProvider,
  ToggleButton,
  Tooltip,
  Well,
  XXL,
} from "@zendesk-ui/react-components";

import CheckCircleFillIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
import CircleIcon from "@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";
import GripIcon from "@zendeskgarden/svg-icons/src/12/grip.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import OverflowVerticalIcon from "@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react";
import UserSoloIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";

import { getStageTagColors } from "../components/stageColors";
import CustomTasksPanel, {
  type Task,
} from "../components/ticket/CustomTasksPanel";
import { DraftTaskPlanWidget } from "../components/ticket/DraftTaskPlanWidget";
import { DRAFT_TASK_PHASES } from "../components/ticket/draftTaskPhases";
import TaskAiAgentBadge from "../components/ticket/TaskAiAgentBadge";
import {
  getTaskAssignment,
  getTaskLinkSummary,
  getTaskLinkType,
  type TaskAssignment,
  type TaskAssignmentCounts,
  type TaskAssignmentFilter,
  type TaskLinkType,
} from "../components/ticket/taskAssignment";
import {
  TasksWidget,
  type TasksWidgetState,
} from "../components/ticket/WorkflowWidgets";

const IMPLEMENTATION_TASK_IDS = [4, 5, 9, 8, 10, 11, 12, 13];
const IMPLEMENTATION_TASK_ASSIGNMENTS: TaskAssignment[] = [
  "ai",
  "people",
  "ai",
  "people",
  "single",
  "people",
  "ai",
  "single",
];
const IMPLEMENTATION_TASK_EXECUTION_MODES: NonNullable<
  Task["executionMode"]
>[] = [
  "sequential",
  "sequential",
  "sequential",
  "sequential",
  "sequential",
  "sequential",
  "parallel",
  "parallel",
];
const STAGES = [
  "Draft",
  "Pending approval",
  "Scheduled",
  "Implementation",
  "Review",
  "Closed",
] as const;

const DEFAULT_LINKED_TICKET: NonNullable<Task["linkedTicket"]> = {
  ticketNumber: "#702",
  status: "Pending",
  assignee: {
    name: "Sam Rodriguez",
    avatarUrl: "https://i.pravatar.cc/24?u=sam",
  },
};

const TASK_TICKET_OPTIONS: {
  value: string;
  label: string;
  linkedTicket: NonNullable<Task["linkedTicket"]>;
}[] = [
  {
    value: "#702",
    label: "#702 — Upgrade the standby VPN gateway",
    linkedTicket: DEFAULT_LINKED_TICKET,
  },
  {
    value: "#643",
    label: "#643 — Add VPN access",
    linkedTicket: {
      ticketNumber: "#643",
      status: "Open",
      assignee: {
        name: "Chloe Jones",
        avatarUrl: "https://i.pravatar.cc/24?u=chloe",
      },
    },
  },
];

const INITIAL_TASKS: Task[] = DRAFT_TASK_PHASES.Implementation.map(
  (task, index): Task => ({
    id: IMPLEMENTATION_TASK_IDS[index],
    ...task,
    completed: false,
    isAdHoc: false,
    stage: "Implementation",
    assignment: IMPLEMENTATION_TASK_ASSIGNMENTS[index],
    executionMode: IMPLEMENTATION_TASK_EXECUTION_MODES[index],
    sequenceOrder:
      IMPLEMENTATION_TASK_EXECUTION_MODES[index] === "sequential"
        ? index + 1
        : undefined,
    ...(task.title === "Upgrade the standby VPN gateway"
      ? {
          linkedTicket: DEFAULT_LINKED_TICKET,
        }
      : {}),
  }),
);

interface Person {
  name: string;
  avatarUrl: string;
}

const PEOPLE: Person[] = [
  { name: "Sam Rodriguez", avatarUrl: "https://i.pravatar.cc/24?u=sam" },
  { name: "Priya Patel", avatarUrl: "https://i.pravatar.cc/24?u=priya" },
  { name: "Alex Chen", avatarUrl: "https://i.pravatar.cc/24?u=alex" },
];
const TASK_LINK_PEOPLE: Person[] = [
  ...PEOPLE,
  { name: "Chloe Jones", avatarUrl: "https://i.pravatar.cc/24?u=chloe" },
];
const TASK_LINK_TYPE_OPTIONS: { value: TaskLinkType; label: string }[] = [
  { value: "ai", label: "AI agent" },
  { value: "people", label: "Teammate" },
  { value: "ticket", label: "Ticket" },
  { value: "single", label: "Unassigned" },
];
const TASK_LINK_FIELD_LABELS: Record<
  Exclude<TaskLinkType, "single">,
  string
> = {
  ai: "AI agent",
  people: "Search users",
  ticket: "Search tickets",
};

const Page = styled.main`
  min-height: 100vh;
  padding: 40px 32px 80px;
  background: ${PALETTE.grey[100]};
  box-sizing: border-box;
`;

const Frame = styled.div`
  display: flex;
  width: 100%;
  max-width: 1280px;
  height: calc(100vh - 96px);
  min-height: 600px;
  margin: 0 auto;
  overflow: hidden;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(10, 13, 14, 0.08);
`;

const MainArea = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
`;

const PageHeader = styled.header`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  min-height: 64px;
  padding: 12px 20px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  box-sizing: border-box;
`;

const DraftPlanArea = styled.div`
  flex-shrink: 0;
  padding: ${DEFAULT_THEME.space.md} ${DEFAULT_THEME.space.xl};
  background: ${PALETTE.white};
  box-sizing: border-box;
`;

const Title = styled(LG).attrs({ tag: "h2" })`
  margin: 0 0 4px;
  color: ${PALETTE.grey[900]};
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ChangeId = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const StageBand = styled.div`
  flex-shrink: 0;
  padding: 24px 32px 20px;
  background: linear-gradient(
    180deg,
    ${PALETTE.grey[100]} 0%,
    ${PALETTE.white} 100%
  );
  border-bottom: 1px solid ${PALETTE.grey[300]};

  [data-garden-id="accordions.step_icon"] {
    box-shadow: 0 0 16px 8px ${PALETTE.white};
  }
`;

const StageBandInner = styled.div`
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
`;

const Workspace = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 32px;
  background: ${PALETTE.grey[100]};
  box-sizing: border-box;
`;

const WidgetWrap = styled.div`
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
`;

const ExplorationHeader = styled.header`
  width: 100%;
  max-width: 1120px;
  margin: 0 auto ${DEFAULT_THEME.space.xl};
`;

const ExperienceControls = styled.div`
  display: flex;
  gap: ${DEFAULT_THEME.space.xs};
`;

const StageControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto 16px;
`;

const VisionTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0 0 ${DEFAULT_THEME.space.xs};
  color: ${PALETTE.grey[900]};
`;

const ControlLabel = styled(SM)`
  margin: 0 4px 0 0;
  color: ${PALETTE.grey[700]};
  font-weight: 600;
`;

const TaskLinkTypeSection = styled.div`
  margin-bottom: ${DEFAULT_THEME.space.sm};
`;

const TaskLinkTypeLabel = styled(SM)`
  display: block;
  margin: 0 0 ${DEFAULT_THEME.space.xxs};
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const TaskLinkTypeGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${DEFAULT_THEME.space.xxs};
`;

const VariationStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
`;

const VariationLabel = styled(SM)`
  display: block;
  margin: 0 0 8px;
  color: ${PALETTE.grey[700]};
  font-weight: 700;
`;

type SequencePreviewVariant = "flat" | "active";
type SequencePreviewState = "done" | "active" | "planned";

const SequenceVariations = styled.section`
  margin-top: 32px;
`;

const SequenceVariationsHeading = styled(LG).attrs({ tag: "h2" })`
  margin: 0 0 4px;
  color: ${PALETTE.grey[900]};
`;

const SequenceVariationsIntro = styled(SM)`
  display: block;
  margin: 0 0 20px;
  color: ${PALETTE.grey[700]};
`;

const SequencePreviewContainer = styled(Well)`
  position: relative;
  padding: ${DEFAULT_THEME.space.xs};
  background: ${PALETTE.white};
`;

const SequencePreviewHeading = styled(MD).attrs({ tag: "h3" })`
  margin: 0 0 ${DEFAULT_THEME.space.xs};
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const SequencePreviewProgress = styled(SM).attrs({ tag: "span" })`
  color: ${PALETTE.grey[700]};
  font-weight: 400;
`;

const SequencePreviewList = styled.ul`
  margin: 0 -${DEFAULT_THEME.space.xs};
  padding: 0;
  list-style: none;
`;

const SequencePreviewActions = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  z-index: 2;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.1s ease;
`;

const TaskOptionsMenu = styled(Menu)`
  min-width: 200px !important;
`;

const SequencePreviewDragHandle = styled.div<{
  $isDragging: boolean;
}>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  display: flex;
  width: ${(props) => props.theme.space.md};
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[700]};
  cursor: ${(props) => (props.$isDragging ? "grabbing" : "grab")};
  opacity: ${(props) => (props.$isDragging ? 1 : 0)};
  pointer-events: ${(props) => (props.$isDragging ? "auto" : "none")};
  transition: opacity 0.1s ease;
`;

const SequencePreviewRow = styled.li<{
  $isLast: boolean;
  $isCompact?: boolean;
  $isDragging?: boolean;
  $isReorderable?: boolean;
}>`
  position: relative;
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  gap: ${(props) => props.theme.space.xxs};
  box-sizing: border-box;
  padding: ${DEFAULT_THEME.space.xs} ${DEFAULT_THEME.space.md};
  background-color: transparent;
  opacity: ${(props) => (props.$isDragging ? 0.4 : 1)};
  transition:
    background-color 0.15s ease,
    opacity 0.15s ease;
  margin-bottom: ${(props) =>
    props.$isLast
      ? "0"
      : props.$isCompact
        ? props.theme.space.xxs
        : props.theme.space.xs};

  &:hover
    ${SequencePreviewActions},
    &:focus-within
    ${SequencePreviewActions},
    &:hover
    ${SequencePreviewDragHandle},
    &:focus-within
    ${SequencePreviewDragHandle} {
    opacity: 1;
    pointer-events: auto;
  }

  ${(props) =>
    props.$isReorderable &&
    `
    &:hover,
    &:focus-within {
      background-color: ${PALETTE.blue[100]};
    }
  `}
`;

const SequencePreviewMarker = styled.div<{
  $isLast: boolean;
}>`
  position: relative;
  display: flex;
  grid-column: 1;
  align-self: stretch;
  justify-content: center;
  margin-left: -${DEFAULT_THEME.space.xs};

  ${(props) =>
    !props.$isLast &&
    `
    &::after {
      content: "";
      position: absolute;
      z-index: 0;
      top: ${DEFAULT_THEME.space.lg};
      bottom: -${DEFAULT_THEME.space.base * 6}px;
      left: 50%;
      width: 0;
      border-left: 1px solid ${PALETTE.grey[300]};
      transform: translateX(-50%);
    }
  `}
`;

const SequencePreviewStatus = styled.span`
  position: relative;
  z-index: 1;
  display: flex;
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[700]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const SequencePreviewContent = styled.div`
  position: relative;
  grid-column: 2;
  min-width: 0;
  padding: 0;
`;

const SequencePreviewShowAll = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  padding-top: ${DEFAULT_THEME.space.xs};
`;

const SequencePreviewTaskTitle = styled(MD)<{ $completed?: boolean }>`
  display: block;
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  text-decoration: ${(props) => (props.$completed ? "line-through" : "none")};
`;

const SequencePreviewDescription = styled(SM)`
  display: block;
  margin: ${(props) => props.theme.space.base / 2}px 0 0;
  color: ${PALETTE.grey[700]};
`;

const SequencePreviewAiBadge = styled(TaskAiAgentBadge)`
  margin: ${(props) => props.theme.space.xs} 0 0;
`;

const SequencePreviewMetaContainer = styled.div`
  display: flex;
  align-items: center;
  gap: ${(props) => props.theme.space.xs};
  margin-top: ${(props) => props.theme.space.xs};
  padding: ${(props) => props.theme.space.xs} ${(props) => props.theme.space.sm};
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: ${(props) => props.theme.borderRadii.sm};
`;

const SequencePreviewMetaIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${PALETTE.grey[700]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const SequencePreviewTicketDetails = styled.div`
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: ${(props) => props.theme.space.xs};
`;

const SEQUENCE_PREVIEW_VARIANTS: {
  key: SequencePreviewVariant;
  label: string;
}[] = [
  { key: "flat", label: "Variation 1 — Flat rows" },
  { key: "active", label: "Variation 2 — Active task focus" },
];

function SequencePreviewTaskMeta({ task }: { task: Task }) {
  if (task.linkedTicket) {
    return (
      <SequencePreviewMetaContainer>
        <SequencePreviewMetaIcon>
          <LinkIcon aria-hidden="true" />
        </SequencePreviewMetaIcon>
        <SequencePreviewTicketDetails>
          <Tag
            size="small"
            hue={
              task.linkedTicket.status === "Open"
                ? "red"
                : task.linkedTicket.status === "Pending"
                  ? "blue"
                  : "green"
            }
          >
            <span>{task.linkedTicket.status}</span>
          </Tag>
          <Anchor
            href="#"
            onClick={(event) => event.preventDefault()}
            style={{ fontSize: "12px" }}
          >
            {task.linkedTicket.ticketNumber}
          </Anchor>
          <Tag size="medium" isPill>
            <Tag.Avatar>
              <Avatar size="extraextrasmall">
                <img
                  alt={task.linkedTicket.assignee.name}
                  src={task.linkedTicket.assignee.avatarUrl}
                />
              </Avatar>
            </Tag.Avatar>
            <span>{task.linkedTicket.assignee.name}</span>
          </Tag>
        </SequencePreviewTicketDetails>
      </SequencePreviewMetaContainer>
    );
  }

  if (getTaskAssignment(task) === "ai") {
    return <SequencePreviewAiBadge />;
  }

  if (getTaskAssignment(task) === "people" && task.assignedPerson) {
    return (
      <SequencePreviewMetaContainer>
        <SequencePreviewMetaIcon>
          <UserSoloIcon aria-hidden="true" />
        </SequencePreviewMetaIcon>
        <Tag size="medium" isPill>
          <Tag.Avatar>
            <Avatar size="extraextrasmall">
              <img
                alt={task.assignedPerson.name}
                src={task.assignedPerson.avatarUrl}
              />
            </Avatar>
          </Tag.Avatar>
          <span>{task.assignedPerson.name}</span>
        </Tag>
      </SequencePreviewMetaContainer>
    );
  }

  return null;
}

function SequencePreview({
  tasks,
  variant,
  onEditLink,
  onReorderTask,
  onRemoveFromSequence,
}: {
  tasks: Task[];
  variant: SequencePreviewVariant;
  onEditLink: (taskId: number) => void;
  onReorderTask: (taskId: number, targetTaskId: number) => void;
  onRemoveFromSequence: (taskId: number) => void;
}) {
  const flowId = useId();
  const [isExpanded, setIsExpanded] = useState(variant === "flat");
  const [draggedTaskId, setDraggedTaskId] = useState<number | null>(null);
  const sequenceTasks = tasks
    .filter((task) => task.executionMode === "sequential")
    .slice(0, 3);
  const flowTasks = sequenceTasks.map((task, index) => ({
    task,
    flowIndex: index,
    state: (index === 0
      ? "done"
      : index === 1
        ? "active"
        : "planned") as SequencePreviewState,
  }));
  const completedSequenceTaskCount = flowTasks.filter(
    (item) => item.state === "done",
  ).length;
  const displayedTasks =
    variant === "active" && !isExpanded
      ? flowTasks.filter((item) => item.state === "active")
      : flowTasks;
  const showsHiddenTaskSummaries = variant === "active" && !isExpanded;
  const canReorder = variant === "flat" || isExpanded;

  return (
    <SequencePreviewContainer>
      <SequencePreviewHeading>
        {sequenceTasks.length} {sequenceTasks.length === 1 ? "task" : "tasks"}{" "}
        in sequence
        {variant === "active" && (
          <SequencePreviewProgress>
            {" "}
            · {completedSequenceTaskCount} of {sequenceTasks.length} done
          </SequencePreviewProgress>
        )}
      </SequencePreviewHeading>
      <SequencePreviewList
        id={variant === "active" ? flowId : undefined}
        role="list"
      >
        {displayedTasks.map(({ task, flowIndex, state }, index) => {
          const isLast = index === displayedTasks.length - 1;
          const usesManagedCompletion =
            task.linkedTicket || getTaskAssignment(task) === "ai";
          const taskLinkSummary = getTaskLinkSummary(task);

          return (
            <SequencePreviewRow
              key={task.id}
              $isLast={isLast}
              $isCompact={showsHiddenTaskSummaries}
              $isDragging={draggedTaskId === task.id}
              $isReorderable={canReorder}
              onDragOver={(event) => {
                if (
                  canReorder &&
                  draggedTaskId !== null &&
                  draggedTaskId !== task.id
                ) {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                const transferredTaskId = Number(
                  event.dataTransfer.getData("text/plain"),
                );
                const sourceTaskId =
                  transferredTaskId || draggedTaskId || undefined;

                if (sourceTaskId && sourceTaskId !== task.id) {
                  onReorderTask(sourceTaskId, task.id);
                }

                setDraggedTaskId(null);
              }}
            >
              {canReorder && (
                <Tooltip content="Drag to reorder. Use the arrow keys to move this task.">
                  <SequencePreviewDragHandle
                    role="button"
                    tabIndex={0}
                    draggable
                    $isDragging={draggedTaskId === task.id}
                    aria-label={`Reorder ${task.title}`}
                    onClick={(event) => event.stopPropagation()}
                    onDragStart={(event) => {
                      event.stopPropagation();
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", String(task.id));
                      const taskRow = event.currentTarget.closest("li");

                      if (taskRow) {
                        event.dataTransfer.setDragImage(taskRow, 20, 20);
                      }

                      setDraggedTaskId(task.id);
                    }}
                    onDragEnd={() => setDraggedTaskId(null)}
                    onKeyDown={(event) => {
                      const targetIndex =
                        event.key === "ArrowUp"
                          ? flowIndex - 1
                          : event.key === "ArrowDown"
                            ? flowIndex + 1
                            : -1;
                      const targetTask = flowTasks[targetIndex];

                      if (targetTask) {
                        event.preventDefault();
                        onReorderTask(task.id, targetTask.task.id);
                      }
                    }}
                  >
                    <GripIcon aria-hidden="true" />
                  </SequencePreviewDragHandle>
                </Tooltip>
              )}
              <SequencePreviewMarker $isLast={isLast}>
                <SequencePreviewStatus aria-hidden="true">
                  {variant === "active" && state === "done" ? (
                    <CheckCircleFillIcon />
                  ) : usesManagedCompletion ? (
                    <CircleStrokeIcon />
                  ) : (
                    <CircleIcon />
                  )}
                </SequencePreviewStatus>
              </SequencePreviewMarker>
              <SequencePreviewContent>
                <SequencePreviewActions>
                  <TaskOptionsMenu
                    button={(props) => (
                      <IconButton
                        {...props}
                        isPill
                        isBasic
                        size="small"
                        aria-label="Task options"
                      >
                        <OverflowVerticalIcon />
                      </IconButton>
                    )}
                    placement="bottom-end"
                  >
                    <Item value="edit-link" onClick={() => onEditLink(task.id)}>
                      {taskLinkSummary ? "Edit link" : "Link task"}
                      {taskLinkSummary && (
                        <Item.Meta>{taskLinkSummary}</Item.Meta>
                      )}
                    </Item>
                    <Separator />
                    {flowIndex > 0 && (
                      <Item
                        value="move-up"
                        onClick={() =>
                          onReorderTask(
                            task.id,
                            flowTasks[flowIndex - 1].task.id,
                          )
                        }
                      >
                        Move up
                      </Item>
                    )}
                    {flowIndex < flowTasks.length - 1 && (
                      <Item
                        value="move-down"
                        onClick={() =>
                          onReorderTask(
                            task.id,
                            flowTasks[flowIndex + 1].task.id,
                          )
                        }
                      >
                        Move down
                      </Item>
                    )}
                    {flowTasks.length > 1 && <Separator />}
                    <Item
                      value="remove-from-sequence"
                      onClick={() => onRemoveFromSequence(task.id)}
                    >
                      Remove from sequence
                    </Item>
                  </TaskOptionsMenu>
                </SequencePreviewActions>
                <SequencePreviewTaskTitle
                  $completed={variant === "active" && state === "done"}
                >
                  {task.title}
                </SequencePreviewTaskTitle>
                <SequencePreviewDescription>
                  {task.description}
                </SequencePreviewDescription>
                <SequencePreviewTaskMeta task={task} />
              </SequencePreviewContent>
            </SequencePreviewRow>
          );
        })}
      </SequencePreviewList>
      {showsHiddenTaskSummaries && (
        <SequencePreviewShowAll
          href="#"
          aria-controls={flowId}
          aria-expanded={isExpanded}
          onClick={(event) => {
            event.preventDefault();
            setIsExpanded(true);
          }}
        >
          Show all
        </SequencePreviewShowAll>
      )}
    </SequencePreviewContainer>
  );
}

function SequenceDesignVariations({
  tasks,
  onEditLink,
  onReorderTask,
  onRemoveFromSequence,
}: {
  tasks: Task[];
  onEditLink: (taskId: number) => void;
  onReorderTask: (taskId: number, targetTaskId: number) => void;
  onRemoveFromSequence: (taskId: number) => void;
}) {
  return (
    <SequenceVariations aria-labelledby="sequence-variations-heading">
      <SequenceVariationsHeading id="sequence-variations-heading">
        Sequential task variations
      </SequenceVariationsHeading>
      <SequenceVariationsIntro>
        Compare the full sequence with a focused view that shows the active task
        and expands to reveal the full flow.
      </SequenceVariationsIntro>
      <VariationStack>
        {SEQUENCE_PREVIEW_VARIANTS.map((variation) => (
          <div key={variation.key}>
            <VariationLabel>{variation.label}</VariationLabel>
            <SequencePreview
              tasks={tasks}
              variant={variation.key}
              onEditLink={onEditLink}
              onReorderTask={onReorderTask}
              onRemoveFromSequence={onRemoveFromSequence}
            />
          </div>
        ))}
      </VariationStack>
    </SequenceVariations>
  );
}

/* -------------------------------------------------------------------------
 * AI draft creation — Implementation tasks restyle
 * The playbook's post-approval actions (implementation, rollback, and wrap-up)
 * shown as one column of tasks in the task-component style. Variations differ
 * in how each task's group is surfaced: a tag per row, a filter dropdown, or
 * inline group headers.
 * ---------------------------------------------------------------------- */

type ImplCategory = "implementation" | "rollback" | "wrapup";

interface ImplTask {
  title: string;
  description?: string;
  category: ImplCategory;
}

const IMPL_CATEGORY_META: Record<
  ImplCategory,
  { label: string; stageKey: string }
> = {
  implementation: { label: "Implementation", stageKey: "Implementation" },
  rollback: { label: "Rollback", stageKey: "Rolled back" },
  wrapup: { label: "Review", stageKey: "Review" },
};

const IMPL_CATEGORY_ORDER: ImplCategory[] = [
  "implementation",
  "wrapup",
  "rollback",
];

const IMPL_TASKS: ImplTask[] = [
  {
    title: "Create identity record in Okta",
    description:
      "Provision the user's account in Okta as the source of identity.",
    category: "implementation",
  },
  {
    title: "Assign requested AD/Okta group membership",
    description:
      "Add the user to the Active Directory and Okta groups approved in the request.",
    category: "implementation",
  },
  {
    title: "Trigger downstream sync to Google Workspace and SaaS apps",
    description:
      "Push the new identity and group membership to Google Workspace and connected SaaS apps.",
    category: "implementation",
  },
  {
    title: "Notify requester with access summary",
    description: "Send the requester a summary of the access that was granted.",
    category: "implementation",
  },
  {
    title: "Remove user from assigned groups",
    description:
      "Take the user out of the AD and Okta groups added during provisioning.",
    category: "rollback",
  },
  {
    title: "Revoke SaaS entitlements via SCIM",
    description:
      "Use SCIM to withdraw the entitlements synced to downstream SaaS apps.",
    category: "rollback",
  },
  {
    title: "Log rollback reason in change record",
    description: "Record why the change was rolled back in the change record.",
    category: "rollback",
  },
  {
    title: "Mark change as Implemented in ITSM",
    description: "Update the change status to Implemented in the ITSM system.",
    category: "wrapup",
  },
  {
    title: "Send closure notification to requester and manager",
    description:
      "Notify the requester and their manager that the change is complete.",
    category: "wrapup",
  },
  {
    title: "Attach approval evidence and validation screenshots",
    description:
      "Add the approval evidence and validation screenshots to the change record.",
    category: "wrapup",
  },
];

const ImplVariationWrap = styled.div`
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
`;

const ImplSectionHeader = styled.div`
  margin-bottom: 16px;
`;

const ImplSectionTitle = styled(LG).attrs({ tag: "h2" })`
  margin: 0 0 4px;
  color: ${PALETTE.grey[900]};
`;

const ImplSectionDesc = styled(MD)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const ImplTaskRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;

  & + & {
    margin-top: 12px;
  }
`;

const ImplTaskMarker = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  height: 20px;
  color: ${PALETTE.grey[600]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const ImplTaskBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const ImplTaskText = styled(MD)`
  margin: 0;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
`;

const ImplTaskDescription = styled(SM)`
  margin: 2px 0 0;
  color: ${PALETTE.grey[700]};
  line-height: 18px;
`;

/* One container per group; wraps from 3 → 2 → 1 columns as width narrows. */
const ImplColumns = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 24px;

  @media (max-width: 992px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const ImplGroupWell = styled(Well)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 16px;
  color: ${PALETTE.grey[900]};
`;

const ImplColumnHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
`;

const ImplCount = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const ImplTaskList = styled.div`
  flex: 1;
`;

const ImplPaginationWrap = styled.div`
  display: flex;
  justify-content: center;
  margin-top: ${DEFAULT_THEME.space.md};
  padding-top: ${DEFAULT_THEME.space.md};
  border-top: 1px solid ${PALETTE.grey[200]};
`;

function ImplCategoryTag({ category }: { category: ImplCategory }) {
  const meta = IMPL_CATEGORY_META[category];

  return (
    <Tag size="medium" style={getStageTagColors(meta.stageKey)}>
      <span>{meta.label}</span>
    </Tag>
  );
}

function ImplTaskRowItem({ task }: { task: ImplTask }) {
  return (
    <ImplTaskRow>
      <ImplTaskMarker>
        <CircleStrokeIcon aria-hidden="true" />
      </ImplTaskMarker>
      <ImplTaskBody>
        <ImplTaskText>{task.title}</ImplTaskText>
        {task.description && (
          <ImplTaskDescription>{task.description}</ImplTaskDescription>
        )}
      </ImplTaskBody>
    </ImplTaskRow>
  );
}

const IMPL_TASKS_PER_PAGE = 6;

function ImplTaskGroupCard({
  category,
  tasks,
}: {
  category: ImplCategory;
  tasks: ImplTask[];
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(tasks.length / IMPL_TASKS_PER_PAGE);
  const visiblePage = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleTasks = tasks.slice(
    (visiblePage - 1) * IMPL_TASKS_PER_PAGE,
    visiblePage * IMPL_TASKS_PER_PAGE,
  );

  return (
    <ImplGroupWell>
      <ImplColumnHeader>
        <ImplCategoryTag category={category} />
        <ImplCount>
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </ImplCount>
      </ImplColumnHeader>
      <ImplTaskList>
        {visibleTasks.map((task) => (
          <ImplTaskRowItem key={task.title} task={task} />
        ))}
      </ImplTaskList>
      {totalPages > 1 && (
        <ImplPaginationWrap>
          <OffsetPagination
            totalPages={totalPages}
            currentPage={visiblePage}
            onChange={setCurrentPage}
          />
        </ImplPaginationWrap>
      )}
    </ImplGroupWell>
  );
}

function ImplementationTaskColumns() {
  return (
    <ImplVariationWrap>
      <ImplSectionHeader>
        <ImplSectionTitle>Planned tasks</ImplSectionTitle>
        <ImplSectionDesc>
          Tasks planned for each step of the change.
        </ImplSectionDesc>
      </ImplSectionHeader>
      <ImplColumns>
        {IMPL_CATEGORY_ORDER.map((category) => {
          const groupTasks = IMPL_TASKS.filter(
            (task) => task.category === category,
          );

          return (
            <ImplTaskGroupCard
              key={category}
              category={category}
              tasks={groupTasks}
            />
          );
        })}
      </ImplColumns>
    </ImplVariationWrap>
  );
}

type LabStage = "Draft" | "Implementation";
type LabExperience = "tasks" | "draft-creation";

export default function TaskVisionLab() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [taskState, setTaskState] = useState<TasksWidgetState>("todo");
  const [assignmentFilter, setAssignmentFilter] =
    useState<TaskAssignmentFilter>(null);
  const [experience, setExperience] = useState<LabExperience>("tasks");
  const [stage, setStage] = useState<LabStage>("Implementation");
  const [panelResetKey, setPanelResetKey] = useState(0);
  const [editingLinkTaskId, setEditingLinkTaskId] = useState<number | null>(
    null,
  );
  const [draftLinkType, setDraftLinkType] = useState<TaskLinkType>("single");
  const [draftLinkValue, setDraftLinkValue] = useState("");
  const [draftLinkInput, setDraftLinkInput] = useState("");
  const editingLinkTask =
    tasks.find((task) => task.id === editingLinkTaskId) ?? null;
  const taskLinkOptions =
    draftLinkType === "ai"
      ? [{ value: "AI agent", label: "AI agent", meta: undefined }]
      : draftLinkType === "people"
        ? TASK_LINK_PEOPLE.map((person) => ({
            value: person.name,
            label: person.name,
            meta: "User",
          }))
        : draftLinkType === "ticket"
          ? TASK_TICKET_OPTIONS.map((ticket) => ({
              value: ticket.value,
              label: ticket.label,
              meta: "Ticket",
            }))
          : [];
  const selectedTaskLinkOption = taskLinkOptions.find(
    (option) => option.value === draftLinkValue,
  );
  const assignmentCounts = tasks.reduce<TaskAssignmentCounts>(
    (counts, task) => {
      counts[getTaskAssignment(task)] += 1;
      return counts;
    },
    { ai: 0, people: 0, single: 0 },
  );

  const toggleTask = (taskId: number) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const changeTaskAssignment = (
    taskId: number,
    assignment: TaskLinkType,
    selectedValue?: string,
  ) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId) return task;

        if (assignment === "people") {
          const selectedPerson = TASK_LINK_PEOPLE.find(
            (person) => person.name === selectedValue,
          );

          return {
            ...task,
            assignment: "people",
            assignedPerson:
              selectedPerson ??
              task.assignedPerson ??
              task.linkedTicket?.assignee ??
              PEOPLE[0],
            linkedTicket: undefined,
          };
        }

        if (assignment === "ai") {
          return {
            ...task,
            assignment: "ai",
            assignedPerson: undefined,
            linkedTicket: undefined,
          };
        }

        if (assignment === "ticket") {
          const selectedTicket = TASK_TICKET_OPTIONS.find(
            (ticket) => ticket.value === selectedValue,
          );

          return {
            ...task,
            assignment: "people",
            assignedPerson: undefined,
            linkedTicket:
              selectedTicket?.linkedTicket ??
              task.linkedTicket ??
              DEFAULT_LINKED_TICKET,
          };
        }

        return {
          ...task,
          assignment: "single",
          assignedPerson: undefined,
          linkedTicket: undefined,
        };
      }),
    );
  };

  const openTaskLinkModal = (taskId: number) => {
    const task = tasks.find((candidate) => candidate.id === taskId);

    if (!task) return;

    const linkType = getTaskLinkType(task);
    const linkValue =
      linkType === "ai"
        ? "AI agent"
        : linkType === "people"
          ? (task.assignedPerson?.name ?? PEOPLE[0].name)
          : linkType === "ticket"
            ? (task.linkedTicket?.ticketNumber ??
              DEFAULT_LINKED_TICKET.ticketNumber)
            : "";

    setEditingLinkTaskId(taskId);
    setDraftLinkType(linkType);
    setDraftLinkValue(linkValue);
    setDraftLinkInput("");
  };

  const selectTaskLinkType = (linkType: TaskLinkType) => {
    setDraftLinkType(linkType);
    setDraftLinkInput("");

    if (linkType === "ai") {
      setDraftLinkValue("AI agent");
    } else if (linkType === "people") {
      setDraftLinkValue(
        editingLinkTask?.assignedPerson?.name ??
          editingLinkTask?.linkedTicket?.assignee.name ??
          PEOPLE[0].name,
      );
    } else if (linkType === "ticket") {
      setDraftLinkValue(
        editingLinkTask?.linkedTicket?.ticketNumber ??
          DEFAULT_LINKED_TICKET.ticketNumber,
      );
    } else {
      setDraftLinkValue("");
    }
  };

  const closeTaskLinkModal = () => {
    setEditingLinkTaskId(null);
    setDraftLinkInput("");
  };

  const saveTaskLink = () => {
    if (editingLinkTaskId === null) return;

    changeTaskAssignment(
      editingLinkTaskId,
      draftLinkType,
      draftLinkValue || undefined,
    );
    closeTaskLinkModal();
  };

  const reorderSequenceTask = (taskId: number, targetTaskId: number) => {
    setTasks((currentTasks) => {
      const taskIndex = currentTasks.findIndex((task) => task.id === taskId);
      const targetIndex = currentTasks.findIndex(
        (task) => task.id === targetTaskId,
      );

      if (
        taskIndex < 0 ||
        targetIndex < 0 ||
        taskIndex === targetIndex ||
        currentTasks[taskIndex].executionMode !== "sequential" ||
        currentTasks[targetIndex].executionMode !== "sequential"
      ) {
        return currentTasks;
      }

      const reorderedTasks = [...currentTasks];
      const [movedTask] = reorderedTasks.splice(taskIndex, 1);
      reorderedTasks.splice(targetIndex, 0, movedTask);

      let sequenceOrder = 0;

      return reorderedTasks.map((task) => {
        if (task.executionMode !== "sequential") return task;

        sequenceOrder += 1;
        return { ...task, sequenceOrder };
      });
    });
  };

  const removeTaskFromSequence = (taskId: number) => {
    setTasks((currentTasks) => {
      let sequenceOrder = 0;

      return currentTasks.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            executionMode: "parallel",
            sequenceOrder: undefined,
          };
        }

        if (task.executionMode === "sequential") {
          sequenceOrder += 1;
          return { ...task, sequenceOrder };
        }

        return task;
      });
    });
  };

  const viewAllTasks = () => {
    setPanelResetKey((currentKey) => currentKey + 1);
  };

  const activeIndex = stage === "Draft" ? 0 : 3;

  return (
    <ThemeProvider>
      <Page aria-label="Task vision lab">
        <ExplorationHeader>
          <VisionTitle>Vision explorations</VisionTitle>
          <ExperienceControls role="group" aria-label="Experience">
            <ToggleButton
              size="small"
              isPressed={experience === "tasks"}
              onClick={() => setExperience("tasks")}
            >
              AI tasks
            </ToggleButton>
            <ToggleButton
              size="small"
              isPressed={experience === "draft-creation"}
              onClick={() => setExperience("draft-creation")}
            >
              AI draft creation
            </ToggleButton>
          </ExperienceControls>
        </ExplorationHeader>
        {experience === "tasks" && (
          <>
            <StageControls role="group" aria-label="Stage">
              <ControlLabel>Stage</ControlLabel>
              {(["Draft", "Implementation"] as LabStage[]).map((option) => (
                <ToggleButton
                  key={option}
                  size="small"
                  isPressed={stage === option}
                  onClick={() => setStage(option)}
                >
                  {option}
                </ToggleButton>
              ))}
            </StageControls>
            <Frame>
              <MainArea>
                <PageHeader>
                  <div>
                    <Title>VPN gateway firmware update</Title>
                    <Meta>
                      <ChangeId>CHG-1270</ChangeId>
                      <Tag size="medium" style={getStageTagColors(stage)}>
                        <span>{stage}</span>
                      </Tag>
                    </Meta>
                  </div>
                </PageHeader>
                <StageBand>
                  <StageBandInner>
                    <Stepper isHorizontal activeIndex={activeIndex}>
                      {STAGES.map((stageLabel) => (
                        <Stepper.Step key={stageLabel}>
                          <Stepper.Label>{stageLabel}</Stepper.Label>
                        </Stepper.Step>
                      ))}
                    </Stepper>
                  </StageBandInner>
                </StageBand>
                {stage === "Draft" && (
                  <DraftPlanArea>
                    <WidgetWrap>
                      <DraftTaskPlanWidget
                        onOpenTasks={() => viewAllTasks()}
                        onViewAll={viewAllTasks}
                      />
                    </WidgetWrap>
                  </DraftPlanArea>
                )}
                {stage === "Implementation" && (
                  <Workspace>
                    <WidgetWrap>
                      <>
                        <TasksWidget
                          tasks={tasks}
                          phase="Implementation"
                          state={taskState}
                          maxVisible={3}
                          onStateChange={setTaskState}
                          onViewAll={viewAllTasks}
                          onTaskToggle={toggleTask}
                          assignmentFilter={assignmentFilter}
                          assignmentCounts={assignmentCounts}
                          onAssignmentFilterChange={setAssignmentFilter}
                        />
                        <SequenceDesignVariations
                          tasks={tasks}
                          onEditLink={openTaskLinkModal}
                          onReorderTask={reorderSequenceTask}
                          onRemoveFromSequence={removeTaskFromSequence}
                        />
                      </>
                    </WidgetWrap>
                  </Workspace>
                )}
              </MainArea>
              <CustomTasksPanel
                key={panelResetKey}
                tasks={tasks}
                setTasks={setTasks}
                currentStage="Implementation"
                initialPreviewPhase="Implementation"
                assignmentFilter={assignmentFilter}
                assignmentCounts={assignmentCounts}
                onAssignmentFilterChange={setAssignmentFilter}
                onEditLink={openTaskLinkModal}
                groupByExecutionMode
              />
            </Frame>
          </>
        )}
        {experience === "draft-creation" && <ImplementationTaskColumns />}
        {editingLinkTask && (
          <Modal onClose={closeTaskLinkModal}>
            <Modal.Header tag="h2">
              {getTaskLinkSummary(editingLinkTask) ? "Edit link" : "Link task"}
            </Modal.Header>
            <Modal.Body>
              <TaskLinkTypeSection>
                <TaskLinkTypeLabel>Link to</TaskLinkTypeLabel>
                <TaskLinkTypeGroup role="group" aria-label="Link type">
                  {TASK_LINK_TYPE_OPTIONS.map((option) => (
                    <ToggleButton
                      key={option.value}
                      size="small"
                      isPressed={draftLinkType === option.value}
                      onClick={() => selectTaskLinkType(option.value)}
                    >
                      {option.label}
                    </ToggleButton>
                  ))}
                </TaskLinkTypeGroup>
              </TaskLinkTypeSection>
              {draftLinkType !== "single" && (
                <ComboboxField>
                  <ComboboxField.Label>
                    {TASK_LINK_FIELD_LABELS[draftLinkType]}
                  </ComboboxField.Label>
                  <Combobox
                    key={`${editingLinkTaskId}-${draftLinkType}`}
                    isAutocomplete={
                      draftLinkType === "people" || draftLinkType === "ticket"
                    }
                    isEditable={
                      draftLinkType === "people" || draftLinkType === "ticket"
                    }
                    inputValue={draftLinkInput}
                    placeholder={
                      draftLinkType === "people"
                        ? "Search by name"
                        : draftLinkType === "ticket"
                          ? "Search by ID or title"
                          : undefined
                    }
                    renderValue={() =>
                      selectedTaskLinkOption?.label ?? draftLinkValue
                    }
                    listboxAriaLabel={`${TASK_LINK_FIELD_LABELS[draftLinkType]} options`}
                    onChange={(changes) => {
                      if (changes.inputValue !== undefined) {
                        setDraftLinkInput(changes.inputValue);
                      }
                      if (
                        changes.selectionValue != null &&
                        typeof changes.selectionValue === "string"
                      ) {
                        setDraftLinkValue(changes.selectionValue);
                        if (changes.type === "option:click") {
                          setDraftLinkInput("");
                        }
                      }
                    }}
                  >
                    {taskLinkOptions.map((option) => (
                      <Option
                        key={option.value}
                        value={option.value}
                        label={option.label}
                        isSelected={draftLinkValue === option.value}
                        isHidden={
                          draftLinkInput.trim().length > 0 &&
                          !option.label
                            .toLowerCase()
                            .includes(draftLinkInput.trim().toLowerCase()) &&
                          !option.value
                            .toLowerCase()
                            .includes(draftLinkInput.trim().toLowerCase())
                        }
                      >
                        {option.label}
                        {option.meta && (
                          <Option.Meta>{option.meta}</Option.Meta>
                        )}
                      </Option>
                    ))}
                  </Combobox>
                </ComboboxField>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Modal.FooterItem>
                <Button isBasic onClick={closeTaskLinkModal}>
                  Cancel
                </Button>
              </Modal.FooterItem>
              <Modal.FooterItem>
                <Button
                  isPrimary
                  disabled={
                    draftLinkType !== "single" && draftLinkValue.length === 0
                  }
                  onClick={saveTaskLink}
                >
                  Save
                </Button>
              </Modal.FooterItem>
            </Modal.Footer>
            <Modal.Close aria-label="Close modal" />
          </Modal>
        )}
      </Page>
    </ThemeProvider>
  );
}
