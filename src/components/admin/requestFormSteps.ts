/**
 * Maps the playbook request form fields onto the steps of the draft creation
 * wizard in src/components/ChangeRequestWizard.tsx, so the admin can see the
 * order a requester actually fills them in.
 *
 * The wizard has four steps — Select playbook, The basics, Schedule and
 * Approvals — but only The basics and Schedule collect request form fields.
 * Requester, Request date and Change ID never reach the requester as inputs,
 * so they get their own group.
 */

export type RequestStepId = "basics" | "schedule" | "auto";

export interface RequestFormStep {
  id: RequestStepId;
  label: string;
  /** The flow the step belongs to, shown as a path before the step name. */
  flow?: string;
}

export const REQUEST_FORM_STEPS: RequestFormStep[] = [
  { id: "basics", label: "Basics", flow: "Create request" },
  { id: "schedule", label: "Schedule", flow: "Create request" },
  // Requester, Request date and Change ID are set when the draft is created,
  // so they sit outside the wizard.
  { id: "auto", label: "Draft", flow: "Change request" },
];

/**
 * Within each step the order matches the sequence the wizard asks for the
 * fields: Title, Description, then classification, then the supporting detail.
 */
const FIELD_STEPS: Record<string, { step: RequestStepId; order: number }> = {
  Title: { step: "basics", order: 0 },
  Description: { step: "basics", order: 1 },
  "Business justification": { step: "basics", order: 2 },
  Severity: { step: "basics", order: 3 },
  "Affected systems": { step: "basics", order: 4 },
  "Blast radius": { step: "basics", order: 5 },
  "Rollback plan": { step: "basics", order: 6 },
  "Test Plan": { step: "basics", order: 7 },
  "Customer comms draft": { step: "basics", order: 8 },
  "Hotfix artifact": { step: "basics", order: 9 },
  "Lead time": { step: "schedule", order: 0 },
  "Planned start date": { step: "schedule", order: 1 },
  "Planned end date": { step: "schedule", order: 2 },
  Requester: { step: "auto", order: 0 },
  "Request date": { step: "auto", order: 1 },
  "Change ID": { step: "auto", order: 2 },
};

type StepFieldInput = { name: string; value: string; step?: RequestStepId };

/**
 * Auto-filled fields are neither required nor optional: the requester never
 * sees them as inputs, so they sit outside both groups.
 */
export type RequestFieldRequirement = "required" | "optional" | "auto";

export function getRequirement(field: {
  value: string;
  isRequired?: boolean;
}): RequestFieldRequirement {
  if (isAutoFilledValue(field.value)) return "auto";

  return field.isRequired ? "required" : "optional";
}

/**
 * Values such as "Auto from logged-in user" describe a behavior rather than a
 * prefilled value, so they stand in for the entry rather than populating a
 * control.
 */
export function isAutoFilledValue(value: string) {
  return value.trimStart().toLowerCase().startsWith("auto");
}

/**
 * Requester, Request date and Change ID are filled in when the draft is
 * created and never reach the requester as inputs, so they belong to the
 * draft step by nature rather than by arrangement.
 */
export function isAutoFilledField(name: string): boolean {
  return FIELD_STEPS[name]?.step === "auto";
}

export function getStepIdForField(field: StepFieldInput): RequestStepId {
  // An explicit step means the field was moved, so it outranks its name.
  if (field.step) {
    return field.step;
  }

  const mapped = FIELD_STEPS[field.name];

  if (mapped) {
    return mapped.step;
  }

  return isAutoFilledValue(field.value) ? "auto" : "basics";
}

export function getStepLabelForField(field: StepFieldInput) {
  const stepId = getStepIdForField(field);
  const step =
    REQUEST_FORM_STEPS.find((entry) => entry.id === stepId) ??
    REQUEST_FORM_STEPS[0];

  return step.flow ? `${step.flow} › ${step.label}` : step.label;
}

export interface GroupedRequestFormStep<TField> {
  step: RequestFormStep;
  fields: TField[];
}

export function groupFieldsByStep<TField extends StepFieldInput>(
  fields: TField[],
): GroupedRequestFormStep<TField>[] {
  return REQUEST_FORM_STEPS.map((step) => ({
    step,
    fields: fields
      .filter((field) => getStepIdForField(field) === step.id)
      // Unmapped fields sort last but keep their incoming order, since
      // Array.prototype.sort is stable.
      .sort(
        (a, b) =>
          (FIELD_STEPS[a.name]?.order ?? Number.MAX_SAFE_INTEGER) -
          (FIELD_STEPS[b.name]?.order ?? Number.MAX_SAFE_INTEGER),
      ),
  })).filter((group) => group.fields.length > 0);
}
