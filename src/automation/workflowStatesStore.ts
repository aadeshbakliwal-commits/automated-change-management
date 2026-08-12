import { DEFAULT_WORKFLOW_STATES } from "./mockData";
import type { WorkflowState } from "./types";

const STORAGE_KEY = "acm-workflow-states";

export function loadWorkflowStates(): WorkflowState[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkflowState[];
      return [...parsed].sort((a, b) => a.order - b.order);
    }
  } catch {
    // fall through to defaults
  }
  return DEFAULT_WORKFLOW_STATES.map((s) => ({ ...s }));
}

export function saveWorkflowStates(states: WorkflowState[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
}

export function reorderWorkflowStates(
  states: WorkflowState[],
  fromIndex: number,
  toIndex: number,
): WorkflowState[] {
  const next = [...states];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next.map((s, i) => ({ ...s, order: i }));
}

export function renameWorkflowState(
  states: WorkflowState[],
  id: string,
  name: string,
): WorkflowState[] {
  return states.map((s) => (s.id === id ? { ...s, name } : s));
}
