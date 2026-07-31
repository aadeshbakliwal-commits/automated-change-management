import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Button,
  Combobox,
  ComboboxField as ComboField,
  Field,
  getColor,
  IconButton,
  Input,
  MD,
  Option,
  OptGroup,
  Textarea,
} from "@zendesk-ui/react-components";
import TrashIcon from "@zendesk-ui/assets/icons/20px/trash-stroke.svg?react";
// No Flora stroke equivalent for user/group avatars (Flora ships only fill
// variants), so these stay on Garden — matching the shared approver pills.
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import { ApproverTagContent } from "../ApproverTag";
import { FitTagContainer } from "../FitTagContainer";
import { useVisionMode } from "../VisionModeContext";

// Every approver inside a step is requested at the same time. Vision splits the
// request into sequential steps that run in order, each one starting once the
// previous step has cleared; elsewhere the request is a single parallel step.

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

const DEFAULT_SEQUENTIAL_APPROVAL_STEPS: ApprovalStepDraft[] = [
  {
    id: "step-1",
    approvers: ["Security Team Review", "IT Director Approval", "CAB Review"],
  },
  { id: "step-2", approvers: ["Infrastructure Team", "Line Manager"] },
];

let stepCounter = 100;
const nextStepId = () => `step-${(stepCounter += 1)}`;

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
        <Field.Hint>The information the approver needs to make a decision.</Field.Hint>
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

const AddStepButton = styled(Button)`
  align-self: flex-start;
`;

const StepList = styled.div`
  display: flex;
  flex-direction: column;
`;

const StepItem = styled.div`
  display: flex;
  width: 100%;
`;

const StepContent = styled.div<{ $spaced?: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding-bottom: ${(p) => (p.$spaced ? p.theme.space.md : "0")};
`;

// Each step uses the same label-and-hint hierarchy as a Flora form field.
const StepHeaderRow = styled.div`
  display: flex;
  min-height: 40px;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: ${(p) => p.theme.space.xs};
`;

const StepTitle = styled(MD)`
  margin: 0;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.default" })};
  font-weight: 600;
`;

const StepCaption = styled(MD)`
  margin: 0;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.subtle" })};
`;

// Field and remove button share a row, vertically centered on the 40px field.
const StepBody = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.sm};
`;

const StepField = styled.div`
  flex: 1;
  min-width: 0;
`;

// Flora trash asset is 20px; constrain it to 16px to match the small button.
const StepRemove = styled(IconButton)`
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
`;

export function ParallelApprovalEditor({
  initialDraft,
  onChange,
}: {
  initialDraft?: ParallelApprovalEditorInitialDraft;
  onChange?: (draft: ParallelApprovalEditorDraft) => void;
}) {
  const isSequential = useVisionMode();
  const [steps, setSteps] = useState<ApprovalStepDraft[]>(() =>
    isSequential
      ? (initialDraft?.steps ?? DEFAULT_SEQUENTIAL_APPROVAL_STEPS)
      : toSingleApprovalStep(initialDraft?.steps),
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

  const setStepApprovers = (id: string, approvers: string[]) =>
    setSteps((previous) =>
      previous.map((step) => (step.id === id ? { ...step, approvers } : step)),
    );

  const addStep = () =>
    setSteps((previous) => [...previous, { id: nextStepId(), approvers: [] }]);

  const removeStep = (id: string) =>
    setSteps((previous) => previous.filter((step) => step.id !== id));

  const messageFields = (
    <ApprovalMessageFields
      subject={subject}
      description={description}
      onSubjectChange={setSubject}
      onDescriptionChange={setDescription}
    />
  );

  if (!isSequential) {
    return (
      <EditorRoot>
        <ApproverSelect
          label="Approvers"
          showLabel
          value={steps[0]?.approvers ?? []}
          placeholder="Add approvers"
          onChange={setApprovers}
        />

        {messageFields}
      </EditorRoot>
    );
  }

  const multiStep = steps.length > 1;

  return (
    <EditorRoot>
      <StepList>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          return (
            <StepItem key={step.id}>
              <StepContent $spaced={multiStep && !isLast}>
                {multiStep && (
                  <StepHeaderRow>
                    <StepTitle tag="h3">Step {index + 1} approvers</StepTitle>
                    <StepCaption forwardedAs="span">
                      {index === 0
                        ? "When the change is submitted."
                        : "After the previous step is approved."}
                    </StepCaption>
                  </StepHeaderRow>
                )}
                <StepBody>
                  <StepField>
                    <ApproverSelect
                      label={
                        multiStep
                          ? `Approvers for step ${index + 1}`
                          : "Approvers"
                      }
                      showLabel={!multiStep}
                      value={step.approvers}
                      placeholder="Add approvers for this step"
                      onChange={(approvers) =>
                        setStepApprovers(step.id, approvers)
                      }
                    />
                  </StepField>
                  {multiStep && (
                    <StepRemove
                      isBasic
                      size="small"
                      aria-label={`Remove step ${index + 1}`}
                      onClick={() => removeStep(step.id)}
                    >
                      <TrashIcon aria-hidden="true" />
                    </StepRemove>
                  )}
                </StepBody>
              </StepContent>
            </StepItem>
          );
        })}
      </StepList>

      <AddStepButton onClick={addStep}>Add step</AddStepButton>

      {messageFields}
    </EditorRoot>
  );
}
