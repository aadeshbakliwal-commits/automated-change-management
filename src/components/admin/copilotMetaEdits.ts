import { targetId, type CopilotTargetId } from "./copilotEdits";
import {
  CHANGE_TYPES,
  RISK_LEVELS,
  type ChangeType,
  type RiskLevel,
} from "./playbookMetaEditStore";

/**
 * The facts in the info strip the copilot may change. Change type and risk are
 * closed sets because each drives how the value is coloured; category is a
 * label, so it is taken as written.
 */
export type CopilotMetaEdit =
  | { op: "set_category"; category: string }
  | { op: "set_change_type"; changeType: ChangeType }
  | { op: "set_risk"; riskLevel: RiskLevel };

export type MetaField = "category" | "change-type" | "risk";

export function metaFieldFromTarget(
  target: CopilotTargetId | null | undefined,
): MetaField | null {
  const match = targetId(target)?.match(/^meta-(category|change-type|risk)$/);

  return match ? (match[1] as MetaField) : null;
}

export function parseCopilotMetaEdit(raw: unknown): CopilotMetaEdit | null {
  if (!raw || typeof raw !== "object") return null;

  const candidate = raw as Record<string, unknown>;

  switch (candidate.op) {
    case "set_category":
      return typeof candidate.category === "string" && candidate.category.trim()
        ? { op: "set_category", category: candidate.category.trim() }
        : null;

    case "set_change_type": {
      const match = CHANGE_TYPES.find(
        (type) => type.toLowerCase() === String(candidate.changeType).toLowerCase(),
      );

      return match ? { op: "set_change_type", changeType: match } : null;
    }

    case "set_risk": {
      const match = RISK_LEVELS.find(
        (level) => level.toLowerCase() === String(candidate.riskLevel).toLowerCase(),
      );

      return match ? { op: "set_risk", riskLevel: match } : null;
    }

    default:
      return null;
  }
}

export function describeCopilotMetaEdit(edit: CopilotMetaEdit): string {
  switch (edit.op) {
    case "set_category":
      return `The category is now “${edit.category}”.`;
    case "set_change_type":
      return `This is now ${/^[AEIOU]/.test(edit.changeType) ? "an" : "a"} ${edit.changeType} change.`;
    case "set_risk":
      return `Risk is now ${edit.riskLevel}.`;
  }
}

export function describeMetaActions(field: MetaField): string {
  switch (field) {
    case "category":
      return "I can't make that change yet. I can set the category to whatever you name.";
    case "change-type":
      return `I can't make that change yet. The change type can be ${CHANGE_TYPES.join(", ")}.`;
    case "risk":
      return `I can't make that change yet. Risk can be ${RISK_LEVELS.join(", ")}.`;
  }
}
