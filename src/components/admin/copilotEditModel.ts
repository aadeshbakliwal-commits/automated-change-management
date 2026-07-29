import { parseCopilotEdit, type CopilotEdit } from "./copilotEdits";
import { REQUEST_FORM_STEPS } from "./requestFormSteps";

export interface EditProposalContext {
  /** What the admin typed, e.g. "make it optional". */
  instruction: string;
  /** The field the admin attached with the picker. */
  field: string;
  /** Every field on this form, so a proposal can be checked against reality. */
  knownFields: string[];
}

/**
 * Reads an instruction as one of the edits the form supports.
 *
 * This is deliberately the only place that turns language into an edit. It is
 * async and validates its own result, so pointing it at a hosted model means
 * replacing the body of this function — every caller already awaits a
 * validated `CopilotEdit | null` and already handles null by answering in
 * prose instead.
 */
export async function proposeEdit(
  context: EditProposalContext,
): Promise<CopilotEdit | null> {
  return parseCopilotEdit(readInstruction(context), context.knownFields);
}

function readInstruction({
  instruction,
  field,
}: EditProposalContext): Record<string, unknown> | null {
  const text = instruction.toLowerCase();

  if (/\b(optional|not required|no longer required|don'?t require)\b/.test(text)) {
    return { op: "set_required", field, required: false };
  }

  if (/\b(required|mandatory|must be filled|compulsory)\b/.test(text)) {
    return { op: "set_required", field, required: true };
  }

  const step = REQUEST_FORM_STEPS.find(
    (entry) =>
      text.includes(entry.id) || text.includes(entry.label.toLowerCase()),
  );
  if (step && /\b(move|put|shift|relocate)\b/.test(text)) {
    return { op: "move_to_step", field, step: step.id };
  }

  if (RENAME_INTENT.test(instruction)) {
    const name = trailingValue(instruction);
    if (name) return { op: "rename_field", field, name };
  }

  if (DEFAULT_INTENT.test(instruction)) {
    const value = trailingValue(instruction);
    if (value) return { op: "set_default_value", field, value };
  }

  return null;
}

const RENAME_INTENT =
  /\b(?:rename|re-name|change\s+(?:the\s+|its\s+)?name|call\s+it|name\s+it|title\s+it)\b/i;

const DEFAULT_INTENT =
  /\b(?:default(?:s)?|prefill(?:ed)?|pre-fill|placeholder)\b/i;

/**
 * Pulls the value out of an instruction that has already been recognised as
 * naming something — "change name to Priority", "call it \"Business case\"".
 * The connector is matched loosely because the phrasing varies and the point
 * of the attached field is that the admin should not have to be precise.
 */
function trailingValue(instruction: string): string | null {
  const quoted = instruction.match(/"([^"]+)"/);
  if (quoted) return quoted[1].trim();

  const afterConnector = instruction.match(/\b(?:to|as|into|tu)\s+(.+)$/i);
  if (afterConnector) return afterConnector[1].trim();

  const afterVerb = instruction.match(/\b(?:it|name)\s+(\S+)\s*$/i);

  return afterVerb ? afterVerb[1].trim() : null;
}
