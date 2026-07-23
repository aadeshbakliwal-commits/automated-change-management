export const AUTOMATED_TASK_TOOLTIP =
  "This task runs automatically as scheduled.";

export const COMPLETED_AUTOMATED_TASK_TOOLTIP =
  "This task completed automatically.";

export function isAutomatedTask(task: { isAutomated?: boolean }): boolean {
  return task.isAutomated === true;
}
