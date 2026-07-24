import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Tag } from '@zendeskgarden/react-tags';
import UserIcon from '@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react';

const Container = styled.div`
  padding: 16px;
  background: white;
`;

const Header = styled.div`
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 16px;
  color: ${PALETTE.grey[800]};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
`;

const ApprovalCard = styled.div`
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 16px;
  background: ${PALETTE.grey[100]};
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
  gap: 8px;
`;

const Approver = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

// Placeholder data for parallel approval groups
const APPROVAL_GROUPS = [
  { name: 'Security Team', status: 'pending', approvers: ['Alice Chen', 'Bob Smith'] },
  { name: 'Operations', status: 'approved', approvers: ['Carol Davis'] },
  { name: 'Engineering Lead', status: 'pending', approvers: ['David Lee'] }
];

export default function ParallelApprovalGrid() {
  return (
    <Container>
      <Header>Approval Groups</Header>
      <Grid>
        {APPROVAL_GROUPS.map(group => (
          <ApprovalCard key={group.name}>
            <CardHeader>
              <GroupName>{group.name}</GroupName>
              <Tag hue={group.status === 'approved' ? 'green' : 'grey'}>
                {group.status === 'approved' ? 'Approved' : 'Pending'}
              </Tag>
            </CardHeader>
            <ApproverList>
              {group.approvers.map(approver => (
                <Approver key={approver}>
                  <Avatar size="small" backgroundColor="grey">
                    <UserIcon aria-hidden="true" />
                  </Avatar>
                  <span>{approver}</span>
                </Approver>
              ))}
            </ApproverList>
          </ApprovalCard>
        ))}
      </Grid>
    </Container>
  );
}
