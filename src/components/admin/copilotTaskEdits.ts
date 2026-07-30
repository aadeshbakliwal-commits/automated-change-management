/**
 * The changes the copilot is allowed to make to a phase's tasks. Same contract
 * as the request form edits: a proposal is checked against the phase it will
 * be applied to before it reaches the store.
 */
import { targetId, type CopilotTargetId } from "./copilotEdits";

export type CopilotTaskEdit =
  | { op: "rename_task"; phase: string; key: string; title: string }
  | { op: "describe_task"; phase: string; key: string; description: string }
  | { op: "remove_task"; phase: string; key: string }
  | { op: "add_task"; phase: string; title: string; description: string };

/** Phase columns and tasks register themselves under these prefixes. */
export function phaseFromTarget(
  target: CopilotTargetId | null | undefined,
): string | null {
  const match = targetId(target)?.match(/^phase-(.+)$/);

  return match ? match[1] : null;
}

export function taskFromTarget(
  target: CopilotTargetId | null | undefined,
): { phase: string; key: string } | null {
  const match = targetId(target)?.match(/^task-([^|]+)\|(.+)$/);

  return match ? { phase: match[1], key: match[2] } : null;
}

export function parseCopilotTaskEdit(
  raw: unknown,
  scope: { phase: string; key?: string },
): CopilotTaskEdit | null {
  if (!raw || typeof raw !== "object") return null;

  const candidate = raw as Record<string, unknown>;
  const { op } = candidate;

  if (typeof op !== "string") return null;
  if (candidate.phase !== scope.phase) return null;

  // Everything but adding needs a task to act on, and it has to be the one
  // that was attached.
  const needsKey = op !== "add_task";
  if (needsKey && (!scope.key || candidate.key !== scope.key)) return null;

  switch (op) {
    case "rename_task":
      return typeof candidate.title === "string" && candidate.title.trim()
        ? {
            op,
            phase: scope.phase,
            key: scope.key!,
            title: candidate.title.trim(),
          }
        : null;

    case "describe_task":
      return typeof candidate.description === "string" &&
        candidate.description.trim()
        ? {
            op,
            phase: scope.phase,
            key: scope.key!,
            description: candidate.description.trim(),
          }
        : null;

    case "remove_task":
      return { op, phase: scope.phase, key: scope.key! };

    case "add_task":
      return typeof candidate.title === "string" && candidate.title.trim()
        ? {
            op,
            phase: scope.phase,
            title: candidate.title.trim(),
            description:
              typeof candidate.description === "string"
                ? candidate.description.trim()
                : "",
          }
        : null;

    default:
      return null;
  }
}

export function describeCopilotTaskEdit(edit: CopilotTaskEdit): string {
  switch (edit.op) {
    case "rename_task":
      return `Renamed the task to “${edit.title}”.`;
    case "describe_task":
      return `Updated the task's description.`;
    case "remove_task":
      return `Removed the task from the ${edit.phase} phase.`;
    case "add_task":
      return `Added “${edit.title}” to the ${edit.phase} phase.`;
  }
}

/** The answer when a phase or task is attached but the ask isn't supported. */
export function describeTaskActions(what: string): string {
  return `I can't make that change to ${what} yet. What I can do: rename a task, change its description, remove it, or add a new task to the phase.`;
}
