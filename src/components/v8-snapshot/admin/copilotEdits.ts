import type { FieldEdit } from "./requestFormEditStore";
import {
  isAutoFilledField,
  REQUEST_FORM_STEPS,
  type RequestStepId,
} from "./requestFormSteps";

/**
 * The complete set of changes the copilot is allowed to make to a request
 * form. Anything a model proposes outside this set is refused rather than
 * guessed at, so a bad reply can only ever fall back to a plain answer.
 */
export type CopilotEdit =
  | { op: "set_required"; field: string; required: boolean }
  | { op: "move_to_step"; field: string; step: RequestStepId }
  | { op: "rename_field"; field: string; name: string }
  | { op: "set_default_value"; field: string; value: string };

const STEP_IDS = REQUEST_FORM_STEPS.map((step) => step.id);

/**
 * Field cards register themselves as `field-<name>`, which is the only target
 * the copilot can turn into an edit. Anything else is answered in prose.
 */
export function fieldNameFromTarget(
  target: CopilotTargetId | null | undefined,
): string | null {
  const match = targetId(target)?.match(/^field-(.+)$/);

  return match ? match[1] : null;
}

export interface CopilotTargetId {
  id: string;
  scopeId?: string;
}

/** The named region an edit should act on, which may be an ancestor. */
export function targetId(
  target: CopilotTargetId | null | undefined,
): string | null {
  return target ? (target.scopeId ?? target.id) : null;
}

function stepLabel(step: RequestStepId) {
  return REQUEST_FORM_STEPS.find((entry) => entry.id === step)?.label ?? step;
}

/**
 * Validates a proposed edit against the form it will be applied to. Field and
 * step names have to match ones that actually exist, so a hallucinated field
 * never reaches the store.
 */
export function parseCopilotEdit(
  raw: unknown,
  knownFields: string[],
): CopilotEdit | null {
  if (!raw || typeof raw !== "object") return null;

  const candidate = raw as Record<string, unknown>;
  const { op, field } = candidate;

  if (typeof op !== "string" || typeof field !== "string") return null;
  if (!knownFields.includes(field)) return null;

  switch (op) {
    case "set_required":
      return typeof candidate.required === "boolean"
        ? { op, field, required: candidate.required }
        : null;

    case "move_to_step":
      // An auto-filled field has no place in the wizard to move to.
      if (isAutoFilledField(field)) return null;

      return typeof candidate.step === "string" &&
        STEP_IDS.includes(candidate.step as RequestStepId)
        ? { op, field, step: candidate.step as RequestStepId }
        : null;

    case "rename_field":
      return typeof candidate.name === "string" && candidate.name.trim()
        ? { op, field, name: candidate.name.trim() }
        : null;

    case "set_default_value":
      return typeof candidate.value === "string"
        ? { op, field, value: candidate.value }
        : null;

    default:
      return null;
  }
}

/** The change as it will be written into the store. */
export function editToPatch(edit: CopilotEdit): FieldEdit {
  switch (edit.op) {
    case "set_required":
      return { isRequired: edit.required };
    case "move_to_step":
      return { step: edit.step };
    case "rename_field":
      return { name: edit.name };
    case "set_default_value":
      return { value: edit.value };
  }
}

/**
 * The answer when a field is attached but the instruction isn't something the
 * form can do. It names the limit rather than asking again for a change the
 * admin has already described.
 */
export function describeEditableActions(field: string): string {
  if (isAutoFilledField(field)) {
    return `“${field}” is filled in when the draft is created, so it can't move between steps. What I can do: make it required or optional, rename it, or set a default value.`;
  }

  return `I can't make that change to “${field}” yet. What I can do: make it required or optional, move it to another step, rename it, or set a default value.`;
}

/** What the copilot says back once the change has been applied. */
export function describeCopilotEdit(edit: CopilotEdit): string {
  switch (edit.op) {
    case "set_required":
      return edit.required
        ? `“${edit.field}” is now required. Requesters can't submit without it.`
        : `“${edit.field}” is now optional. Requesters can leave it blank.`;
    case "move_to_step":
      return `Moved “${edit.field}” to the ${stepLabel(edit.step)} step.`;
    case "rename_field":
      return `Renamed “${edit.field}” to “${edit.name}”.`;
    case "set_default_value":
      return edit.value
        ? `“${edit.field}” now defaults to “${edit.value}”.`
        : `Cleared the default value on “${edit.field}”.`;
  }
}
