/**
 * The changes the copilot is allowed to make to a playbook's approvals. Same
 * contract as the field and task edits: a proposal is checked against the
 * approvals it will be applied to before it reaches the store.
 */
import { targetId, type CopilotTargetId } from "./copilotEdits";

export type CopilotApprovalEdit =
  | { op: "add_approver"; role: string; step: number }
  | { op: "remove_approver"; role: string }
  | { op: "set_subject"; subject: string }
  | { op: "set_description"; description: string }
  | { op: "set_approvals_required"; isRequired: boolean };

export function isApprovalsTarget(
  target: CopilotTargetId | null | undefined,
): boolean {
  return targetId(target) === "approvals";
}

export function parseCopilotApprovalEdit(
  raw: unknown,
  knownRoles: string[],
): CopilotApprovalEdit | null {
  if (!raw || typeof raw !== "object") return null;

  const candidate = raw as Record<string, unknown>;
  const { op } = candidate;

  if (typeof op !== "string") return null;

  switch (op) {
    case "add_approver":
      return typeof candidate.role === "string" && candidate.role.trim()
        ? {
            op,
            role: candidate.role.trim(),
            step: typeof candidate.step === "number" ? candidate.step : 1,
          }
        : null;

    case "remove_approver": {
      const wanted = candidate.role;
      if (typeof wanted !== "string") return null;
      // Only an approver the playbook actually has can be taken off it.
      const match = knownRoles.find(
        (role) => role.toLowerCase() === wanted.toLowerCase(),
      );

      return match ? { op, role: match } : null;
    }

    case "set_subject":
      return typeof candidate.subject === "string" && candidate.subject.trim()
        ? { op, subject: candidate.subject.trim() }
        : null;

    case "set_description":
      return typeof candidate.description === "string" &&
        candidate.description.trim()
        ? { op, description: candidate.description.trim() }
        : null;

    case "set_approvals_required":
      return typeof candidate.isRequired === "boolean"
        ? { op, isRequired: candidate.isRequired }
        : null;

    default:
      return null;
  }
}

export function describeCopilotApprovalEdit(
  edit: CopilotApprovalEdit,
): string {
  switch (edit.op) {
    case "add_approver":
      return `Added “${edit.role}” as an approver on step ${edit.step}.`;
    case "remove_approver":
      return `Removed “${edit.role}” from the approvers.`;
    case "set_subject":
      return `The approval request subject is now “${edit.subject}”.`;
    case "set_description":
      return `Updated the approval request description.`;
    case "set_approvals_required":
      return edit.isRequired
        ? "Approvals are required again. Changes need sign-off before implementation."
        : "Approvals are no longer required. Changes go straight to implementation.";
  }
}

export function describeApprovalActions(): string {
  return "I can't make that change to the approvals yet. What I can do: add or remove an approver, change the request subject or description, or make approvals optional.";
}
