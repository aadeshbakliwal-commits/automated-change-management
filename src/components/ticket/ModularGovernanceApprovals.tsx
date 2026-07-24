import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Tag } from '@zendeskgarden/react-tags';
import UserIcon from '@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react';

const Container = styled.div`
  margin-bottom: 24px;
`;

const Header = styled.h3`
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: ${PALETTE.grey[800]};
`;

const ApprovalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
`;

const ApprovalCard = styled.div<{ status: string }>`
  border: 2px solid ${props =>
    props.status === 'approved' ? PALETTE.green[400] :
    props.status === 'rejected' ? PALETTE.red[400] :
    PALETTE.grey[300]};
  border-radius: 4px;
  padding: 16px;
  background: ${props =>
    props.status === 'approved' ? PALETTE.green[100] :
    props.status === 'rejected' ? PALETTE.red[100] :
    'white'};
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const GroupName = styled.div`
  font-weight: 600;
  font-size: 14px;
  color: ${PALETTE.grey[800]};
`;

const ApproverList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Approver = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
`;

const ApproverInfo = styled.div`
  flex: 1;
`;

const ApproverName = styled.div`
  font-weight: 500;
  color: ${PALETTE.grey[800]};
`;

const ApproverRole = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
`;

// Placeholder data for approval groups
const APPROVAL_GROUPS = [
  {
    name: 'Security Team',
    status: 'pending',
    approvers: [
      { name: 'Alice Chen', role: 'Security Lead' },
      { name: 'Bob Smith', role: 'InfoSec Analyst' }
    ]
  },
  {
    name: 'IT Director',
    status: 'approved',
    approvers: [
      { name: 'Carol Davis', role: 'IT Director' }
    ]
  },
  {
    name: 'CAB (Change Advisory Board)',
    status: 'pending',
    approvers: [
      { name: 'David Lee', role: 'Engineering Manager' },
      { name: 'Emma Wilson', role: 'Operations Lead' }
    ]
  }
];

export default function ModularGovernanceApprovals() {
  return (
    <Container>
      <Header>Approval Groups</Header>
      <ApprovalGrid>
        {APPROVAL_GROUPS.map(group => (
          <ApprovalCard key={group.name} status={group.status}>
            <CardHeader>
              <GroupName>{group.name}</GroupName>
              <Tag
                size="small"
                hue={
                  group.status === 'approved' ? 'green' :
                  group.status === 'rejected' ? 'red' :
                  'grey'
                }
              >
                {group.status === 'approved' ? '✓ Approved' :
                 group.status === 'rejected' ? '✗ Rejected' :
                 'Pending'}
              </Tag>
            </CardHeader>
            <ApproverList>
              {group.approvers.map(approver => (
                <Approver key={approver.name}>
                  <Avatar size="small" backgroundColor="grey">
                    <UserIcon aria-hidden="true" />
                  </Avatar>
                  <ApproverInfo>
                    <ApproverName>{approver.name}</ApproverName>
                    <ApproverRole>{approver.role}</ApproverRole>
                  </ApproverInfo>
                </Approver>
              ))}
            </ApproverList>
          </ApprovalCard>
        ))}
      </ApprovalGrid>
    </Container>
  );
}
