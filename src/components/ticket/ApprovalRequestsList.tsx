import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import {
  Button,
  Combobox,
  ComboboxField as ComboField,
  Field,
  Input,
  MD,
  Option,
  OptGroup,
  Textarea,
  getColor,
} from "@zendesk-ui/react-components";
import UserIcon from "@zendesk-ui/assets/icons/20px/person-fill.svg?react";
import UserGroupIcon from "@zendesk-ui/assets/icons/20px/people-fill.svg?react";
import ApprovalSummary from "./ApprovalSummary";
import { MOCK_APPROVALS, type ApprovalRequest } from "./approvalsData";
import { ApproverTagContent } from "../ApproverTag";
import { useFitTagCount } from "../useFitTagCount";

const APPROVER_GROUPS = [
  "Security Team Review",
];
const APPROVER_USERS = [
  "IT Director Approval",
  "CAB Review",
];
const STEP_1_APPROVERS = [
  "Security Team Review",
  "IT Director Approval",
  "CAB Review",
];
const AVAILABLE_APPROVERS = [...APPROVER_GROUPS, ...APPROVER_USERS];

const Container = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: ${(p) =>
    getColor({ theme: p.theme, variable: "background.default" })};
  border-left: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
  height: 100%;
`;

// Approver selections render as rounded grey pills with a leading avatar,
// matching the Figma "Parallel approvals" reference used across the prototype.
const ApproverCombobox = styled(Combobox)`
  [data-garden-id='tags.tag_view'] {
    border-radius: ${(p) => p.theme.borderRadii.full};
    padding-left: ${(p) => p.theme.space.xxs};
    background: ${(p) =>
      getColor({ theme: p.theme, variable: "background.subtle" })};
    color: ${(p) =>
      getColor({ theme: p.theme, variable: "foreground.default" })};
    font-weight: 600;
  }
`;

const Header = styled.div`
  padding: calc(${(p) => p.theme.space.md} + ${(p) => p.theme.space.xxs})
    ${(p) => p.theme.space.md};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled(MD).attrs({ tag: "h2" })`
  font-size: 16px;
  font-weight: 600;
  color: ${(p) =>
    getColor({ theme: p.theme, variable: "foreground.default" })};
  margin: 0;
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 ${(p) => p.theme.space.md} ${(p) => p.theme.space.md};
`;

const FormBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: ${(p) => p.theme.space.md};
`;

const FormRow = styled.div`
  margin-bottom: calc(
    ${(p) => p.theme.space.sm} + ${(p) => p.theme.space.xxs}
  );
`;

const WithdrawRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: calc(
    ${(p) => p.theme.space.md} + ${(p) => p.theme.space.xxs}
  );
`;

export interface ApprovalDraft {
  approvers: { name: string; isGroup: boolean }[];
  subject: string;
  description: string;
}

interface ApprovalRequestsListProps {
  onSelectApproval: (id: string) => void;
  isDraft?: boolean;
  savedDraft?: ApprovalDraft | null;
  onSaveDraft?: (draft: ApprovalDraft) => void;
  approvals?: ApprovalRequest[];
  // Withdrawing is only possible while approvals are pending. Once the change is
  // scheduled or later, the request can no longer be withdrawn.
  canWithdraw?: boolean;
}

export default function ApprovalRequestsList({
  onSelectApproval,
  isDraft = false,
  savedDraft = null,
  onSaveDraft,
  approvals = MOCK_APPROVALS,
  canWithdraw = true,
}: ApprovalRequestsListProps) {
  const [subject, setSubject] = useState(
    savedDraft?.subject ?? "Approval to proceed with this change",
  );
  const [description, setDescription] = useState(
    savedDraft?.description ??
      "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling.",
  );
  const [approvers, setApprovers] = useState<string[]>(
    savedDraft
      ? savedDraft.approvers
          .map((approver) => approver.name)
          .filter((name) => STEP_1_APPROVERS.includes(name))
      : STEP_1_APPROVERS,
  );
  // Fit as many approver tags as the combobox width allows, then "+ N more".
  const approverWrapRef = useRef<HTMLDivElement>(null);
  const selectedApprovers = useMemo(
    () =>
      approvers.filter((approver) =>
        AVAILABLE_APPROVERS.includes(approver),
      ),
    [approvers],
  );
  const approverMaxTags = useFitTagCount(
    selectedApprovers,
    approverWrapRef,
  );

  // The approval draft auto-persists as the form changes, so it's saved along
  // with the rest of the change via the main "Save draft" action — no separate
  // save button needed.
  useEffect(() => {
    if (!isDraft) return;
    onSaveDraft?.({
      approvers: selectedApprovers.map((name) => ({
        name,
        isGroup: APPROVER_GROUPS.includes(name),
      })),
      subject,
      description,
    });
  }, [isDraft, selectedApprovers, subject, description, onSaveDraft]);

  // In a draft there are no pending approvals yet — show the create form instead
  // of the list, using the same input fields as the create-request wizard.
  if (isDraft) {
    return (
      <Container>
        <Header>
          <Title>Approval requests</Title>
        </Header>
        <FormBody>
          <FormRow>
            <ComboField>
              <ComboField.Label>Approvers *</ComboField.Label>
              <ComboField.Hint>
                Those who approve or deny the request
              </ComboField.Hint>
              <div ref={approverWrapRef} style={{ minWidth: 0 }}>
              <ApproverCombobox
                isAutocomplete
                isMultiselectable
                maxTags={approverMaxTags}
                selectionValue={selectedApprovers}
                placeholder={
                  selectedApprovers.length > 0
                    ? undefined
                    : "Search users and groups"
                }
                onChange={(changes) => {
                  if (changes.selectionValue !== undefined) {
                    const v = changes.selectionValue;
                    setApprovers(Array.isArray(v) ? v : v ? [v] : []);
                  }
                }}
              >
                <OptGroup legend="Groups">
                  {APPROVER_GROUPS.map((group) => (
                    <Option
                      key={group}
                      value={group}
                      isSelected={selectedApprovers.includes(group)}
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
                      isSelected={selectedApprovers.includes(user)}
                      icon={<UserIcon />}
                      tagProps={{ children: <ApproverTagContent name={user} /> }}
                    />
                  ))}
                </OptGroup>
              </ApproverCombobox>
              </div>
            </ComboField>
          </FormRow>
          <FormRow>
            <Field>
              <Field.Label>Subject *</Field.Label>
              <Field.Hint>What you need approved</Field.Hint>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </Field>
          </FormRow>
          <FormRow>
            <Field>
              <Field.Label>Description *</Field.Label>
              <Field.Hint>
                The info the approver needs to make a decision
              </Field.Hint>
              <Textarea
                value={description}
                rows={4}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
          </FormRow>
        </FormBody>
      </Container>
    );
  }

  const subjectText =
    savedDraft?.subject ?? "Approval to proceed with this change";
  const descriptionText =
    savedDraft?.description ??
    "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling.";

  return (
    <Container>
      <Header>
        <Title>Approval requests</Title>
      </Header>
      <Content>
        <>
          <ApprovalSummary
            stacked
            hideHeader
            subject={subjectText}
            description={descriptionText}
            approvals={approvals}
            onSelectApproval={onSelectApproval}
          />
          {canWithdraw && (
            <WithdrawRow>
              <Button>Withdraw request</Button>
            </WithdrawRow>
          )}
        </>
      </Content>
    </Container>
  );
}
