import { useSyncExternalStore } from "react";
import type { DraftPhaseTask } from "../ticket/draftTaskPhases";
import { channelScoped } from "../../channelStorage";

// ─────────────────────────────────────────────────────────────────────────────
// Holds the changes the admin copilot has made to a playbook's phase tasks,
// layered over the static phase data the same way requestFormEditStore layers
// over the request form.
// ─────────────────────────────────────────────────────────────────────────────

export interface TaskEdit {
  title?: string;
  description?: string;
  isRemoved?: boolean;
}

/** A task carrying the key its edits are filed under. */
export interface KeyedTask extends DraftPhaseTask {
  key: string;
}

interface PhaseEdits {
  /** Keyed by task key, so removing one does not renumber the others. */
  tasks: Record<string, TaskEdit>;
  added: KeyedTask[];
}

const store = channelScoped<{ phases: Record<string, PhaseEdits> }>(() => ({
  phases: {},
}));

const listeners = new Set<() => void>();

const emit = () => {
  store.write({ phases: { ...store.read().phases } });
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => store.read();

const phaseSlot = (phase: string): PhaseEdits =>
  (store.read().phases[phase] ??= { tasks: {}, added: [] });

export const editTask = (phase: string, key: string, patch: TaskEdit) => {
  const slot = phaseSlot(phase);
  slot.tasks[key] = { ...slot.tasks[key], ...patch };
  emit();
};

export const addTask = (phase: string, task: Omit<KeyedTask, "key">) => {
  const slot = phaseSlot(phase);
  slot.added.push({ ...task, key: `added-${slot.added.length}` });
  emit();
};

export const resetTaskEdits = () => {
  store.write({ phases: {} });
  emit();
};

export const useTaskEdits = () =>
  useSyncExternalStore(subscribe, getSnapshot).phases;

/** The key a task from the template is filed under. */
export const originalTaskKey = (index: number) => `task-${index}`;

/**
 * Folds the phase's edits into its tasks: patched in place, removed ones
 * dropped, and anything the copilot added appended to the end.
 */
export function applyTaskEdits(
  phase: string,
  tasks: DraftPhaseTask[],
  phases: Record<string, PhaseEdits>,
): KeyedTask[] {
  const edits = phases[phase];

  const base: KeyedTask[] = tasks.map((task, index) => ({
    ...task,
    key: originalTaskKey(index),
  }));

  if (!edits) return base;

  const patched = base
    .map((task) => {
      const edit = edits.tasks[task.key];

      return edit ? { ...task, ...edit } : task;
    })
    .filter((task) => !edits.tasks[task.key]?.isRemoved);

  const added = edits.added.filter((task) => !edits.tasks[task.key]?.isRemoved);

  return [...patched, ...added];
}
