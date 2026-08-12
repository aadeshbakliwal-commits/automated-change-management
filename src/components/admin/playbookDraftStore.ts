import { useSyncExternalStore } from 'react';
import { channelScoped } from '../../channelStorage';

// ─────────────────────────────────────────────────────────────────────────────
// Lightweight shared store for the "Create new playbook" prototype flow.
//
// The copilot, the playbook detail page, and the playbook list are otherwise
// independent components with static data. This store lets an edit made in the
// copilot (e.g. "add another approver to step 1") show up on the detail page,
// and lets Publish move the draft into the Active group in the list.
//
// Scoped to the demo playbook CHG-DB-001 (Database Schema Update).
// ─────────────────────────────────────────────────────────────────────────────

export interface ExtraApprover {
  step: number;   // 1-based approval step index the approver was added to
  role: string;   // e.g. "Line manager 2"
}

interface PlaybookDraftState {
  // Approvers added via the copilot on top of the base template.
  extraApprovers: ExtraApprover[];
  // Number of edit requests submitted from the playbook detail copilot flow.
  copilotEditCount: number;
  // Draft until the user clicks Publish on the detail page, then 'active'.
  status: 'draft' | 'active';
}

const initial = (): PlaybookDraftState => ({
  extraApprovers: [],
  copilotEditCount: 0,
  status: 'draft',
});

const store = channelScoped<PlaybookDraftState>(initial);

const listeners = new Set<() => void>();

const emit = () => {
  // Replace with a new object so useSyncExternalStore sees a changed snapshot.
  const state = store.read();
  store.write({ ...state, extraApprovers: [...state.extraApprovers] });
  listeners.forEach(l => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => store.read();

// ── Mutations ────────────────────────────────────────────────────────────────

export const addApprover = (step: number, role: string) => {
  store.read().extraApprovers.push({ step, role });
  emit();
};

export const recordCopilotEdit = () => {
  store.read().copilotEditCount += 1;
  emit();
};

export const publishDraft = () => {
  store.read().status = 'active';
  emit();
};

// Reset back to the initial draft state (useful when re-running the flow).
export const resetPlaybookDraft = () => {
  store.write(initial());
  emit();
};

// ── Hooks ────────────────────────────────────────────────────────────────────

export const usePlaybookDraft = () => useSyncExternalStore(subscribe, getSnapshot);
