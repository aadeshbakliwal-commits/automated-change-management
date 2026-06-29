import styled from "styled-components";
import { Accordion, Avatar, PALETTE, Tag } from "@zendesk-ui/react-components";

const PanelContent = styled.div`
  padding-bottom: 20px;
`;

const CommentList = styled.div`
  display: flex;
  flex-direction: column;
`;

const Comment = styled.div`
  padding: 10px 0;
  border-bottom: 1px solid #e8eaec;

  &:last-child {
    border-bottom: none;
  }
`;

const CommentHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
`;

const CommentAuthor = styled.span`
  font-weight: 600;
  font-size: 13px;
  color: #293239;
`;

const CommentTime = styled.span`
  font-size: 12px;
  color: #5c6970;
`;

const CommentText = styled.div`
  font-size: 13px;
  color: #293239;
  line-height: 1.5;
  margin-left: 32px;
`;

// Placeholder conversation data
const COMMENTS = [
  {
    id: 1,
    author: "Alice Chen",
    role: "Engineering",
    time: "2h ago",
    text: "Started working on the database migration. Schema changes are tested in dev environment and ready for staging deployment.",
  },
  {
    id: 2,
    author: "Bob Smith",
    role: "Security",
    time: "1h ago",
    text: "Security scan completed successfully. No vulnerabilities detected in the new authentication endpoints. Approval granted from security team.",
  },
  {
    id: 3,
    author: "Carol Davis",
    role: "IT Director",
    time: "45m ago",
    text: "Reviewed the impact assessment and backout plan. Timing looks good for off-peak deployment. Approved from IT leadership.",
  },
  {
    id: 4,
    author: "David Lee",
    role: "Engineering Manager",
    time: "30m ago",
    text: "Staging environment is ready for deployment testing. All monitoring dashboards are configured and alerting is active.",
  },
  {
    id: 5,
    author: "Riley Green",
    role: "Requester",
    time: "15m ago",
    text: "Thanks everyone for the quick turnaround. Looking forward to getting this deployed on schedule.",
  },
];

export default function SupplementalConversation() {
  return (
    <Accordion level={4} isExpandable={false}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>Conversation</Accordion.Label>
          <Tag size="small">
            <span>{COMMENTS.length} comments</span>
          </Tag>
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            <CommentList>
              {COMMENTS.map((comment) => (
                <Comment key={comment.id}>
                  <CommentHeader>
                    <Avatar size="extrasmall">
                      <img
                        alt={comment.author}
                        src={`https://i.pravatar.cc/24?u=${comment.author}`}
                      />
                    </Avatar>
                    <CommentAuthor>{comment.author}</CommentAuthor>
                    <CommentTime>• {comment.time}</CommentTime>
                  </CommentHeader>
                  <CommentText>{comment.text}</CommentText>
                </Comment>
              ))}
            </CommentList>
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
