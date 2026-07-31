import { parseCopilotEdit, type CopilotEdit } from "./copilotEdits";
import {
  parseCopilotTaskEdit,
  type CopilotTaskEdit,
} from "./copilotTaskEdits";
import {
  parseCopilotApprovalEdit,
  type CopilotApprovalEdit,
} from "./copilotApprovalEdits";
import {
  parseCopilotMetaEdit,
  type CopilotMetaEdit,
  type MetaField,
} from "./copilotMetaEdits";
import { CHANGE_TYPES, RISK_LEVELS } from "./playbookMetaEditStore";
import { REQUEST_FORM_STEPS } from "./requestFormSteps";

export interface MetaProposalContext {
  instruction: string;
  field: MetaField;
}

/** Reads an instruction as a change to one fact in the info strip. */
export async function proposeMetaEdit(
  context: MetaProposalContext,
): Promise<CopilotMetaEdit | null> {
  return parseCopilotMetaEdit(readMetaInstruction(context));
}

function readMetaInstruction({
  instruction,
  field,
}: MetaProposalContext): Record<string, unknown> | null {
  const text = instruction.toLowerCase();

  if (field === "risk") {
    const level = RISK_LEVELS.find((entry) =>
      new RegExp(`\\b${entry.toLowerCase()}\\b`).test(text),
    );

    return level ? { op: "set_risk", riskLevel: level } : null;
  }

  if (field === "change-type") {
    const type = CHANGE_TYPES.find((entry) =>
      new RegExp(`\\b${entry.toLowerCase()}\\b`).test(text),
    );

    return type ? { op: "set_change_type", changeType: type } : null;
  }

  const category = trailingValue(instruction);

  return category ? { op: "set_category", category } : null;
}

export interface ApprovalProposalContext {
  instruction: string;
  /** Every approver currently on the playbook, so a removal can be checked. */
  knownRoles: string[];
}

/** Reads an instruction as a change to the playbook's approvals. */
export async function proposeApprovalEdit(
  context: ApprovalProposalContext,
): Promise<CopilotApprovalEdit | null> {
  return parseCopilotApprovalEdit(
    readApprovalInstruction(context),
    context.knownRoles,
  );
}

function readApprovalInstruction({
  instruction,
  knownRoles,
}: ApprovalProposalContext): Record<string, unknown> | null {
  const text = instruction.toLowerCase();

  // Whether sign-off is needed at all, before anything about individuals.
  if (/\bapprovals?\b/.test(text) || /\bsign-?off\b/.test(text)) {
    if (/\b(not|no longer|aren'?t|isn'?t|without|skip|optional|remove)\b/.test(text)) {
      return { op: "set_approvals_required", isRequired: false };
    }
    if (/\b(require|required|mandatory|needed|must)\b/.test(text)) {
      return { op: "set_approvals_required", isRequired: true };
    }
  }

  if (/\bsubject\b/.test(text)) {
    const subject = trailingValue(instruction);

    return subject ? { op: "set_subject", subject } : null;
  }

  if (/\b(?:description|body|message|wording)\b/.test(text)) {
    const description = trailingValue(instruction);

    return description ? { op: "set_description", description } : null;
  }

  // An approver named in the instruction wins over any generic phrasing.
  const named = knownRoles.find((role) => text.includes(role.toLowerCase()));
  if (named && /\b(remove|delete|drop|take off|without)\b/.test(text)) {
    return { op: "remove_approver", role: named };
  }

  if (/\b(?:add|include|also need)\b/.test(text) && /\bapprover\b/.test(text)) {
    // Taken from after "approver" rather than after a connector, because
    // "... to step 2" would otherwise read as the name.
    const role = instruction.match(
      /\bapprovers?\s+(?:called\s+|named\s+)?"?(.+?)"?(?:\s+(?:to|on|in)\s+step\s*\d+)?\s*$/i,
    );
    const step = instruction.match(/\bstep\s*(\d+)/i);

    return role
      ? {
          op: "add_approver",
          role: role[1].trim(),
          step: step ? Number(step[1]) : 1,
        }
      : null;
  }

  return null;
}

export interface TaskProposalContext {
  instruction: string;
  phase: string;
  /** Present when a single task is attached rather than the whole phase. */
  key?: string;
}

/**
 * Reads an instruction as a change to a phase's tasks. Shares the shape and
 * the validate-before-returning contract of `proposeEdit`, so the same swap to
 * a hosted model covers both.
 */
export async function proposeTaskEdit(
  context: TaskProposalContext,
): Promise<CopilotTaskEdit | null> {
  return parseCopilotTaskEdit(readTaskInstruction(context), {
    phase: context.phase,
    key: context.key,
  });
}

function readTaskInstruction({
  instruction,
  phase,
  key,
}: TaskProposalContext): Record<string, unknown> | null {
  const text = instruction.toLowerCase();

  if (/\b(add|create|append|new)\b/.test(text) && /\btask\b/.test(text)) {
    const title = trailingValue(instruction);

    return title ? { op: "add_task", phase, title, description: "" } : null;
  }

  // The rest all act on a task, so they need one attached.
  if (!key) return null;

  if (/\b(remove|delete|drop|get rid of)\b/.test(text)) {
    return { op: "remove_task", phase, key };
  }

  if (/\b(?:description|describe|wording|explain)\b/.test(text)) {
    const description = trailingValue(instruction);

    return description ? { op: "describe_task", phase, key, description } : null;
  }

  if (RENAME_INTENT.test(instruction) || /\btitle\b/i.test(instruction)) {
    const title = trailingValue(instruction);

    return title ? { op: "rename_task", phase, key, title } : null;
  }

  return null;
}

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

  const afterConnector = instruction.match(
    /\b(?:to|as|into|tu|called|named|titled|saying)\s+(.+)$/i,
  );
  if (afterConnector) return afterConnector[1].trim();

  const afterVerb = instruction.match(/\b(?:it|name)\s+(\S+)\s*$/i);

  return afterVerb ? afterVerb[1].trim() : null;
}
