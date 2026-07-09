import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  Button,
  Combobox,
  ComboboxField as ComboField,
  Field,
  Input,
  Option,
  OptGroup,
  PALETTE,
  Textarea,
} from "@zendesk-ui/react-components";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import ApprovalSummary from "./ApprovalSummary";
import { MOCK_APPROVALS, type ApprovalRequest } from "./approvalsData";
import { ApproverTagContent } from "../ApproverTag";
import { useFitTagCount } from "../useFitTagCount";

const APPROVER_GROUPS = [
  "Change Advisory Board (CAB)",
  "Emergency CAB (ECAB)",
  "Line manager",
  "Security team",
  "Infrastructure team",
];
const APPROVER_USERS = ["Alex Rivera", "Sam Taylor", "Jordan Lee", "Morgan Chen"];

const Container = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: white;
  border-left: 1px solid #d8dcde;
  height: 100%;
`;

// Approver selections render as rounded grey pills with a leading avatar,
// matching the Figma "Parallel approvals" reference used across the prototype.
const ApproverCombobox = styled(Combobox)`
  [data-garden-id='tags.tag_view'] {
    border-radius: 16px;
    padding-left: 4px;
    background: #e9ebed;
    color: #49545c;
    font-weight: 600;
  }
`;

const Header = styled.div`
  padding: 24px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h2`
  font-size: 16px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 20px 20px;
`;

const FormBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

const FormRow = styled.div`
  margin-bottom: 16px;
`;

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const WithdrawRow = styled.div`
  display: flex;
  margin-top: 24px;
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
      "Review the change details, risk assessment, and implementation and rollback plans, then approve to schedule the implementation window.",
  );
  const [approvers, setApprovers] = useState<string[]>(
    savedDraft?.approvers.map((a) => a.name) ?? [],
  );
  // Fit as many approver tags as the combobox width allows, then "+ N more".
  const approverWrapRef = useRef<HTMLDivElement>(null);
  const approverMaxTags = useFitTagCount(approvers, approverWrapRef);

  // The approval draft auto-persists as the form changes, so it's saved along
  // with the rest of the change via the main "Save draft" action — no separate
  // save button needed.
  useEffect(() => {
    if (!isDraft) return;
    onSaveDraft?.({
      approvers: approvers.map((name) => ({
        name,
        isGroup: APPROVER_GROUPS.includes(name),
      })),
      subject,
      description,
    });
  }, [isDraft, approvers, subject, description, onSaveDraft]);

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
                placeholder={
                  approvers.length > 0 ? undefined : "Search users and groups"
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
                      isSelected={approvers.includes(group)}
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
                      isSelected={approvers.includes(user)}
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

  return (
    <Container>
      <Header>
        <Title>Approval requests</Title>
      </Header>
      <Content>
        <ApprovalSummary
          stacked
          hideHeader
          subject={savedDraft?.subject ?? "Approval to proceed with this change"}
          description={
            savedDraft?.description ??
            "Review the change details, risk assessment, and implementation and rollback plans, then approve to schedule the implementation window."
          }
          approvals={approvals}
          onSelectApproval={onSelectApproval}
        />
        {canWithdraw && (
          <WithdrawRow>
            <Button>Withdraw request</Button>
          </WithdrawRow>
        )}
      </Content>
    </Container>
  );
}
