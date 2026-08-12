import { useState, useRef, useEffect, useId } from "react";
import styled from "styled-components";

import {
  Anchor,
  Avatar,
  Button,
  Combobox,
  ComboboxField,
  IconButton,
  Item,
  ItemGroup,
  LG,
  MD,
  Menu,
  Notification,
  Option,
  OptGroup,
  PALETTE,
  Progress,
  SM,
  Tag,
  ToggleButton,
  Tooltip,
} from "@zendesk-ui/react-components";

import CircleIcon from "@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";
import CheckCircleFillIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
import ChevronDownIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";
import OverflowVerticalIcon from "@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react";
import PlusIcon from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react";
import ClipboardListIcon from "@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import PinIcon from "../../icons/central-icon-system/pin-stroke.svg?react";
import {
  DRAFT_PREVIEW_PHASES,
  DRAFT_TASK_PHASE_CHECKLISTS,
  DRAFT_TASK_PHASES,
  TASK_PHASE_ORDER,
} from "./draftTaskPhases";
import TaskAssignmentToggleGroup from "./TaskAssignmentToggleGroup";
import {
  AI_TASK_COMPLETION_TOOLTIP,
  getTaskAssignment,
  hasAssignedTasks,
  LINKED_TICKET_TASK_COMPLETION_TOOLTIP,
  PLANNED_TASK_PREVIEW_TOOLTIP,
  SEQUENTIAL_TASK_LOCKED_TOOLTIP,
  type TaskAssignment,
  type TaskAssignmentCounts,
  type TaskAssignmentFilter,
} from "./taskAssignment";
import TaskAiAgentBadge from "./TaskAiAgentBadge";
import AutomatedTaskCompletionControl from "./AutomatedTaskCompletionControl";
import { isAutomatedTask } from "./taskAutomation";
import { useVisionMode } from "../VisionModeContext";
import WidgetTitle from "./WidgetTitle";
import WidgetSummaryRow from "./WidgetSummaryRow";
import WidgetIconButton from "./WidgetIconButton";
import PinControl from "./PinControl";

const TicketLinkIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.3069 2.61506C11.4544 2.79082 11.4634 3.04472 11.3286 3.23042C11.2035 3.40306 11.0958 3.72372 11.0993 4.10108C11.1027 4.47071 11.2122 4.83572 11.4434 5.11133C11.6747 5.38695 12.0152 5.55815 12.3786 5.62569C12.7496 5.69459 13.0841 5.64429 13.2758 5.551C13.4821 5.45055 13.7306 5.50348 13.8781 5.67924L15.1636 7.21133C15.3411 7.42287 15.3136 7.73824 15.102 7.91574L6.67553 14.9864C6.46399 15.1639 6.14861 15.1363 5.97111 14.9248L4.68554 13.3927C4.53806 13.2169 4.52908 12.963 4.66382 12.7773C4.78899 12.6047 4.89661 12.284 4.89318 11.9067C4.88978 11.537 4.7803 11.172 4.54903 10.8964C4.31776 10.6208 3.9773 10.4496 3.61388 10.3821C3.24285 10.3132 2.90838 10.3635 2.71662 10.4568C2.51035 10.5572 2.26186 10.5043 2.11439 10.3285L0.828812 8.79643C0.651311 8.58489 0.678903 8.26951 0.89044 8.09201L9.31693 1.02134C9.52847 0.843844 9.84384 0.871436 10.0213 1.08297L11.3069 2.61506ZM4.60264 6.28251L5.2492 7.05304C5.42627 7.26447 5.39869 7.58001 5.18757 7.75746C4.97615 7.93485 4.66071 7.90703 4.48315 7.69583L3.84036 6.92978C3.83921 6.92841 3.83848 6.92606 3.83735 6.92467L1.91625 8.53666L2.6601 9.42315C3.01323 9.3358 3.41283 9.32854 3.79686 9.39991C4.33554 9.50006 4.90361 9.76327 5.31507 10.2536C5.72654 10.744 5.88711 11.3491 5.89219 11.897C5.89579 12.2876 5.81925 12.6799 5.67191 13.0125L6.41576 13.899L8.33611 12.2876L7.69709 11.5261C7.51959 11.3145 7.54718 10.9991 7.75872 10.8216C7.97025 10.6444 8.28572 10.6718 8.46313 10.8833L9.10216 11.6448L14.0762 7.47109L13.3324 6.58461C12.9792 6.67196 12.5796 6.67921 12.1956 6.60785C11.6569 6.5077 11.0888 6.24448 10.6774 5.75412C10.2659 5.26376 10.1054 4.65861 10.1003 4.11072C10.0967 3.72014 10.1732 3.32786 10.3205 2.99527L9.57669 2.10878L4.60264 6.28251ZM7.49895 9.7342C7.67602 9.94563 7.64845 10.2612 7.43732 10.4386C7.22591 10.616 6.91047 10.5882 6.73291 10.377L5.44733 8.8449C5.26983 8.63336 5.29742 8.31798 5.50896 8.14048C5.7205 7.96328 6.03597 7.99068 6.21338 8.20211L7.49895 9.7342ZM10.8229 8.25049C11 8.46191 10.9724 8.77745 10.7613 8.9549C10.5499 9.1323 10.2344 9.10447 10.0569 8.89327L7.4857 5.82909C7.3082 5.61756 7.33579 5.30218 7.54733 5.12468C7.75886 4.94748 8.07433 4.97488 8.25175 5.18631L10.8229 8.25049Z"
      fill="currentColor"
    />
  </svg>
);

import TaskForm from "./TaskForm";
import { TASK_LIMITS, TIMING, MESSAGES } from "./taskConstants";
import { useSidePanelWidth } from "./sidePanelWidth";
import { TASKS_PANEL_ID } from "./panelIds";

// Two homes for the same list: the side panel, and the pinned widget in the
// Details tab, which lets the surrounding Well supply the frame.
const Container = styled.div<{ $inline?: boolean; $width: number }>`
  display: flex;
  flex-direction: column;
  overflow-x: visible;
  position: relative;

  ${(props) =>
    props.$inline
      ? ""
      : `
    width: ${props.$width}px;
    flex-shrink: 0;
    overflow-y: auto;
    background: white;
    border-left: 1px solid #d8dcde;
    padding: 20px;
  `}
`;

const StickyHeader = styled.div<{ $showDivider: boolean; $inline?: boolean }>`
  background-color: transparent;
  border-bottom: ${(props) =>
    props.$showDivider && !props.$inline ? "1px solid #d8dcde" : "none"};

  ${(props) =>
    props.$inline
      ? ""
      : `
    position: sticky;
    top: -20px;
    background-color: #fff;
    z-index: 10;
    margin-top: -20px;
    margin-left: -20px;
    margin-right: -20px;
    padding-top: 24px;
    padding-left: 20px;
    padding-right: 20px;
  `}
`;

