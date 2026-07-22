import { useState, useRef, useEffect } from "react";
import styled from "styled-components";

import {
  Anchor,
  Avatar,
  Button,
  Combobox,
  ComboboxField,
  IconButton,
  Item,
  MD,
  Menu,
  Notification,
  OptGroup,
  Option,
  PALETTE,
  Separator,
  SM,
  Tag,
  Tooltip,
} from "@zendesk-ui/react-components";

import CircleIcon from "@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";
import CheckCircleFillIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
import OverflowVerticalIcon from "@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react";
import PlusIcon from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react";
import ClipboardListIcon from "@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react";
import {
  DRAFT_PREVIEW_PHASES,
  DRAFT_TASK_PHASES,
  TASK_PHASE_ORDER,
} from "./draftTaskPhases";
import TaskAssignmentToggleGroup from "./TaskAssignmentToggleGroup";
import {
  AI_TASK_COMPLETION_TOOLTIP,
  getTaskAssignment,
  getTaskLinkSummary,
  hasAssignedTasks,
  LINKED_TICKET_TASK_COMPLETION_TOOLTIP,
  PLANNED_TASK_PREVIEW_TOOLTIP,
  type TaskAssignment,
  type TaskAssignmentCounts,
  type TaskAssignmentFilter,
} from "./taskAssignment";
import TaskAiAgentBadge from "./TaskAiAgentBadge";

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

const Container = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: visible;
  background: white;
  border-left: 1px solid #d8dcde;
  padding: 20px;
  position: relative;
`;

const StickyHeader = styled.div<{ $showDivider: boolean }>`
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
  border-bottom: ${(props) =>
    props.$showDivider ? "1px solid #d8dcde" : "none"};
`;

const HeaderContent = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0 20px 0;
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

const AssignmentFilters = styled.div`
  margin-bottom: 16px;
`;

const TaskGroups = styled.div``;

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

const TasksEmpty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 56px 24px;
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

const TaskItem = styled.div<{ $isHovered: boolean; $isDragging: boolean }>`
  position: relative;
  background-color: ${(props) =>
    props.$isHovered ? "rgba(31, 115, 183, 0.08)" : "transparent"};
  opacity: ${(props) => (props.$isDragging ? 0.4 : 1)};
  cursor: default;
  transition: background-color 0.15s ease;
  padding-bottom: 8px;
`;

const TaskContent = styled.div<{ $hasDescription: boolean }>`
  display: flex;
  align-items: ${(props) => (props.$hasDescription ? "flex-start" : "center")};
  gap: 4px;
  padding: 8px 20px;
`;

const TaskCheckbox = styled.div`
  flex-shrink: 0;
  margin-left: -8px;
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

const GripHandle = styled.div<{ $isDragging: boolean }>`
  position: absolute;
  left: 0px;
  top: 0;
  bottom: 0;
  width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[700]};
  cursor: ${(props) => (props.$isDragging ? "grabbing" : "grab")};
  z-index: 1;
`;

const GripIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    focusable="false"
    viewBox="0 0 12 12"
  >
    <g fill="currentColor">
      <rect width="2" height="2" x="3" y="1" rx=".5" ry=".5" />
      <rect width="2" height="2" x="7" y="1" rx=".5" ry=".5" />
      <rect width="2" height="2" x="3" y="5" rx=".5" ry=".5" />
      <rect width="2" height="2" x="7" y="5" rx=".5" ry=".5" />
      <rect width="2" height="2" x="3" y="9" rx=".5" ry=".5" />
      <rect width="2" height="2" x="7" y="9" rx=".5" ry=".5" />
    </g>
  </svg>
);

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
    avatarUrl: string;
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
    avatarUrl: string;
  };
  executionMode?: TaskExecutionMode;
  sequenceOrder?: number;
  linkedTicket?: LinkedTicket;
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
  // The change's current status, used to show the current and upcoming phases.
  currentStage?: string;
  // Preselects the "View tasks for" dropdown (synced from the in-workspace card).
  initialPreviewPhase?: string;
  readOnly?: boolean;
  assignmentFilter?: TaskAssignmentFilter;
  assignmentCounts?: TaskAssignmentCounts;
  onAssignmentFilterChange?: (filter: TaskAssignmentFilter) => void;
  onEditLink?: (taskId: number) => void;
  groupByExecutionMode?: boolean;
}

