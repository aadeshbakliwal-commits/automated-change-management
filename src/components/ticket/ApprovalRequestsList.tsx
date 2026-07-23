import { useCallback } from "react";
import styled from "styled-components";
import { Button, MD, getColor } from "@zendesk-ui/react-components";
import ApprovalSummary from "./ApprovalSummary";
import { MOCK_APPROVALS, type ApprovalRequest } from "./approvalsData";
import {
  ParallelApprovalEditor,
  type ParallelApprovalEditorDraft,
  type ParallelApprovalEditorInitialDraft,
} from "./ParallelApprovalEditor";

const APPROVER_GROUPS = ["Security Team Review", "Infrastructure Team"];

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
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.default" })};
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

const WithdrawRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: calc(${(p) => p.theme.space.md} + ${(p) => p.theme.space.xxs});
`;

export interface ApprovalDraft {
  approvers: { name: string; isGroup: boolean }[];
  steps?: {
    id: string;
    approvers: { name: string; isGroup: boolean }[];
  }[];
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
  const initialEditorDraft: ParallelApprovalEditorInitialDraft | undefined =
    savedDraft
      ? {
          steps:
            savedDraft.steps?.map((step) => ({
              id: step.id,
              approvers: step.approvers.map((approver) => approver.name),
            })) ?? [
              {
                id: "step-1",
                approvers: savedDraft.approvers.map(
                  (approver) => approver.name,
                ),
              },
            ],
          subject: savedDraft.subject,
          description: savedDraft.description,
        }
      : undefined;

  // The editor auto-persists its approvers and message fields with the draft.
  const handleEditorChange = useCallback(
    (draft: ParallelApprovalEditorDraft) => {
      const steps = draft.steps.map((step) => ({
        id: step.id,
        approvers: step.approvers.map((name) => ({
          name,
          isGroup: APPROVER_GROUPS.includes(name),
        })),
      }));

      onSaveDraft?.({
        approvers: steps[0]?.approvers ?? [],
        steps,
        subject: draft.subject,
        description: draft.description,
      });
    },
    [onSaveDraft],
  );

  // In a draft there are no pending approvals yet — show the create form instead
  // of the list, using the same input fields as the create-request wizard.
  if (isDraft) {
    return (
      <Container>
        <Header>
          <Title>Approval requests</Title>
        </Header>
        <FormBody>
          <ParallelApprovalEditor
            initialDraft={initialEditorDraft}
            onChange={handleEditorChange}
          />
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
            stepApproverNames={savedDraft?.steps?.map((step) =>
              step.approvers.map((approver) => approver.name),
            )}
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
