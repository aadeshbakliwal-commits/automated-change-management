import { useState } from "react";
import styled from "styled-components";
import {
  Avatar,
  Button,
  Field,
  IconButton,
  MD,
  PALETTE,
  SM,
  Textarea,
} from "@zendesk-ui/react-components";
import ChevronLeftIcon from "@zendeskgarden/svg-icons/src/16/chevron-left-stroke.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import ChevronDownIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import { useSidePanelWidth } from "./sidePanelWidth";
import { APPROVALS_PANEL_ID } from "./panelIds";

const Container = styled.div<{ $inline?: boolean; $width: number }>`
  display: flex;
  flex-direction: column;
  ${(p) =>
    p.$inline
      ? ""
      : `
    width: ${p.$width}px;
    flex-shrink: 0;
    background: white;
    border-left: 1px solid #d8dcde;
    height: 100%;
  `}
`;

const Content = styled.div<{ $inline?: boolean }>`
  flex: 1;
  overflow-y: ${(p) => (p.$inline ? "visible" : "auto")};
  padding: ${(p) => (p.$inline ? "0" : "16px 20px")};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;

const Title = styled.h2`
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const Summary = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin-bottom: 20px;
`;

const Description = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin-bottom: 20px;
`;

const ShowMoreButton = styled(Button).attrs({ isBasic: true, size: "small" })`
  margin-bottom: 20px;
`;

const MetadataSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
`;

const MetadataRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const MetadataLabel = styled(MD)`
  color: ${PALETTE.grey[700]};
  flex: 0 0 96px;
`;

const MetadataValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
`;

const CommentsSection = styled.div`
  border-top: 1px solid ${PALETTE.grey[300]};
  margin-left: -20px;
  margin-right: -20px;
  padding: 16px 20px 0 20px;
`;

const CommentsHeader = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin-bottom: 16px;
`;

const CommentsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Comment = styled.div`
  display: flex;
  gap: 12px;
`;

const CommentContent = styled.div`
  flex: 1;
`;

const CommentMeta = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
`;

const CommentAuthor = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const CommentTime = styled(SM)`
  color: ${PALETTE.grey[700]};
`;

const CommentText = styled(MD)`
  color: ${PALETTE.grey[700]};
`;

const CommentInput = styled.div`
  display: flex;
  gap: 12px;
`;

// Status pill matching the parallel-approvals tokens (same as ApprovalSummary).
const StatusPill = styled.span<{ $approved: boolean }>`
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  white-space: nowrap;
  ${(p) =>
    p.$approved
      ? "background: #ddf0c9; color: #25390f;"
      : "background: #e4eaf6; color: #1f335a;"}
`;

interface ApprovalRequestPanelProps {
  onClose: () => void;
  approvalId?: string;
  // Label shown next to the back button (e.g. "Comments" when drilled in from a
  // comment). Defaults to "Approval request".
  backLabel?: string;
  forceApproved?: boolean;
  // Rendered inside the pinned Details widget rather than as a side panel.
  inline?: boolean;
}

const APPROVAL_DATA: Record<
  string,
  {
    title: string;
    description: string;
    approver: string;
    status: string;
    date: string;
    isGroup: boolean;
  }
> = {
  "1": {
    title: "Security Team Review",
    description: "Security assessment for OAuth 2.0 implementation",
    approver: "Security Team",
    status: "pending",
    date: "Dec 20, 2025",
    isGroup: true,
  },
  "2": {
    title: "IT Director Approval",
    description: "Infrastructure capacity and resource allocation",
    approver: "Carol Davis",
    status: "approved",
    date: "Dec 18, 2025",
    isGroup: false,
  },
  "3": {
    title: "CAB Review",
    description: "Change Advisory Board impact assessment",
    approver: "David Lee",
    status: "pending",
    date: "Dec 21, 2025",
    isGroup: false,
  },
  "4": {
    title: "Infrastructure Team",
    description: "Deployment window and capacity review",
    approver: "Infrastructure Team",
    status: "pending",
    date: "Dec 19, 2025",
    isGroup: true,
  },
  "5": {
    title: "Line Manager",
    description: "Business justification and budget sign-off",
    approver: "Priya Patel",
    status: "approved",
    date: "Dec 17, 2025",
    isGroup: false,
  },
};