export default function CustomTasksPanel({
  tasks,
  setTasks,
  startAddingTask,
  onAddTaskStarted,
  currentStage,
  initialPreviewPhase,
  readOnly = false,
  assignmentFilter = null,
  assignmentCounts,
  onAssignmentFilterChange,
  onEditLink,
  groupByExecutionMode = false,
}: CustomTasksPanelProps) {
  const currentPhaseLabel =
    currentStage === "Approvals"
      ? "Pending approval"
      : (currentStage ?? "Draft");
  const activeStageKey = currentStage ?? "Draft";

  const [previewPhase, setPreviewPhase] = useState(
    initialPreviewPhase ?? currentPhaseLabel,
  );

  // Keep the preview in sync when opened from the in-workspace card's "View all".
  useEffect(() => {
    setPreviewPhase(initialPreviewPhase ?? currentPhaseLabel);
  }, [initialPreviewPhase, currentPhaseLabel]);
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
  const [draggedTask, setDraggedTask] = useState<number | null>(null);
  const [dragOverTask, setDragOverTask] = useState<number | string | null>(
    null,
  );
  const [isDraggingActive, setIsDraggingActive] = useState(false);
  const [lastCreatedTaskId, setLastCreatedTaskId] = useState<number | null>(
    null,
  );
  const [showHeaderDivider, setShowHeaderDivider] = useState(false);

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
      setIsAddingTask(true);
      onAddTaskStarted?.();
    }
  }, [startAddingTask, isAddingTask, onAddTaskStarted, readOnly]);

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
    setIsAddingTask(true);
  };

  const handleEditTask = (task: Task) => {
    setIsAddingTask(false);
    setTaskNameError(false);
    setEditingTaskId(task.id);
    setTaskName(task.title);
    setTaskDescription(task.description);
    setIsAddingTask(true);
  };

  const handleDeleteTask = (taskId: number) => {
    const taskIndex = tasks.findIndex((task) => task.id === taskId);
    const taskToDelete = tasks[taskIndex];

    setDeletedTask({
      task: taskToDelete,
      index: taskIndex,
    });

    setTasks(tasks.filter((task) => task.id !== taskId));
    setSuccessNotification({
      title: MESSAGES.TASK_DELETED,
      hasUndo: true,
    });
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

  const handleMoveUp = (taskId: number) => {
    const index = tasks.findIndex((t) => t.id === taskId);
    const task = tasks[index];
    const previousIndex = groupByExecutionMode
      ? tasks
          .map((candidate, candidateIndex) => ({ candidate, candidateIndex }))
          .filter(
            ({ candidate, candidateIndex }) =>
              candidateIndex < index &&
              getTaskExecutionMode(candidate) === getTaskExecutionMode(task),
          )
          .at(-1)?.candidateIndex
      : index - 1;

    if (index > 0 && previousIndex !== undefined && previousIndex >= 0) {
      const newTasks = [...tasks];
      const temp = newTasks[index];
      newTasks[index] = newTasks[previousIndex];
      newTasks[previousIndex] = temp;
      setTasks(newTasks);
      setHoveredTask(null);
      setTimeout(() => setHoveredTask(taskId), TIMING.HOVER_RESTORE_DELAY);
    }
  };

  const handleMoveDown = (taskId: number) => {
    const index = tasks.findIndex((t) => t.id === taskId);
    const task = tasks[index];
    const nextIndex = groupByExecutionMode
      ? tasks.findIndex(
          (candidate, candidateIndex) =>
            candidateIndex > index &&
            getTaskExecutionMode(candidate) === getTaskExecutionMode(task),
        )
      : index + 1;

    if (index >= 0 && nextIndex > index) {
      const newTasks = [...tasks];
      const temp = newTasks[index];
      newTasks[index] = newTasks[nextIndex];
      newTasks[nextIndex] = temp;
      setTasks(newTasks);
      setHoveredTask(null);
      setTimeout(() => setHoveredTask(taskId), TIMING.HOVER_RESTORE_DELAY);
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

  const handleDragStart = (e: React.DragEvent, taskId: number) => {
    setTimeout(() => setDraggedTask(taskId), 0);
    e.dataTransfer.effectAllowed = "move";

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // Create custom drag image
    const dragImage = document.createElement("div");
    dragImage.style.cssText = `
      position: absolute;
      top: -9999px;
      width: 280px;
      background-color: #FFF;
      border: 1px solid #D8DCDE;
      border-radius: 4px;
      box-shadow: 0 20px 28px 0 rgba(10, 13, 14, 0.16);
      padding: 12px 8px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      display: flex;
      align-items: center;
      gap: 12px;
    `;

    const gripIcon = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg",
    );
    gripIcon.setAttribute("width", "12");
    gripIcon.setAttribute("height", "12");
    gripIcon.setAttribute("viewBox", "0 0 12 12");
    gripIcon.style.flexShrink = "0";
    gripIcon.style.color = "#68737D";
    gripIcon.innerHTML = `
      <g fill="currentColor">
        <rect width="2" height="2" x="3" y="1" rx=".5" ry=".5"/>
        <rect width="2" height="2" x="7" y="1" rx=".5" ry=".5"/>
        <rect width="2" height="2" x="3" y="5" rx=".5" ry=".5"/>
        <rect width="2" height="2" x="7" y="5" rx=".5" ry=".5"/>
        <rect width="2" height="2" x="3" y="9" rx=".5" ry=".5"/>
        <rect width="2" height="2" x="7" y="9" rx=".5" ry=".5"/>
      </g>
    `;

    const textContainer = document.createElement("div");
    textContainer.style.flex = "1";
    textContainer.style.minWidth = "0";

    const title = document.createElement("div");
    title.textContent = task.title;
    title.style.fontSize = "14px";
    title.style.fontWeight = "600";
    title.style.color = "#2F3941";
    title.style.lineHeight = "20px";
    title.style.overflow = "hidden";
    title.style.textOverflow = "ellipsis";
    title.style.whiteSpace = "nowrap";
    title.style.marginBottom = "4px";

    const description = document.createElement("div");
    description.textContent = task.description;
    description.style.fontSize = "13px";
    description.style.color = "#68737D";
    description.style.lineHeight = "1.5";
    description.style.overflow = "hidden";
    description.style.textOverflow = "ellipsis";
    description.style.whiteSpace = "nowrap";

    textContainer.appendChild(title);
    textContainer.appendChild(description);
    dragImage.appendChild(gripIcon);
    dragImage.appendChild(textContainer);

    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 20, 20);

    requestAnimationFrame(() => {
      setTimeout(() => {
        if (document.body.contains(dragImage)) {
          document.body.removeChild(dragImage);
        }
      }, 50);
    });
  };

  const handleDragOver = (e: React.DragEvent, taskId: number) => {
    e.preventDefault();
    const dragged = tasks.find((task) => task.id === draggedTask);
    const target = tasks.find((task) => task.id === taskId);
    const isSameExecutionGroup =
      !groupByExecutionMode ||
      !dragged ||
      !target ||
      getTaskExecutionMode(dragged) === getTaskExecutionMode(target);

    e.dataTransfer.dropEffect = isSameExecutionGroup ? "move" : "none";

    if (isSameExecutionGroup && draggedTask && draggedTask !== taskId) {
      setDragOverTask(taskId);
    } else {
      setDragOverTask(null);
    }
  };

  const handleDrop = (e: React.DragEvent, dropTaskId: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedTask || draggedTask === dropTaskId) {
      setDraggedTask(null);
      setDragOverTask(null);
      return;
    }

    const draggedIndex = tasks.findIndex((t) => t.id === draggedTask);
    const dropIndex = tasks.findIndex((t) => t.id === dropTaskId);
    const dragged = tasks[draggedIndex];
    const target = tasks[dropIndex];

    if (
      draggedIndex === -1 ||
      dropIndex === -1 ||
      (groupByExecutionMode &&
        getTaskExecutionMode(dragged) !== getTaskExecutionMode(target))
    ) {
      setDraggedTask(null);
      setDragOverTask(null);
      return;
    }

    const newTasks = [...tasks];
    const [removed] = newTasks.splice(draggedIndex, 1);
    newTasks.splice(dropIndex, 0, removed);

    setTasks(newTasks);
    setDraggedTask(null);
    setDragOverTask(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverTask(null);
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
      ? TASK_PHASE_ORDER.slice(currentPhaseIndex + 1).filter((phase) =>
          DRAFT_PREVIEW_PHASES.includes(
            phase as (typeof DRAFT_PREVIEW_PHASES)[number],
          ),
        )
      : [];
  const currentPlannedTasks = DRAFT_TASK_PHASES[currentPhaseLabel] ?? [];
  const hasCurrentPlannedTasks = currentPlannedTasks.length > 0;
  const plannedTaskTitles = new Set(
    currentPlannedTasks.map((plannedTask) => plannedTask.title),
  );
  const plannedTasks: Task[] = currentPlannedTasks.map(
    (plannedTask, index) =>
      tasks.find((task) => task.title === plannedTask.title) ?? {
        id: 10000 + index,
        title: plannedTask.title,
        description: plannedTask.description,
        completed: false,
        isAdHoc: false,
      },
  );
  const activeCustomTasks = tasks.filter(
    (task) =>
      task.isAdHoc &&
      !plannedTaskTitles.has(task.title) &&
      (task.stage === activeStageKey ||
        task.stage === null ||
        task.stage === undefined),
  );
  const allVisibleTasks: Task[] = [...plannedTasks, ...activeCustomTasks];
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
  const currentTaskCount = allVisibleTasks.length;
  const isPreviewing = previewPhase !== currentPhaseLabel;
  const previewTasks = DRAFT_TASK_PHASES[previewPhase] ?? [];

  return (
    <Container ref={contentRef}>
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
      <StickyHeader $showDivider={showHeaderDivider}>
        <HeaderContent>
          <HeaderTitle>Tasks</HeaderTitle>
          <HeaderActions>
            {!readOnly &&
              !isPreviewing &&
              (hasCurrentPlannedTasks || visibleTasks.length > 0) && (
                <IconButton
                  isPill={false}
                  isBasic
                  size="small"
                  aria-label="Add task"
                  onClick={(e) => {
                    e.stopPropagation();
                    openAddTaskForm();
                  }}
                >
                  <PlusIcon />
                </IconButton>
              )}
          </HeaderActions>
        </HeaderContent>
      </StickyHeader>

      {/* Browse tasks for the current phase and any upcoming task phases. */}
      {!readOnly && currentStage !== "Closed" && (
        <div style={{ marginBottom: "16px" }}>
          <ComboboxField>
            <ComboboxField.Label>View tasks for</ComboboxField.Label>
            <Combobox
              isCompact
              isEditable={false}
              selectionValue={previewPhase}
              inputValue={previewPhase}
              onChange={(changes) => {
                if (
                  changes.selectionValue != null &&
                  typeof changes.selectionValue === "string"
                ) {
                  setPreviewPhase(changes.selectionValue);
                }
              }}
            >
              <OptGroup legend="Current status">
                <Option value={currentPhaseLabel} label={currentPhaseLabel}>
                  {currentPhaseLabel}
                  <Option.Meta>{currentTaskCount} tasks</Option.Meta>
                </Option>
              </OptGroup>
              {futurePreviewPhases.length > 0 && (
                <OptGroup legend="Statuses with planned tasks">
                  {futurePreviewPhases.map((phase) => (
                    <Option key={phase} value={phase} label={phase}>
                      {phase}
                      <Option.Meta>
                        {DRAFT_TASK_PHASES[phase]?.length ?? 0} tasks
                      </Option.Meta>
                    </Option>
                  ))}
                </OptGroup>
              )}
            </Combobox>
          </ComboboxField>
        </div>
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

      {readOnly ? (
        <TasksEmpty>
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
            These tasks are planned for the selected status.
          </Notification>
          <div>
            {previewTasks.map((task, index) => (
              <div
                key={task.title}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "8px",
                  marginBottom: index < previewTasks.length - 1 ? "12px" : "0",
                }}
              >
                <Tooltip
                  content={PLANNED_TASK_PREVIEW_TOOLTIP}
                  size="medium"
                >
                  <div
                    style={{
                      width: "32px",
                      height: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      color: PALETTE.grey[500],
                    }}
                  >
                    <CircleStrokeIcon />
                  </div>
                </Tooltip>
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
              </div>
            ))}
          </div>
        </>
      ) : visibleTasks.length === 0 && !isAddingTask ? (
        <TasksEmpty>
          <TasksEmptyIcon>
            <ClipboardListIcon />
          </TasksEmptyIcon>
          <TasksEmptyTitle>
            {currentStage === "Closed" ? "No tasks" : "No tasks yet"}
          </TasksEmptyTitle>
          <TasksEmptyText>
            {currentStage === "Closed"
              ? "You can’t add or manage tasks after a change is closed."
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
            <TaskGroups>
              {taskGroups.map((group) => (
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
                      const isDragging = draggedTask === task.id;
                      const isDragOver = dragOverTask === task.id;
                      const isEditing = editingTaskId === task.id;
                      const taskLinkSummary = getTaskLinkSummary(task);

                      // If editing this task inline, show the edit form
                      if (isEditing) {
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
                        <>
                          {isDragOver &&
                            draggedTask &&
                            draggedTask !== task.id && (
                              <div style={{ height: "60px", margin: "0" }} />
                            )}
                          {!isDragging && (
                            <TaskItem
                              ref={setTaskRef(task.id)}
                              $isHovered={isHovered}
                              $isDragging={isDragging}
                              onMouseEnter={() => handleMouseEnter(task.id)}
                              onMouseLeave={() => handleMouseLeave(task.id)}
                              onFocusCapture={() => handleMouseEnter(task.id)}
                              onBlurCapture={(e) => {
                                if (
                                  !e.currentTarget.contains(e.relatedTarget)
                                ) {
                                  handleMouseLeave(task.id);
                                }
                              }}
                            >
                              {isHovered && !readOnly && (
                                <GripHandle
                                  draggable
                                  onDragStart={(e) => {
                                    setIsDraggingActive(true);
                                    handleDragStart(e, task.id);
                                  }}
                                  onDragEnd={() => {
                                    setIsDraggingActive(false);
                                    handleDragEnd();
                                  }}
                                  $isDragging={
                                    isDraggingActive && draggedTask === task.id
                                  }
                                >
                                  <GripIcon />
                                </GripHandle>
                              )}
                              <TaskContent
                                $hasDescription={
                                  !!task.description || task.isAdHoc
                                }
                              >
                                <TaskCheckbox>
                                  {task.linkedTicket ? (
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
                                {isHovered && !readOnly && (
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
                                      {task.isAdHoc && (
                                        <Item
                                          value="edit"
                                          onClick={() => handleEditTask(task)}
                                        >
                                          Edit
                                        </Item>
                                      )}
                                      {onEditLink ? (
                                        <Item
                                          value="edit-link"
                                          onClick={() => onEditLink(task.id)}
                                        >
                                          {taskLinkSummary
                                            ? "Edit link"
                                            : "Link task"}
                                          {taskLinkSummary && (
                                            <Item.Meta>
                                              {taskLinkSummary}
                                            </Item.Meta>
                                          )}
                                        </Item>
                                      ) : (
                                        <Item
                                          value="link-ticket"
                                          onClick={() =>
                                            console.log("Link ticket")
                                          }
                                        >
                                          Link ticket
                                        </Item>
                                      )}
                                      <Separator />
                                      {index > 0 && (
                                        <Item
                                          value="move-up"
                                          onClick={() => handleMoveUp(task.id)}
                                        >
                                          Move up
                                        </Item>
                                      )}
                                      {index < group.tasks.length - 1 && (
                                        <Item
                                          value="move-down"
                                          onClick={() =>
                                            handleMoveDown(task.id)
                                          }
                                        >
                                          Move down
                                        </Item>
                                      )}
                                      {task.isAdHoc && <Separator />}
                                      {task.isAdHoc && (
                                        <Item
                                          value="delete"
                                          type="danger"
                                          onClick={() =>
                                            handleDeleteTask(task.id)
                                          }
                                        >
                                          Delete
                                        </Item>
                                      )}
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
                                          ? "red"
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
                                      <Avatar size="extraextrasmall">
                                        <img
                                          alt={task.linkedTicket.assignee.name}
                                          src={
                                            task.linkedTicket.assignee.avatarUrl
                                          }
                                        />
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
                                      <Avatar size="extraextrasmall">
                                        <img
                                          alt={task.assignedPerson.name}
                                          src={task.assignedPerson.avatarUrl}
                                        />
                                      </Avatar>
                                    </Tag.Avatar>
                                    <span>{task.assignedPerson.name}</span>
                                  </PanelPersonBadge>
                                )}
                            </TaskItem>
                          )}
                        </>
                      );

                      return (
                        <TaskListItem
                          key={task.id}
                          $showConnector={
                            group.ordered && index < group.tasks.length - 1
                          }
                          onDragOver={(e) => handleDragOver(e, task.id)}
                          onDrop={(e) => handleDrop(e, task.id)}
                        >
                          {taskRow}
                        </TaskListItem>
                      );
                    })}
                  </TaskList>
                </TaskGroup>
              ))}

              {/* Drop zone at the end of the list */}
              {draggedTask && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    setDragOverTask("end");
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedTask) {
                      const draggedIndex = tasks.findIndex(
                        (t) => t.id === draggedTask,
                      );
                      const newTasks = [...tasks];
                      const [removed] = newTasks.splice(draggedIndex, 1);
                      newTasks.push(removed);
                      setTasks(newTasks);
                      setDraggedTask(null);
                      setDragOverTask(null);
                    }
                  }}
                  style={{
                    minHeight: dragOverTask === "end" ? "60px" : "20px",
                    margin: "0 -20px",
                  }}
                />
              )}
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
              !readOnly &&
              !editingTaskId && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: "12px",
                  }}
                >
                  <Button onClick={openAddTaskForm}>Add task</Button>
                </div>
              )
            )}
          </div>
        </>
      )}
    </Container>
  );
}
