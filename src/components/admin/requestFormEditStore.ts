import { useSyncExternalStore } from "react";
import type { RequestFormField } from "./requestFormFieldTypes";
import type { RequestStepId } from "./requestFormSteps";
import { channelScoped } from "../../channelStorage";

// ─────────────────────────────────────────────────────────────────────────────
// Holds the edits the admin copilot has made to a playbook's request form.
//
// The playbook data itself is static, so this layers changes on top of it and
// notifies the detail page. It follows the same shape as playbookDraftStore,
// which does the same job for approvers.
// ─────────────────────────────────────────────────────────────────────────────

export interface FieldEdit {
  isRequired?: boolean;
  step?: RequestStepId;
  /** The field keeps its original name as its key, so this is display only. */
  name?: string;
  value?: string;
}

/** Keyed by the field's original name, which never changes. */
type FieldEdits = Record<string, FieldEdit>;

const store = channelScoped<{ edits: FieldEdits }>(() => ({ edits: {} }));

const listeners = new Set<() => void>();

const emit = () => {
  store.write({ edits: { ...store.read().edits } });
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => store.read();

export const editField = (fieldName: string, patch: FieldEdit) => {
  const { edits } = store.read();
  edits[fieldName] = { ...edits[fieldName], ...patch };
  emit();
};

export const resetRequestFormEdits = () => {
  store.write({ edits: {} });
  emit();
};

export const useRequestFormEdits = () =>
  useSyncExternalStore(subscribe, getSnapshot).edits;

/**
 * Folds the edits into the template's own fields. Returns the original array
 * untouched when nothing has been edited, so the common case re-renders no
 * differently than before.
 */
export function applyFieldEdits(
  fields: RequestFormField[],
  edits: FieldEdits,
): RequestFormField[] {
  if (Object.keys(edits).length === 0) return fields;

  return fields.map((field) => {
    const edit = edits[field.name];

    // The original name is carried forward so a renamed field still points at
    // the edit that renamed it.
    return edit ? { ...field, ...edit, originalName: field.name } : field;
  });
}