export default function ApprovalRequestPanel({
  onClose,
  approvalId,
  backLabel,
  forceApproved = false,
  inline = false,
}: ApprovalRequestPanelProps) {
  const sidePanelWidth = useSidePanelWidth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [comment, setComment] = useState("");

  // When the panel is drilled into from a comment thread, hide the share link
  // and withdraw action — those belong to the standalone approval view.
  const inComments = backLabel === "Comments";

  const approval = approvalId ? APPROVAL_DATA[approvalId] : APPROVAL_DATA["1"];
  const effectiveStatus = forceApproved ? "approved" : approval.status;

  const comments = [
    {
      id: 1,
      author: "Morgan Example",
      time: "Apr 11 at 5:32 AM",
      text: "hello",
    },
    {
      id: 2,
      author: "Morgan Example",
      time: "Apr 11 at 5:32 AM",
      text: "test test",
    },
  ];

  return (
    <Container
      // Inline, the card body is the approval; only the side panel is the
      // thing the Details card's disclosure opens.
      id={inline ? undefined : APPROVALS_PANEL_ID}
      $inline={inline}
      $width={sidePanelWidth}
    >
      <Content $inline={inline}>
        <Header>
          <IconButton
            isBasic
            size="small"
            aria-label={`Back to ${backLabel ?? "approval requests"}`}
            onClick={onClose}
          >
            <ChevronLeftIcon />
          </IconButton>
          <Title>{backLabel ?? "Approval request"}</Title>
          {!inComments && (
            <IconButton isBasic size="small" aria-label="Copy link">
              <LinkIcon />
            </IconButton>
          )}
        </Header>

        <MD
          style={{
            fontWeight: 600,
            color: PALETTE.grey[900],
            marginBottom: "8px",
          }}
        >
          {approval.title}
        </MD>

        <Summary>{approval.description}</Summary>

        <MetadataSection>
          <MetadataRow>
            <MetadataLabel>Sent by</MetadataLabel>
            <MetadataValue>Morgan Example</MetadataValue>
          </MetadataRow>

          <MetadataRow>
            <MetadataLabel>
              {effectiveStatus === "approved" ? "Approved on" : "Sent on"}
            </MetadataLabel>
            <MetadataValue>{approval.date}</MetadataValue>
          </MetadataRow>

          <MetadataRow>
            <MetadataLabel>Approver</MetadataLabel>
            <MetadataValue>
              <Avatar size="extraextrasmall" backgroundColor="grey">
                {approval.isGroup ? <UserGroupIcon /> : <UserIcon />}
              </Avatar>
              <span>{approval.approver}</span>
            </MetadataValue>
          </MetadataRow>

          <MetadataRow>
            <MetadataLabel>Status</MetadataLabel>
            <MetadataValue>
              <StatusPill $approved={effectiveStatus === "approved"}>
                {effectiveStatus === "approved" ? "Approved" : "Pending"}
              </StatusPill>
            </MetadataValue>
          </MetadataRow>
        </MetadataSection>

        <CommentsSection>
          <CommentsHeader>Comments</CommentsHeader>

          <CommentsList>
            {comments.map((c) => (
              <Comment key={c.id}>
                <Avatar size="small" backgroundColor="grey">
                  <Avatar.Text>
                    {c.author
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </Avatar.Text>
                </Avatar>
                <CommentContent>
                  <CommentMeta>
                    <CommentAuthor>{c.author}</CommentAuthor>
                    <CommentTime>{c.time}</CommentTime>
                  </CommentMeta>
                  <CommentText>{c.text}</CommentText>
                </CommentContent>
              </Comment>
            ))}

            <CommentInput>
              <Avatar size="small" backgroundColor="grey">
                <Avatar.Text>DT</Avatar.Text>
              </Avatar>
              <Field style={{ flex: 1 }}>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Enter a comment to ask for additional information about this approval request"
                  minRows={2}
                />
              </Field>
            </CommentInput>
          </CommentsList>
        </CommentsSection>
      </Content>
    </Container>
  );
}