const HeaderContent = styled.div<{ $inline?: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  /* One header-to-body gap, whether the list is a card or the side panel. */
  padding: 0 0 ${(p) => p.theme.space.md} 0;
`;

const HeaderTitle = styled(MD).attrs({ tag: "h1" })`
  margin: 0;
  font-weight: 600;
  font-size: 16px;
  color: ${PALETTE.grey[900]};
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 8px;
`;

// Title and progress sit together in the pinned card, the way the approvals
// card pairs them. The side panel has no room for it beside the title.
const HeaderTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
`;

const HeaderProgress = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const AssignmentFilters = styled.div`
  margin-bottom: 16px;
`;

// The name the playbook gives this step's set of tasks, sitting on the list's
// own left edge the way a task group's heading does.
const ChecklistHeader = styled.div`
  padding: 0 0 ${(p) => p.theme.space.sm} 0;
`;

const ChecklistTitle = styled(MD).attrs({ tag: "h2" })`
  margin: 0 0 2px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const ChecklistDescription = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

// Picks which step's tasks the list shows: the current one, or a step further
// along whose tasks the playbook has already planned. The wide widget lays the
// steps out as toggles, matching the audit log's filters; the side panel has
// room for a combobox only.
const PhaseToggles = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
`;

const PhaseToggleMeta = styled(SM).attrs({ forwardedAs: "span" })`
  margin: 0 0 0 6px;
  color: ${PALETTE.grey[600]};
  font-weight: 400;
  font-variant-numeric: tabular-nums;
`;

const PhasePicker = styled.div`
  max-width: 320px;
  margin-bottom: 16px;
`;

const PreviewRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 4px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

// Mirrors TaskCheckbox, the slot the real task rows give their completion
// control, so a planned task and a live one line their markers up the same way.
const PreviewMarker = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  height: 20px;
`;

const TaskGroups = styled.div``;

// The disclosure and Add task share the card's last row. Add task holds the
// trailing edge whether or not the disclosure is beside it, so the button
// doesn't move as the list grows past the preview limit.
const TaskFooter = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
`;

const AddTaskAction = styled.div`
  margin-left: auto;
`;

// Garden insets the button's icon 16px from its edge, so the chevron would sit
// 8px right of the 32px icon column the card's heading and task rows share.
// Pulling the button back by that 8px drops it onto the column's centre.
const InlineDisclosureButton = styled(Button)`
  margin-left: -8px;
`;

const INLINE_TASK_PREVIEW_LIMIT = 5;

const TaskGroup = styled.section<{ $contained: boolean }>`
  ${(props) =>
    props.$contained &&
    `
    padding: 12px 0 4px;
    border: 1px solid ${PALETTE.grey[300]};
    border-radius: 4px;
  `}

  & + & {
    margin-top: 16px;
  }
`;

const TaskGroupHeader = styled.div<{ $contained: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: ${(props) => (props.$contained ? "0 12px" : "0")};
`;

const TaskGroupHeaderText = styled.div`
  flex: 1;
  min-width: 0;
`;

const TaskGroupHeading = styled(MD).attrs({ tag: "h2" })`
  margin: 0 0 2px;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const TaskGroupHint = styled(SM)`
  margin: 0 0 8px;
  color: ${PALETTE.grey[600]};
`;

const TaskList = styled.ul<{ $contained?: boolean }>`
  margin: ${(props) => (props.$contained ? "0" : "0 -20px")};
  padding: 0;
  list-style: none;
`;

const TaskListItem = styled.li<{ $showConnector?: boolean }>`
  position: relative;
  margin: 0;
  padding: 0;

  ${(props) =>
    props.$showConnector &&
    `
    &::after {
      content: "";
      position: absolute;
      z-index: 0;
      top: 40px;
      bottom: -24px;
      left: 28px;
      width: 1px;
      background: ${PALETTE.grey[300]};
    }
  `}
`;

// The tall centred empty state is written for the side panel, where it fills
// the column. Pinned into a wide card it only needs to clear the heading, so
// the inline variant sheds the extra height.
const TasksEmpty = styled.div<{ $inline?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: ${(p) => (p.$inline ? p.theme.space.lg : p.theme.space.xxl)}
    ${(p) => p.theme.space.md};
  padding-bottom: ${(p) => (p.$inline ? 0 : p.theme.space.xxl)};
`;

const TasksEmptyIcon = styled.div`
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

const TasksEmptyTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const TasksEmptyText = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[600]};
  max-width: 320px;
`;

const TasksEmptyAction = styled.div`
  margin-top: 20px;
`;

const TaskItem = styled.div<{ $isHovered: boolean }>`
  position: relative;
  background-color: ${(props) =>
    props.$isHovered ? "rgba(31, 115, 183, 0.08)" : "transparent"};
  cursor: default;
  transition: background-color 0.15s ease;
  padding-bottom: 8px;
`;

// A row sits on the same two columns as the card heading: a 32px mark, then the
// text 8px after it. That way the completion control lines up under the section
// icon and the task title under the card's own title.
const TaskContent = styled.div<{ $hasDescription: boolean }>`
  display: flex;
  align-items: ${(props) => (props.$hasDescription ? "flex-start" : "center")};
  gap: 8px;
  padding: 8px 20px;
`;

const TaskCheckbox = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  height: 20px;
`;

const TaskTextContainer = styled.div<{ $lockedHeight?: number }>`
  flex: 1;
  min-width: 0;
  ${(props) =>
    props.$lockedHeight &&
    `
    max-height: ${props.$lockedHeight}px;
    overflow: hidden;
  `}
`;

const TaskTitle = styled(MD)<{
  $completed: boolean;
  $isHovered: boolean;
  $hasDescription: boolean;
  $lockedLines?: number;
}>`
  margin: 0;
  margin-bottom: ${(props) => (props.$hasDescription ? "2px" : "0")};
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
  text-decoration: ${(props) => (props.$completed ? "line-through" : "none")};

  ${(props) =>
    props.$lockedLines &&
    `
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: ${props.$lockedLines};
  `}

  ${(props) =>
    props.$isHovered &&
    !props.$hasDescription &&
    `
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: calc(100% - 40px);
  `}
`;

const TaskDescription = styled(SM)<{ $lockedLines?: number }>`
  color: ${PALETTE.grey[700]};
  margin: 0;

  ${(props) =>
    props.$lockedLines &&
    `
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: ${props.$lockedLines};
  `}
`;

const TaskActions = styled.div<{ $isAbsolute: boolean }>`
  flex-shrink: 0;
  margin-left: 8px;
  margin-right: -8px;

  ${(props) =>
    props.$isAbsolute &&
    `
    position: absolute;
    right: 12px;
    margin-left: 0;
    margin-right: 0;
  `}
`;

const TaskOptionsMenu = styled(Menu)`
  min-width: 200px !important;
`;

const LinkText = styled.span`
  text-decoration: underline;
  color: ${PALETTE.blue[600]};
  cursor: pointer;
`;

const NotificationContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  width: 400px;
`;

const UndoLink = styled(MD).attrs({ tag: "a" })`
  color: ${PALETTE.blue[600]};
  text-decoration: underline;
  cursor: pointer;
  display: block;
  margin-top: 8px;
`;

const LinkedTicketBadge = styled.div`
  display: flex;
  align-items: center;
  padding: 8px 12px;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e9ebed;
  border-radius: 4px;
  margin: 0 12px 0 48px;
`;

const PanelAiAgentBadge = styled(TaskAiAgentBadge)`
  margin: 0 12px 0 48px;
`;

const PanelPersonBadge = styled(Tag)`
  width: fit-content;
  margin: 0 12px 0 48px;
`;

export type Stage =
  | "Draft"
  | "Approvals"
  | "Scheduled"
  | "Implementation"
  | "Review"
  | "Post-Implementation"
  | "Rolled back"
  | "Closed";

export interface LinkedTicket {
  ticketNumber: string;
  status: "Open" | "Pending" | "Solved";
  assignee: {
    name: string;
  };
}

export type TaskExecutionMode = "sequential" | "parallel";

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  isAdHoc: boolean;
  stage?: Stage | null;
  assignment?: TaskAssignment;
  assignedPerson?: {
    name: string;
  };
  executionMode?: TaskExecutionMode;
  sequenceOrder?: number;
  linkedTicket?: LinkedTicket;
  isAutomated?: boolean;
  // Additional occurrence of a planned task used by long-list variants. It is
  // rendered alongside the planned set without being labelled as ad hoc.
  isAdditionalPlanned?: boolean;
}

const getTaskExecutionMode = (task: Task): TaskExecutionMode =>
  task.executionMode ?? "parallel";

interface LockedHeight {
  containerHeight: number;
  titleLines: number;
  descLines: number;
}

interface DeletedTask {
  task: Task;
  index: number;
}

interface NotificationData {
  title: string;
  message?: string;
  hasUndo?: boolean;
}

interface CustomTasksPanelProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  startAddingTask?: boolean;
  onAddTaskStarted?: () => void;
  // The change's current status, used to show tasks for the active phase.
  currentStage?: string;
  // Tasks from completed phases remain visible as read-only history.
  completedTaskPhases?: string[];
  readOnly?: boolean;
  assignmentFilter?: TaskAssignmentFilter;
  assignmentCounts?: TaskAssignmentCounts;
  onAssignmentFilterChange?: (filter: TaskAssignmentFilter) => void;
  onEditLink?: (taskId: number) => void;
  groupByExecutionMode?: boolean;
  showAutomationMarkers?: boolean;
  // Rendered inside the pinned Details widget rather than as a side panel.
  inline?: boolean;
  // Pins the list into the Details tab (side panel) or releases it back into the
  // side panel (pinned widget). Only one of the two is ever available.
  canPin?: boolean;
  onPin?: () => void;
  onUnpin?: () => void;
  // Collapses the card to its heading and progress, with an action that opens
  // the panel holding the list. Counting stays here so the row and the list
  // can't report different totals.
  summaryOnly?: boolean;
  // Opens the panel and closes it again, so the row's action stays put across
  // both states and keyboard focus survives the press.
  onShowAll?: () => void;
  isShowingAll?: boolean;
  // Narrows the steps offered ahead of the current one to this list. The
  // playbook decides them, so only the component lab passes it, to show a plan
  // with fewer steps in it.
  previewPhases?: string[];
}

export default function CustomTasksPanel({
  tasks,
  setTasks,
  startAddingTask,
  onAddTaskStarted,
  currentStage,
  completedTaskPhases = [],
  readOnly = false,
  assignmentFilter = null,
  assignmentCounts,
  onAssignmentFilterChange,
  onEditLink,
  groupByExecutionMode = false,
  showAutomationMarkers = false,
  inline = false,
  canPin = false,
  onPin,
  onUnpin,
  summaryOnly = false,
  onShowAll,
  isShowingAll = false,
  previewPhases,
}: CustomTasksPanelProps) {
  const isVisionMode = useVisionMode();
  const sidePanelWidth = useSidePanelWidth();
  const shouldShowAutomationMarkers =
    showAutomationMarkers || isVisionMode;
  const currentPhaseLabel =
    currentStage === "Approvals"
      ? "Pending approval"
      : (currentStage ?? "Draft");
  const activeStageKey = currentStage ?? "Draft";
  const [previewPhase, setPreviewPhase] = useState(currentPhaseLabel);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [taskName, setTaskName] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskNameError, setTaskNameError] = useState(false);
  const [taskNameFocused, setTaskNameFocused] = useState(false);
  const [taskDescriptionFocused, setTaskDescriptionFocused] = useState(false);
  const [errorNotification, setErrorNotification] =
    useState<NotificationData | null>(null);
  const [successNotification, setSuccessNotification] =
    useState<NotificationData | null>(null);
  const [deletedTask, setDeletedTask] = useState<DeletedTask | null>(null);
  const [hoveredTask, setHoveredTask] = useState<number | null>(null);
  const [lockedHeights, setLockedHeights] = useState<
    Record<number, LockedHeight>
  >({});
  const [lastCreatedTaskId, setLastCreatedTaskId] = useState<number | null>(
    null,
  );
  const [showHeaderDivider, setShowHeaderDivider] = useState(false);
  const [showAllInlineTasks, setShowAllInlineTasks] = useState(false);
  const taskListId = useId();

  const contentRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const taskRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const textContainerRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const titleRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const descriptionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const setTaskRef = (id: number) => (el: HTMLDivElement | null) => {
    taskRefs.current[id] = el;
  };

  const setTextContainerRef = (id: number) => (el: HTMLDivElement | null) => {
    textContainerRefs.current[id] = el;
  };

  const setTitleRef = (id: number) => (el: HTMLDivElement | null) => {
    titleRefs.current[id] = el;
  };

  const setDescriptionRef = (id: number) => (el: HTMLDivElement | null) => {
    descriptionRefs.current[id] = el;
  };

  // Handle startAddingTask prop
  useEffect(() => {
    if (!readOnly && startAddingTask && !isAddingTask) {
      if (inline) setShowAllInlineTasks(true);
      setIsAddingTask(true);
      onAddTaskStarted?.();
    }
  }, [startAddingTask, isAddingTask, onAddTaskStarted, readOnly, inline]);

  useEffect(() => {
    setShowAllInlineTasks(false);
  }, [activeStageKey, assignmentFilter, previewPhase]);

  // Auto-clear deleted task
  useEffect(() => {
    if (deletedTask) {
      const timeout = setTimeout(() => {
        setDeletedTask(null);
      }, TIMING.DELETED_TASK_CLEANUP);
      return () => clearTimeout(timeout);
    }
  }, [deletedTask]);

  // Auto-dismiss notifications
  useEffect(() => {
    if (errorNotification) {
      const timer = setTimeout(() => setErrorNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorNotification]);

  useEffect(() => {
    if (successNotification) {
      const timer = setTimeout(() => setSuccessNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [successNotification]);

  // Focus name input when editing
  useEffect(() => {
    if (editingTaskId && nameInputRef.current) {
      const input = nameInputRef.current;
      input.focus();
      const length = input.value.length;
      input.setSelectionRange(length, length);
    }
  }, [editingTaskId]);

  // Scroll form into view when opening
  useEffect(() => {
    if ((isAddingTask || editingTaskId) && formRef.current) {
      setTimeout(() => {
        const element = formRef.current;
        const scrollContainer = contentRef.current;
        if (element && scrollContainer) {
          const rect = element.getBoundingClientRect();
          const containerRect = scrollContainer.getBoundingClientRect();
          const targetScrollTop =
            scrollContainer.scrollTop + rect.bottom - containerRect.bottom + 20;
          scrollContainer.scrollTo({
            top: targetScrollTop,
            behavior: "smooth",
          });
        }
      }, 100);
    }
  }, [isAddingTask, editingTaskId]);

  // Scroll to newly created task
  useEffect(() => {
    if (lastCreatedTaskId && taskRefs.current[lastCreatedTaskId]) {
      setTimeout(() => {
        const element = taskRefs.current[lastCreatedTaskId];
        const scrollContainer = contentRef.current;
        if (element && scrollContainer) {
          const rect = element.getBoundingClientRect();
          const containerRect = scrollContainer.getBoundingClientRect();
          const targetScrollTop =
            scrollContainer.scrollTop + rect.bottom - containerRect.bottom + 20;
          scrollContainer.scrollTo({
            top: targetScrollTop,
            behavior: "smooth",
          });
        }
        setLastCreatedTaskId(null);
      }, 100);
    }
  }, [lastCreatedTaskId, tasks]);

  // Detect scroll to show/hide header divider
  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      const scrollTop = target.scrollTop;
      setShowHeaderDivider(scrollTop > 0);
    };

    // The Container itself is the scrollable element
    const scrollContainer = contentRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll);
      return () => scrollContainer.removeEventListener("scroll", handleScroll);
    }
  }, []);

  const toggleTask = (taskId: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const handleCreateTask = () => {
    if (!taskName.trim()) {
      setTaskNameError(true);
      return;
    }

    if (editingTaskId) {
      // Update existing task
      setTasks(
        tasks.map((task) =>
          task.id === editingTaskId
            ? { ...task, title: taskName, description: taskDescription }
            : task,
        ),
      );
      setEditingTaskId(null);
      setSuccessNotification({ title: "Task updated" });
    } else {
      // Check task limit
      if (tasks.length >= TASK_LIMITS.MAX_TASKS) {
        setErrorNotification({
          title: MESSAGES.LIMIT_REACHED_TITLE,
          message: MESSAGES.LIMIT_REACHED_MESSAGE,
        });
        return;
      }

      // Create new task
      const newTask: Task = {
        id: (tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) : 0) + 1,
        title: taskName,
        description: taskDescription,
        completed: false,
        isAdHoc: true,
        stage: activeStageKey as Stage,
        assignment: "single",
        executionMode: groupByExecutionMode ? "parallel" : undefined,
      };
      setTasks([...tasks, newTask]);
      setLastCreatedTaskId(newTask.id);
      setSuccessNotification({ title: "Task added" });
    }

    setIsAddingTask(false);
    setTaskName("");
    setTaskDescription("");
    setTaskNameError(false);
    setTaskNameFocused(false);
    setTaskDescriptionFocused(false);
  };

  const handleCancelAddTask = () => {
    setIsAddingTask(false);
    setEditingTaskId(null);
    setTaskName("");
    setTaskDescription("");
    setTaskNameError(false);
    setTaskNameFocused(false);
    setTaskDescriptionFocused(false);
  };

  const openAddTaskForm = () => {
    if (tasks.length >= TASK_LIMITS.MAX_TASKS) {
      setErrorNotification({
        title: MESSAGES.LIMIT_REACHED_TITLE,
        message: MESSAGES.LIMIT_REACHED_MESSAGE,
      });
      return;
    }
    setEditingTaskId(null);
    setTaskName("");
    setTaskDescription("");
    setTaskNameError(false);
    setTaskNameFocused(false);
    setTaskDescriptionFocused(false);
    if (inline) setShowAllInlineTasks(true);
    setIsAddingTask(true);
  };

  const toggleInlineTaskDisclosure = () => {
    const shouldCollapse = showAllInlineTasks;
    setShowAllInlineTasks((isExpanded) => !isExpanded);

    if (shouldCollapse) {
      requestAnimationFrame(() => {
        contentRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const handleUndoDelete = () => {
    if (deletedTask) {
      const newTasks = [...tasks];
      newTasks.splice(deletedTask.index, 0, deletedTask.task);
      setTasks(newTasks);
      setDeletedTask(null);
      setSuccessNotification(null);
    }
  };

  const handleMouseEnter = (taskId: number) => {
    const task = tasks.find((t) => t.id === taskId);

    if (task && (task.description || task.isAdHoc)) {
      const container = textContainerRefs.current[taskId];
      const title = titleRefs.current[taskId];
      const description = descriptionRefs.current[taskId];

      if (container && title) {
        const containerHeight = container.offsetHeight;
        const titleLines = Math.ceil(title.offsetHeight / 20);
        const descLines = description
          ? Math.ceil(description.offsetHeight / 19.5)
          : 0;

        setLockedHeights((prev) => ({
          ...prev,
          [taskId]: {
            containerHeight,
            titleLines,
            descLines,
          },
        }));
      }
    }
    setHoveredTask(taskId);
  };

  const handleMouseLeave = (taskId: number) => {
    setLockedHeights((prev) => {
      const newHeights = { ...prev };
      delete newHeights[taskId];
      return newHeights;
    });
    setHoveredTask(null);
  };
  const renderDescription = (text: string) => {
    const parts = text.split("required documents");
    if (parts.length > 1) {
      return (
        <>
          {parts[0]}
          <LinkText>required documents</LinkText>
          {parts[1]}
        </>
      );
    }
    return text;
  };

  const currentPhaseIndex = TASK_PHASE_ORDER.findIndex(
    (phase) => phase === currentPhaseLabel,
  );
  const futurePreviewPhases =
    currentPhaseIndex >= 0
      ? TASK_PHASE_ORDER.slice(currentPhaseIndex + 1).filter(
          (phase) =>
            DRAFT_PREVIEW_PHASES.includes(
              phase as (typeof DRAFT_PREVIEW_PHASES)[number],
            ) &&
            (DRAFT_TASK_PHASES[phase]?.length ?? 0) > 0 &&
            (previewPhases == null || previewPhases.includes(phase)),
        )
      : [];
  // Whatever step the change is at, the playbook has already planned the work
  // for the ones after it, so those stay browsable from here. Outside Vision
  // that's Draft's job alone: the card stands in for the preview widget EAP
  // shows there, while a later stage is about the work in front of you.
  const showPhasePicker =
    (isVisionMode || (inline && activeStageKey === "Draft")) &&
    !readOnly &&
    futurePreviewPhases.length > 0;
  // Moving to the next step leaves the picker on a step that is no longer ahead
  // of the change, so fall back to the current one.
  const isPreviewing =
    showPhasePicker &&
    previewPhase !== currentPhaseLabel &&
    futurePreviewPhases.includes(
      previewPhase as (typeof TASK_PHASE_ORDER)[number],
    );
  const selectedPhase = isPreviewing ? previewPhase : currentPhaseLabel;
  const previewTasks = DRAFT_TASK_PHASES[previewPhase] ?? [];

  const currentPlannedTasks = DRAFT_TASK_PHASES[currentPhaseLabel] ?? [];
  const hasCurrentPlannedTasks = currentPlannedTasks.length > 0;
  const plannedTasks: Task[] = currentPlannedTasks.map(
    (plannedTask, index) => {
      const savedTask = tasks.find(
        (task) => task.title === plannedTask.title,
      );

      return {
        ...(savedTask ?? {
          id: 10000 + index,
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
  const activeCustomTasks = tasks.filter(
    (task) =>
      (task.isAdHoc || task.isAdditionalPlanned) &&
      (task.stage === activeStageKey ||
        task.stage === null ||
        task.stage === undefined),
  );
  const completedPhaseSet = new Set(completedTaskPhases);
  const historicalPlannedTasks: Task[] = completedTaskPhases.flatMap(
    (phase, phaseIndex) =>
      (DRAFT_TASK_PHASES[phase] ?? []).map((plannedTask, taskIndex) => {
        const savedTask = tasks.find(
          (task) => task.title === plannedTask.title,
        );

        return {
          ...(savedTask ?? {
            id: 40000 + phaseIndex * 100 + taskIndex,
            title: plannedTask.title,
            description: plannedTask.description,
            isAdHoc: false,
            stage: phase as Stage,
          }),
          isAutomated: plannedTask.isAutomated,
          completed: true,
        };
      }),
  );
  const historicalPlannedTitles = new Set(
    historicalPlannedTasks.map((task) => task.title),
  );
  const historicalCustomTasks: Task[] = tasks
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
  const historicalTaskTitles = new Set(
    historicalTasks.map((task) => task.title),
  );
  const currentTasks = [...plannedTasks, ...activeCustomTasks];
  // Progress covers the work this stage asks for, so tasks carried over from
  // earlier phases don't pad the total with rows that were never in question.
  const doneCount = currentTasks.filter((task) => task.completed).length;
  const totalCount = currentTasks.length;
  const donePercent =
    totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
  const allVisibleTasks: Task[] = [
    ...currentTasks.filter((task) => task.completed),
    ...historicalTasks,
    ...currentTasks.filter((task) => !task.completed),
  ];
  const effectiveAssignmentFilter =
    assignmentFilter !== null &&
    assignmentCounts &&
    assignmentCounts[assignmentFilter] === 0
      ? null
      : assignmentFilter;
  const visibleTasks =
    effectiveAssignmentFilter === null
      ? allVisibleTasks
      : allVisibleTasks.filter(
          (task) => getTaskAssignment(task) === effectiveAssignmentFilter,
        );
  const taskGroups: {
    key: string;
    label: string | null;
    hint: string | null;
    ordered: boolean;
    tasks: Task[];
  }[] = groupByExecutionMode
    ? [
        {
          key: "sequential",
          label: "Sequential",
          hint: "Finish each task before starting the next.",
          ordered: true,
          tasks: visibleTasks.filter(
            (task) => getTaskExecutionMode(task) === "sequential",
          ),
        },
        {
          key: "parallel",
          label: "Anytime",
          hint: "No dependencies, so these can run in parallel.",
          ordered: false,
          tasks: visibleTasks.filter(
            (task) => getTaskExecutionMode(task) === "parallel",
          ),
        },
      ].filter((group) => group.tasks.length > 0)
    : [
        {
          key: "all",
          label: null,
          hint: null,
          ordered: false,
          tasks: visibleTasks,
        },
      ];
  const canDiscloseInlineTasks =
    inline && !isPreviewing && visibleTasks.length > INLINE_TASK_PREVIEW_LIMIT;
  const displayedTaskGroups =
    !canDiscloseInlineTasks || showAllInlineTasks
      ? taskGroups
      : (() => {
          let remaining = INLINE_TASK_PREVIEW_LIMIT;

          return taskGroups
            .map((group) => {
              const tasks = group.tasks.slice(0, remaining);
              remaining -= tasks.length;
              return { ...group, tasks };
            })
            .filter((group) => group.tasks.length > 0);
        })();
  const hiddenInlineTaskCount = Math.max(
    visibleTasks.length - INLINE_TASK_PREVIEW_LIMIT,
    0,
  );
  const hiddenTaskNoun = hiddenInlineTaskCount === 1 ? "task" : "tasks";
  const showInlineDisclosure =
    canDiscloseInlineTasks && !isAddingTask && !editingTaskId;
  const showAddTaskAction = !readOnly && !isAddingTask && !editingTaskId;
  // The checklist belongs to the step being shown, so previewing a later one
  // names that step's list. Steps the playbook plans no work for keep the
  // empty state to themselves.
  const checklist = DRAFT_TASK_PHASE_CHECKLISTS[selectedPhase];
  const showChecklistHeader =
    !!checklist && !readOnly && (isPreviewing || visibleTasks.length > 0);
  if (summaryOnly) {
    return (
      <WidgetSummaryRow
        section="tasks"
        title="Tasks"
        summary={`${doneCount} of ${totalCount} done`}
        progress={{ value: doneCount, total: totalCount }}
        actionLabel="Show all"
        expandedActionLabel="Hide all"
        isActionExpanded={isShowingAll}
        actionControlsId={TASKS_PANEL_ID}
        onAction={onShowAll}
      />
    );
  }

  return (
    <Container
      ref={contentRef}
      id={inline ? undefined : TASKS_PANEL_ID}
      $inline={inline}
      $width={sidePanelWidth}
    >
      {/* Error Notification */}
      {errorNotification && (
        <NotificationContainer>
          <Notification type="error">
            <Notification.Title>{errorNotification.title}</Notification.Title>
            {errorNotification.message}
            <Notification.Close
              aria-label="Close"
              onClick={() => setErrorNotification(null)}
            />
          </Notification>
        </NotificationContainer>
      )}
      {/* Success Notification */}
      {successNotification && (
        <NotificationContainer>
          <Notification type="success">
            <Notification.Title>{successNotification.title}</Notification.Title>
            {successNotification.message}
            {successNotification.hasUndo && (
              <UndoLink
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleUndoDelete();
                }}
              >
                Undo
              </UndoLink>
            )}
            <Notification.Close
              aria-label="Close"
              onClick={() => {
                setSuccessNotification(null);
                setDeletedTask(null);
              }}
            />
          </Notification>
        </NotificationContainer>
      )}
      {/* Sticky Header */}
      <StickyHeader $showDivider={showHeaderDivider} $inline={inline}>
        <HeaderContent $inline={inline}>
          {inline ? (
            <HeaderTitleRow>
              <WidgetTitle section="tasks">Tasks</WidgetTitle>
              {/* Progress belongs to the current step, so it steps aside while
              a later one is being previewed. */}
              {totalCount > 0 && !isPreviewing && (
                <HeaderProgress>
                  <div style={{ width: "40px" }}>
                    <Progress
                      value={donePercent}
                      size="medium"
                      aria-label={`${doneCount} of ${totalCount} done`}
                    />
                  </div>
                  <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                    {doneCount} of {totalCount} done
                  </SM>
                </HeaderProgress>
              )}
            </HeaderTitleRow>
          ) : (
            <HeaderTitle>Tasks</HeaderTitle>
          )}
          <HeaderActions>
            {!readOnly &&
              !isPreviewing &&
              (hasCurrentPlannedTasks || visibleTasks.length > 0) && (
                <WidgetIconButton
                  aria-label="Add task"
                  onClick={(e) => {
                    e.stopPropagation();
                    openAddTaskForm();
                  }}
                >
                  <PlusIcon />
                </WidgetIconButton>
              )}
            {inline
              ? <PinControl section="tasks" onUnpin={onUnpin} />
              : canPin &&
                onPin && (
                  <Tooltip content="Pin to details">
                    <WidgetIconButton
                      aria-label="Pin tasks to details"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPin();
                      }}
                    >
                      <PinIcon />
                    </WidgetIconButton>
                  </Tooltip>
                )}
          </HeaderActions>
        </HeaderContent>
      </StickyHeader>

      {showPhasePicker && !readOnly && inline && (
        <PhaseToggles>
          {[currentPhaseLabel, ...futurePreviewPhases].map((phase) => {
            const isCurrent = phase === currentPhaseLabel;
            const count = DRAFT_TASK_PHASES[phase]?.length ?? 0;
            const taskCount = `${count} ${count === 1 ? "task" : "tasks"}`;

            return (
              <ToggleButton
                key={phase}
                size="small"
                isPressed={selectedPhase === phase}
                aria-label={
                  isCurrent
                    ? `${phase}, current step`
                    : `${phase}, ${taskCount} planned`
                }
                onClick={() => setPreviewPhase(phase)}
              >
                {phase}
                <PhaseToggleMeta>
                  {`· ${isCurrent ? "Current step" : taskCount}`}
                </PhaseToggleMeta>
              </ToggleButton>
            );
          })}
        </PhaseToggles>
      )}

      {showPhasePicker && !readOnly && !inline && (
        <PhasePicker>
          <ComboboxField>
            <ComboboxField.Label>View tasks for step</ComboboxField.Label>
            <Combobox
              isCompact
              isEditable={false}
              selectionValue={selectedPhase}
              inputValue={selectedPhase}
              onChange={(changes) => {
                if (typeof changes.selectionValue === "string") {
                  setPreviewPhase(changes.selectionValue);
                }
              }}
            >
              <OptGroup legend="Current step">
                <Option value={currentPhaseLabel} label={currentPhaseLabel}>
                  {currentPhaseLabel}
                  <Option.Meta>
                    {totalCount} {totalCount === 1 ? "task" : "tasks"}
                  </Option.Meta>
                </Option>
              </OptGroup>
              {futurePreviewPhases.length > 0 && (
                <OptGroup legend="Steps with planned tasks">
                  {futurePreviewPhases.map((phase) => {
                    const count = DRAFT_TASK_PHASES[phase]?.length ?? 0;
                    return (
                      <Option key={phase} value={phase} label={phase}>
                        {phase}
                        <Option.Meta>
                          {count} {count === 1 ? "task" : "tasks"}
                        </Option.Meta>
                      </Option>
                    );
                  })}
                </OptGroup>
              )}
            </Combobox>
          </ComboboxField>
        </PhasePicker>
      )}

      {!readOnly &&
        !isPreviewing &&
        assignmentCounts &&
        hasAssignedTasks(assignmentCounts) &&
        onAssignmentFilterChange && (
          <AssignmentFilters>
            <TaskAssignmentToggleGroup
              value={effectiveAssignmentFilter}
              counts={assignmentCounts}
              onChange={onAssignmentFilterChange}
              isCompact
            />
          </AssignmentFilters>
        )}

      {showChecklistHeader && (
        <ChecklistHeader>
          <ChecklistTitle>{checklist.title}</ChecklistTitle>
          <ChecklistDescription>{checklist.description}</ChecklistDescription>
        </ChecklistHeader>
      )}

      {readOnly ? (
        <TasksEmpty $inline={inline}>
          <TasksEmptyIcon>
            <ClipboardListIcon />
          </TasksEmptyIcon>
          <TasksEmptyTitle>No tasks</TasksEmptyTitle>
          <TasksEmptyText>
            You can’t add or manage tasks after a change is canceled.
          </TasksEmptyText>
        </TasksEmpty>
      ) : isPreviewing ? (
        <>
          <Notification
            type="info"
            style={{ marginBottom: "16px", boxShadow: "none" }}
          >
            <Notification.Title>Preview only</Notification.Title>
            These tasks are planned for the selected step.
          </Notification>
          <div>
            {previewTasks.map((task) => (
              <PreviewRow key={task.title}>
                <PreviewMarker>
                  {shouldShowAutomationMarkers && task.isAutomated ? (
                    <AutomatedTaskCompletionControl completed={false} />
                  ) : (
                    <Tooltip content={PLANNED_TASK_PREVIEW_TOOLTIP}>
                      <IconButton
                        isBasic
                        size="small"
                        onClick={(e) => e.preventDefault()}
                        aria-label={PLANNED_TASK_PREVIEW_TOOLTIP}
                        style={{ cursor: "default", opacity: 0.6 }}
                      >
                        <CircleStrokeIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </PreviewMarker>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <MD
                    style={{
                      color: PALETTE.grey[900],
                      margin: 0,
                      marginBottom: "2px",
                    }}
                  >
                    {task.title}
                  </MD>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    {task.description}
                  </SM>
                </div>
              </PreviewRow>
            ))}
          </div>
        </>
      ) : visibleTasks.length === 0 && !isAddingTask ? (
        <TasksEmpty $inline={inline}>
          <TasksEmptyIcon>
            <ClipboardListIcon />
          </TasksEmptyIcon>
          <TasksEmptyTitle>
            {currentStage === "Closed" ? "No tasks" : "No tasks yet"}
          </TasksEmptyTitle>
          <TasksEmptyText>
            {currentStage === "Closed"
              ? "You can’t add or manage tasks after a change is closed."
              : // Alongside the step strip the card is talking about steps, so
                // the empty state names the same thing the strip does.
                showPhasePicker
                ? "There are no planned tasks for this step."
                : "There are no planned tasks for this status."}
          </TasksEmptyText>
          {currentStage !== "Closed" && (
            <TasksEmptyAction>
              <Button onClick={openAddTaskForm}>Add task</Button>
            </TasksEmptyAction>
          )}
        </TasksEmpty>
      ) : (
        <>
          {/* Tasks List */}
          <div>
            <TaskGroups id={taskListId}>
              {displayedTaskGroups.map((group) => (
                <TaskGroup key={group.key} $contained={group.ordered}>
                  {group.label && (
                    <TaskGroupHeader $contained={group.ordered}>
                      <TaskGroupHeaderText>
                        <TaskGroupHeading>{group.label}</TaskGroupHeading>
                        {group.hint && (
                          <TaskGroupHint>{group.hint}</TaskGroupHint>
                        )}
                      </TaskGroupHeaderText>
                    </TaskGroupHeader>
                  )}
                  <TaskList role="list" $contained={group.ordered}>
                    {group.tasks.map((task, index) => {
                      const isHovered = hoveredTask === task.id;
                      const lockedData = lockedHeights[task.id];
                      const isEditing = editingTaskId === task.id;
                      const isHistorical = historicalTaskTitles.has(task.title);
                      // In an ordered group, a task stays locked until every
                      // earlier task in the sequence is complete.
                      const isSequenceLocked =
                        group.ordered &&
                        !task.completed &&
                        group.tasks
                          .slice(0, index)
                          .some((earlierTask) => !earlierTask.completed);

                      // If editing this task inline, show the edit form
                      if (isEditing && !isHistorical) {
                        const taskForm = (
                          <TaskForm
                            taskName={taskName}
                            taskDescription={taskDescription}
                            taskNameError={taskNameError}
                            taskNameFocused={taskNameFocused}
                            taskDescriptionFocused={taskDescriptionFocused}
                            nameInputRef={nameInputRef}
                            formRef={formRef}
                            onTaskNameChange={(e) => {
                              setTaskName(e.target.value);
                              if (taskNameError) setTaskNameError(false);
                            }}
                            onTaskDescriptionChange={(e) =>
                              setTaskDescription(e.target.value)
                            }
                            onTaskNameFocus={() => setTaskNameFocused(true)}
                            onTaskNameBlur={() => setTaskNameFocused(false)}
                            onTaskDescriptionFocus={() =>
                              setTaskDescriptionFocused(true)
                            }
                            onTaskDescriptionBlur={() =>
                              setTaskDescriptionFocused(false)
                            }
                            onCancel={handleCancelAddTask}
                            onSave={handleCreateTask}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") {
                                handleCancelAddTask();
                              }
                            }}
                          />
                        );

                        return (
                          <TaskListItem
                            key={task.id}
                            $showConnector={
                              group.ordered && index < group.tasks.length - 1
                            }
                          >
                            {taskForm}
                          </TaskListItem>
                        );
                      }

                      const taskRow = (
                        <TaskItem
                          ref={setTaskRef(task.id)}
                          $isHovered={isHovered}
                          onMouseEnter={() => handleMouseEnter(task.id)}
                          onMouseLeave={() => handleMouseLeave(task.id)}
                          onFocusCapture={() => handleMouseEnter(task.id)}
                          onBlurCapture={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget)) {
                              handleMouseLeave(task.id);
                            }
                          }}
                        >
                              <TaskContent
                                $hasDescription={
                                  !!task.description || task.isAdHoc
                                }
                              >
                                <TaskCheckbox>
                                  {shouldShowAutomationMarkers &&
                                  isAutomatedTask(task) ? (
                                    <AutomatedTaskCompletionControl
                                      completed={task.completed}
                                    />
                                  ) : isHistorical ? (
                                    <IconButton
                                      isBasic
                                      size="small"
                                      disabled
                                      aria-label={`${task.title} was completed in a previous step`}
                                    >
                                      <CheckCircleFillIcon />
                                    </IconButton>
                                  ) : isSequenceLocked ? (
                                    <Tooltip
                                      content={SEQUENTIAL_TASK_LOCKED_TOOLTIP}
                                    >
                                      <IconButton
                                        isBasic
                                        size="small"
                                        onClick={(e) => e.preventDefault()}
                                        aria-label={
                                          SEQUENTIAL_TASK_LOCKED_TOOLTIP
                                        }
                                        style={{
                                          cursor: "default",
                                          opacity: 0.6,
                                        }}
                                      >
                                        <CircleStrokeIcon />
                                      </IconButton>
                                    </Tooltip>
                                  ) : task.linkedTicket ? (
                                    <Tooltip
                                      content={
                                        LINKED_TICKET_TASK_COMPLETION_TOOLTIP
                                      }
                                    >
                                      <IconButton
                                        isBasic
                                        size="small"
                                        onClick={(e) => e.preventDefault()}
                                        aria-label={
                                          LINKED_TICKET_TASK_COMPLETION_TOOLTIP
                                        }
                                        style={{
                                          cursor: "default",
                                          opacity: 0.6,
                                        }}
                                      >
                                        {task.completed ? (
                                          <CheckCircleFillIcon />
                                        ) : (
                                          <CircleStrokeIcon />
                                        )}
                                      </IconButton>
                                    </Tooltip>
                                  ) : getTaskAssignment(task) === "ai" ? (
                                    <Tooltip
                                      content={AI_TASK_COMPLETION_TOOLTIP}
                                    >
                                      <IconButton
                                        isBasic
                                        size="small"
                                        onClick={(e) => e.preventDefault()}
                                        aria-label={AI_TASK_COMPLETION_TOOLTIP}
                                        style={{
                                          cursor: "default",
                                          opacity: 0.6,
                                        }}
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
                                      disabled={readOnly}
                                      onClick={() => {
                                        if (!readOnly) toggleTask(task.id);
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
                                </TaskCheckbox>
                                <TaskTextContainer
                                  ref={setTextContainerRef(task.id)}
                                  $lockedHeight={lockedData?.containerHeight}
                                >
                                  <TaskTitle
                                    ref={setTitleRef(task.id)}
                                    $completed={task.completed}
                                    $isHovered={isHovered}
                                    $hasDescription={!!task.description}
                                    $lockedLines={lockedData?.titleLines}
                                  >
                                    {task.title}
                                  </TaskTitle>
                                  {task.description && (
                                    <TaskDescription
                                      ref={setDescriptionRef(task.id)}
                                      $lockedLines={lockedData?.descLines}
                                    >
                                      {renderDescription(task.description)}
                                    </TaskDescription>
                                  )}
                                  {task.isAdHoc && (
                                    <div style={{ marginTop: "4px" }}>
                                      <Tag size="small">
                                        <span>Custom</span>
                                      </Tag>
                                    </div>
                                  )}
                                </TaskTextContainer>
                                {isHovered && !readOnly && !isHistorical && (
                                  <TaskActions
                                    $isAbsolute={
                                      !task.description &&
                                      !task.isAdHoc &&
                                      !task.linkedTicket
                                    }
                                  >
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
                                      <ItemGroup legend="Link ticket">
                                        <Item
                                          value="existing-ticket"
                                          onClick={() => onEditLink?.(task.id)}
                                        >
                                          Existing ticket
                                        </Item>
                                        <Item value="create-subticket">
                                          Create subticket
                                        </Item>
                                      </ItemGroup>
                                    </TaskOptionsMenu>
                                  </TaskActions>
                                )}
                              </TaskContent>
                              {task.linkedTicket && (
                                <LinkedTicketBadge>
                                  <div
                                    style={{
                                      width: "16px",
                                      height: "16px",
                                      color: PALETTE.grey[700],
                                      flexShrink: 0,
                                      display: "flex",
                                      alignItems: "center",
                                    }}
                                  >
                                    <TicketLinkIcon />
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "8px",
                                    }}
                                  >
                                    <Tag
                                      size="small"
                                      hue={
                                        task.linkedTicket.status === "Open"
                                          ? undefined
                                          : task.linkedTicket.status ===
                                              "Pending"
                                            ? "blue"
                                            : "green"
                                      }
                                    >
                                      <span>{task.linkedTicket.status}</span>
                                    </Tag>
                                    <Anchor
                                      href="#"
                                      style={{
                                        fontSize: "12px",
                                        fontWeight: 400,
                                        textDecoration: "underline",
                                      }}
                                    >
                                      {task.linkedTicket.ticketNumber}
                                    </Anchor>
                                  </div>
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
                                      {task.linkedTicket.assignee.name}
                                    </span>
                                  </Tag>
                                </LinkedTicketBadge>
                              )}
                              {getTaskAssignment(task) === "ai" && (
                                <PanelAiAgentBadge />
                              )}
                              {getTaskAssignment(task) === "people" &&
                                task.assignedPerson && (
                                  <PanelPersonBadge size="medium" isPill>
                                    <Tag.Avatar>
                                      <Avatar
                                        size="extraextrasmall"
                                        backgroundColor="grey"
                                      >
                                        <UserIcon aria-hidden="true" />
                                      </Avatar>
                                    </Tag.Avatar>
                                    <span>{task.assignedPerson.name}</span>
                                  </PanelPersonBadge>
                                )}
                        </TaskItem>
                      );

                      return (
                        <TaskListItem
                          key={task.id}
                          $showConnector={
                            group.ordered && index < group.tasks.length - 1
                          }
                        >
                          {taskRow}
                        </TaskListItem>
                      );
                    })}
                  </TaskList>
                </TaskGroup>
              ))}
            </TaskGroups>

            {/* Add Task Button or Inline Form */}
            {isAddingTask && !editingTaskId ? (
              <TaskForm
                taskName={taskName}
                taskDescription={taskDescription}
                taskNameError={taskNameError}
                taskNameFocused={taskNameFocused}
                taskDescriptionFocused={taskDescriptionFocused}
                nameInputRef={nameInputRef}
                formRef={formRef}
                onTaskNameChange={(e) => {
                  setTaskName(e.target.value);
                  if (taskNameError) setTaskNameError(false);
                }}
                onTaskDescriptionChange={(e) =>
                  setTaskDescription(e.target.value)
                }
                onTaskNameFocus={() => setTaskNameFocused(true)}
                onTaskNameBlur={() => setTaskNameFocused(false)}
                onTaskDescriptionFocus={() => setTaskDescriptionFocused(true)}
                onTaskDescriptionBlur={() => setTaskDescriptionFocused(false)}
                onCancel={handleCancelAddTask}
                onSave={handleCreateTask}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    handleCancelAddTask();
                  }
                }}
                containerStyle={{ margin: "12px 0 8px 0" }}
              />
            ) : (
              (showInlineDisclosure || showAddTaskAction) && (
                <TaskFooter>
                  {showInlineDisclosure && (
                    <InlineDisclosureButton
                      isBasic
                      aria-expanded={showAllInlineTasks}
                      aria-controls={taskListId}
                      onClick={toggleInlineTaskDisclosure}
                    >
                      <Button.StartIcon isRotated={showAllInlineTasks}>
                        <ChevronDownIcon />
                      </Button.StartIcon>
                      {showAllInlineTasks
                        ? `Hide ${hiddenInlineTaskCount} ${hiddenTaskNoun}`
                        : `Show ${hiddenInlineTaskCount} more ${hiddenTaskNoun}`}
                    </InlineDisclosureButton>
                  )}
                  {showAddTaskAction && (
                    <AddTaskAction>
                      <Button onClick={openAddTaskForm}>Add task</Button>
                    </AddTaskAction>
                  )}
                </TaskFooter>
              )
            )}
          </div>
        </>
      )}
    </Container>
  );
}
