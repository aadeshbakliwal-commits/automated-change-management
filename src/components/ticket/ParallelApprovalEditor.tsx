import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Combobox,
  ComboboxField as ComboField,
  Field,
  getColor,
  Input,
  Option,
  OptGroup,
  Textarea,
} from "@zendesk-ui/react-components";
// No Flora stroke equivalent for user/group avatars (Flora ships only fill
// variants), so these stay on Garden — matching the shared approver pills.
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import { ApproverTagContent } from "../ApproverTag";
import { FitTagContainer } from "../FitTagContainer";

// All selected approvers receive the request at the same time.

const APPROVER_GROUPS = ["Security Team Review", "Infrastructure Team"];
const APPROVER_USERS = ["IT Director Approval", "CAB Review", "Line Manager"];

export interface ApprovalStepDraft {
  id: string;
  approvers: string[];
}

export interface ParallelApprovalEditorDraft {
  steps: ApprovalStepDraft[];
  subject: string;
  description: string;
}

export interface ParallelApprovalEditorInitialDraft {
  steps?: ApprovalStepDraft[];
  subject?: string;
  description?: string;
}

const DEFAULT_APPROVAL_STEPS: ApprovalStepDraft[] = [
  {
    id: "step-1",
    approvers: [
      "Security Team Review",
      "IT Director Approval",
      "CAB Review",
      "Infrastructure Team",
      "Line Manager",
    ],
  },
];

const toSingleApprovalStep = (
  steps: ApprovalStepDraft[] | undefined,
): ApprovalStepDraft[] => {
  const source = steps?.length ? steps : DEFAULT_APPROVAL_STEPS;

  return [
    {
      id: source[0]?.id ?? "step-1",
      approvers: [...new Set(source.flatMap((step) => step.approvers))],
    },
  ];
};

// Approver multiselect combobox. Mirrors the wizard's approver field: selection
// is read from onChange (uncontrolled value) and reflected via `isSelected`, so
// Garden doesn't double-fire option clicks. Selected approvers render as the
// shared rounded approver pills.
const ApproverCombobox = styled(Combobox)`
  [data-garden-id="tags.tag_view"] {
    border-radius: ${(p) => p.theme.borderRadii.full};
    padding-left: ${(p) => p.theme.space.xxs};
    background: ${(p) =>
      getColor({ theme: p.theme, variable: "background.subtle" })};
    color: ${(p) =>
      getColor({ theme: p.theme, variable: "foreground.default" })};
    font-weight: 600;
  }
`;

const ApproverControl = styled.div<{ $hasLabel: boolean }>`
  margin-top: ${(p) => (p.$hasLabel ? p.theme.space.xs : 0)};
`;

function ApproverSelect({
  value,
  onChange,
  placeholder,
  label,
  showLabel,
}: {
  value: string[];
  onChange: (names: string[]) => void;
  placeholder?: string;
  label: string;
  showLabel?: boolean;
}) {
  return (
    <ComboField>
      {showLabel && <ComboField.Label>{label}</ComboField.Label>}
      <ApproverControl $hasLabel={Boolean(showLabel)}>
        <FitTagContainer labels={value}>
          {(maxTags) => (
            <ApproverCombobox
              aria-label={showLabel ? undefined : label}
              isAutocomplete
              isMultiselectable
              maxTags={maxTags}
              placeholder={
                value.length > 0
                  ? undefined
                  : (placeholder ?? "Search users and groups")
              }
              onChange={(changes) => {
                if (changes.selectionValue !== undefined) {
                  const next = changes.selectionValue;
                  onChange(Array.isArray(next) ? next : next ? [next] : []);
                }
              }}
            >
              <OptGroup legend="Groups">
                {APPROVER_GROUPS.map((group) => (
                  <Option
                    key={group}
                    value={group}
                    isSelected={value.includes(group)}
                    icon={<UserGroupIcon />}
                    tagProps={{
                      children: <ApproverTagContent name={group} isGroup />,
                    }}
                  />
                ))}
              </OptGroup>
              <OptGroup legend="Users">
                {APPROVER_USERS.map((user) => (
                  <Option
                    key={user}
                    value={user}
                    isSelected={value.includes(user)}
                    icon={<UserIcon />}
                    tagProps={{ children: <ApproverTagContent name={user} /> }}
                  />
                ))}
              </OptGroup>
            </ApproverCombobox>
          )}
        </FitTagContainer>
      </ApproverControl>
    </ComboField>
  );
}

// Shared subject + description fields shown beneath the step editor.
function ApprovalMessageFields({
  subject,
  description,
  onSubjectChange,
  onDescriptionChange,
}: {
  subject: string;
  description: string;
  onSubjectChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}) {
  return (
    <MessageFields>
      <Field>
        <Field.Label>Subject</Field.Label>
        <Field.Hint>What you need approved.</Field.Hint>
        <Input
          value={subject}
          onChange={(event) => onSubjectChange(event.target.value)}
        />
      </Field>
      <Field>
        <Field.Label>Description</Field.Label>
        <Field.Hint>The info the approver needs to make a decision.</Field.Hint>
        <Textarea
          rows={3}
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
        />
      </Field>
    </MessageFields>
  );
}

const EditorRoot = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${(p) => p.theme.space.md};
  max-width: 640px;
`;

const MessageFields = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${(p) => p.theme.space.md};
`;

export function ParallelApprovalEditor({
  initialDraft,
  onChange,
}: {
  initialDraft?: ParallelApprovalEditorInitialDraft;
  onChange?: (draft: ParallelApprovalEditorDraft) => void;
}) {
  const [steps, setSteps] = useState<ApprovalStepDraft[]>(() =>
    toSingleApprovalStep(initialDraft?.steps),
  );
  const [subject, setSubject] = useState(
    initialDraft?.subject ?? "Approval to proceed with this change",
  );
  const [description, setDescription] = useState(
    initialDraft?.description ??
      "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling.",
  );

  useEffect(() => {
    onChange?.({ steps, subject, description });
  }, [description, onChange, steps, subject]);

  const setApprovers = (approvers: string[]) =>
    setSteps((previous) => [
      {
        id: previous[0]?.id ?? "step-1",
        approvers,
      },
    ]);

  return (
    <EditorRoot>
      <ApproverSelect
        label="Approvers"
        showLabel
        value={steps[0]?.approvers ?? []}
        placeholder="Add approvers"
        onChange={setApprovers}
      />

      <ApprovalMessageFields
        subject={subject}
        description={description}
        onSubjectChange={setSubject}
        onDescriptionChange={setDescription}
      />
    </EditorRoot>
  );
}
