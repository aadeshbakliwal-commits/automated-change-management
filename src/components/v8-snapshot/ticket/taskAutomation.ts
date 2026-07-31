export const AUTOMATED_TASK_TOOLTIP =
  "Runs automatically";

export const COMPLETED_AUTOMATED_TASK_TOOLTIP =
  "Completed automatically";

export function isAutomatedTask(task: { isAutomated?: boolean }): boolean {
  return task.isAutomated === true;
}
