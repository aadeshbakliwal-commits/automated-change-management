import styled from "styled-components";
import {
  Avatar,
  IconButton,
  MD,
  PALETTE,
  SM,
  Tag,
} from "@zendesk-ui/react-components";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import PlusIcon from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react";

const Container = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: white;
  border-left: 1px solid #d8dcde;
  height: 100%;
`;

const Header = styled.div`
  padding: 16px 20px;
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
`;

const ApprovalItem = styled.div`
  padding: 16px 20px;
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: background-color 0.15s;

  &:hover {
    background-color: ${PALETTE.grey[100]};
  }
`;

const ApprovalContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const ApprovalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 4px;
  gap: 8px;
`;

const ApprovalTitle = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
`;

const ApprovalDate = styled(SM)`
  color: ${PALETTE.grey[700]};
  white-space: nowrap;
`;

const ApprovalDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

interface ApprovalRequest {
  id: string;
  title: string;
  description: string;
  date: string;
  status: "pending" | "withdrawn" | "approved" | "rejected";
  isGroup?: boolean;
}

interface ApprovalRequestsListProps {
  onSelectApproval: (id: string) => void;
}

const MOCK_APPROVALS: ApprovalRequest[] = [
  {
    id: "1",
    title: "Security Team Review",
    description: "Security assessment for OAuth 2.0 implementation",
    date: "Dec 20, 2025",
    status: "pending",
    isGroup: true,
  },
  {
    id: "2",
    title: "IT Director Approval",
    description: "Infrastructure capacity and resource allocation",
    date: "Dec 18, 2025",
    status: "approved",
    isGroup: false,
  },
  {
    id: "3",
    title: "CAB Review",
    description: "Change Advisory Board impact assessment",
    date: "Dec 21, 2025",
    status: "pending",
    isGroup: false,
  },
];

export default function ApprovalRequestsList({
  onSelectApproval,
}: ApprovalRequestsListProps) {
  return (
    <Container>
      <Header>
        <Title>Approval requests</Title>
        <IconButton isBasic size="small">
          <PlusIcon />
        </IconButton>
      </Header>
      <Content>
        {MOCK_APPROVALS.map((approval) => (
          <ApprovalItem
            key={approval.id}
            onClick={() => onSelectApproval(approval.id)}
          >
            <Avatar size="small" backgroundColor="grey">
              {approval.isGroup ? <UserGroupIcon /> : <UserIcon />}
            </Avatar>
            <ApprovalContent>
              <ApprovalHeader>
                <ApprovalTitle>{approval.title}</ApprovalTitle>
                <ApprovalDate>{approval.date}</ApprovalDate>
              </ApprovalHeader>
              <ApprovalDescription>{approval.description}</ApprovalDescription>
              <Tag
                hue={
                  approval.status === "pending"
                    ? "blue"
                    : approval.status === "approved"
                      ? "green"
                      : "grey"
                }
              >
                <span>
                  {approval.status === "pending"
                    ? "Decision pending"
                    : approval.status === "approved"
                      ? "Approved"
                      : "Withdrawn"}
                </span>
              </Tag>
            </ApprovalContent>
          </ApprovalItem>
        ))}
      </Content>
    </Container>
  );
}
