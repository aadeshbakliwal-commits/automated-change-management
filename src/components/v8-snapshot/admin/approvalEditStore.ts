import { useSyncExternalStore } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Holds the copilot's changes to a playbook's approvals, layered over the
// static template the same way the request form and task stores are.
// ─────────────────────────────────────────────────────────────────────────────

export interface ApprovalStep {
  title: string;
  approvers: { role: string; hint?: string }[];
}

interface ApprovalEdits {
  subject?: string;
  description?: string;
  /** Overrides whether the playbook needs sign-off at all. */
  isRequired?: boolean;
  added: { step: number; role: string }[];
  /** Approver roles taken out, matched case-insensitively. */
  removed: string[];
}

const empty = (): ApprovalEdits => ({ added: [], removed: [] });

let state: ApprovalEdits = empty();

const listeners = new Set<() => void>();

const emit = () => {
  state = { ...state, added: [...state.added], removed: [...state.removed] };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;

export const setApprovalSubject = (subject: string) => {
  state.subject = subject;
  emit();
};

export const setApprovalDescription = (description: string) => {
  state.description = description;
  emit();
};

export const setApprovalsRequired = (isRequired: boolean) => {
  state.isRequired = isRequired;
  emit();
};

export const addApprovalApprover = (step: number, role: string) => {
  state.added.push({ step, role });
  emit();
};

export const removeApprovalApprover = (role: string) => {
  state.removed.push(role.toLowerCase());
  emit();
};

export const resetApprovalEdits = () => {
  state = empty();
  emit();
};

export const useApprovalEdits = () =>
  useSyncExternalStore(subscribe, getSnapshot);

/** Every approver role currently on the playbook, for validating a removal. */
export function approverRoles(steps: ApprovalStep[]): string[] {
  return steps.flatMap((step) => step.approvers.map((a) => a.role));
}

/** Folds the edits into the template's approval steps. */
export function applyApprovalEdits(
  steps: ApprovalStep[],
  edits: ApprovalEdits,
): ApprovalStep[] {
  if (!edits.added.length && !edits.removed.length) return steps;

  return steps.map((step, index) => {
    const added = edits.added
      .filter((entry) => entry.step === index + 1)
      .map((entry) => ({ role: entry.role, hint: "Added via copilot" }));

    return {
      ...step,
      approvers: [...step.approvers, ...added].filter(
        (approver) => !edits.removed.includes(approver.role.toLowerCase()),
      ),
    };
  });
}
