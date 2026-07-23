export type TaskAssignment = "ai" | "people" | "single";
export type TaskAssignmentFilter = TaskAssignment | null;
export type TaskAssignmentCounts = Record<TaskAssignment, number>;
export type TaskLinkType = TaskAssignment | "ticket";

export const AI_TASK_COMPLETION_TOOLTIP =
  "The AI agent marks this task complete when the work is done.";
export const LINKED_TICKET_TASK_COMPLETION_TOOLTIP =
  "Task completes when the linked ticket is solved.";
export const PLANNED_TASK_PREVIEW_TOOLTIP =
  "You can complete this task when the change reaches its planned status.";
export const SEQUENTIAL_TASK_LOCKED_TOOLTIP =
  "Complete the previous task first.";

export function getTaskAssignment(task: {
  assignment?: TaskAssignment;
}): TaskAssignment {
  return task.assignment ?? "single";
}

export function hasAssignedTasks(counts: TaskAssignmentCounts): boolean {
  return counts.ai + counts.people > 0;
}

export function getTaskLinkType(task: {
  assignment?: TaskAssignment;
  linkedTicket?: unknown;
}): TaskLinkType {
  return task.linkedTicket ? "ticket" : getTaskAssignment(task);
}

export function getTaskLinkSummary(task: {
  assignment?: TaskAssignment;
  assignedPerson?: { name: string };
  linkedTicket?: { ticketNumber: string };
}): string | null {
  const linkType = getTaskLinkType(task);

  if (linkType === "ai") return "Linked to AI agent";
  if (linkType === "people") {
    return `Linked to ${task.assignedPerson?.name ?? "teammate"}`;
  }
  if (linkType === "ticket") {
    return `Linked to ticket ${task.linkedTicket?.ticketNumber}`;
  }

  return null;
}
