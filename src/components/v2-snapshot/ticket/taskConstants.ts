// Task limits and constraints
export const TASK_LIMITS = {
  MAX_TASKS: 20,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  WARNING_THRESHOLD: 10, // Show warning when this many characters remaining
}

// Layout dimensions
export const LAYOUT = {
  GRIP_WIDTH: 20,
  TASK_MIN_HEIGHT: 60,
  DROP_ZONE_HEIGHT: 60,
  DRAG_IMAGE_WIDTH: 280,
  SIDEBAR_WIDTH: 400,
  SIDEBAR_MIN_WIDTH: 320,
  SIDEBAR_MAX_WIDTH: 600,
}

// Timing and delays
export const TIMING = {
  AUTOSCROLL_DELAY: 300,
  HOVER_RESTORE_DELAY: 100,
  DELETED_TASK_CLEANUP: 10000, // 10 seconds
}

// Notification messages
export const MESSAGES = {
  TASK_DELETED: 'Task deleted',
  LIMIT_REACHED_TITLE: "Task couldn't be added",
  LIMIT_REACHED_MESSAGE: "You've reached the limit of 20 tasks for this list.",
  VALIDATION_NAME_REQUIRED: 'Enter a task name',
}

// Line height calculations
export const LINE_HEIGHTS = {
  TITLE: 20, // MD typography line height
  DESCRIPTION: 19.5, // SM typography with 1.5 line-height
}

// Form field rows
export const FORM_ROWS = {
  NAME_MIN: 1,
  NAME_MAX: 4,
  DESCRIPTION_MIN: 4,
  DESCRIPTION_MAX: 8,
}
