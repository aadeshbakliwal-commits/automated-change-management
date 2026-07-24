import { IconButton } from '@zendeskgarden/react-buttons';
import { Tag } from '@zendeskgarden/react-tags';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Checkbox, Label } from '@zendeskgarden/react-forms';
import { Notification, Title as NotificationTitle } from '@zendeskgarden/react-notifications';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import FilterIcon from '@zendeskgarden/svg-icons/src/16/filter-stroke.svg?react';
import ClockIcon from '@zendeskgarden/svg-icons/src/16/clock-stroke.svg?react';
import OverflowIcon from '@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react';
import UserIcon from '@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  background: white;
  overflow: hidden;
`;

const Header = styled.div`
  border-bottom: 1px solid #d8dcde;
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-shrink: 0;
`;

const HeaderInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #293239;
`;

const Metadata = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
  color: #5c6970;
`;

const Divider = styled.div`
  height: 12px;
  width: 1px;
  background: #d8dcde;
`;

const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #01b15c;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 4px;
`;

const ContentContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
`;

const Section = styled.div`
  margin-bottom: 24px;
`;

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: ${PALETTE.grey[800]};
`;

const ApprovalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 12px;
`;

const ApprovalCard = styled.div`
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 12px;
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
  font-size: 13px;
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
  font-size: 13px;
`;

const TaskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const TaskItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  background: white;
`;

const TaskDetails = styled.div`
  flex: 1;
`;

const TaskTitle = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[800]};
`;

const TaskMeta = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  margin-top: 2px;
`;

const TechnicalSection = styled.div`
  padding: 16px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  background: ${PALETTE.grey[100]};
  font-size: 13px;
  line-height: 1.6;
  color: ${PALETTE.grey[800]};
`;

const APPROVAL_GROUPS = [
  { name: 'Security Team', status: 'pending', approvers: ['Alice Chen', 'Bob Smith'] },
  { name: 'Operations', status: 'approved', approvers: ['Carol Davis'] },
  { name: 'Engineering Lead', status: 'pending', approvers: ['David Lee'] }
];

const TASKS = [
  { id: 1, title: 'Update database schema', assignee: 'Alice Chen', completed: true },
  { id: 2, title: 'Deploy API changes to staging', assignee: 'Bob Smith', completed: false },
  { id: 3, title: 'Run smoke tests', assignee: 'Carol Davis', completed: false },
  { id: 4, title: 'Update documentation', assignee: 'David Lee', completed: false }
];

export default function ConversationArea() {
  return (
    <Container>
      <Header>
        <HeaderInfo>
          <Title>Auth Service Upgrade - Q2 2026</Title>
          <Metadata>
            <Tag size="small" hue="blue">
              <span>In Review</span>
            </Tag>
            <Divider />
            <span>Created 2h ago</span>
            <Divider />
            <StatusIndicator>
              <StatusDot />
              <span>2 of 3 approvals</span>
            </StatusIndicator>
          </Metadata>
        </HeaderInfo>
        <HeaderActions>
          <IconButton aria-label="Filter" size="small">
            <FilterIcon />
          </IconButton>
          <IconButton aria-label="History" size="small">
            <ClockIcon />
          </IconButton>
          <IconButton aria-label="More" size="small">
            <OverflowIcon />
          </IconButton>
        </HeaderActions>
      </Header>

      <ContentContainer>
        <Section>
          <Notification type="warning">
            <NotificationTitle>Conflict Detection</NotificationTitle>
            No conflicts detected with other scheduled changes
          </Notification>
        </Section>

        <Section>
          <SectionTitle>Approval Groups</SectionTitle>
          <ApprovalGrid>
            {APPROVAL_GROUPS.map(group => (
              <ApprovalCard key={group.name}>
                <CardHeader>
                  <GroupName>{group.name}</GroupName>
                  <Tag size="small" hue={group.status === 'approved' ? 'green' : 'grey'}>
                    {group.status === 'approved' ? 'Approved' : 'Pending'}
                  </Tag>
                </CardHeader>
                <ApproverList>
                  {group.approvers.map(approver => (
                    <Approver key={approver}>
                      <Avatar size="extrasmall" backgroundColor="grey">
                        <UserIcon aria-hidden="true" />
                      </Avatar>
                      <span>{approver}</span>
                    </Approver>
                  ))}
                </ApproverList>
              </ApprovalCard>
            ))}
          </ApprovalGrid>
        </Section>

        <Section>
          <SectionTitle>Implementation Tasks</SectionTitle>
          <TaskList>
            {TASKS.map(task => (
              <TaskItem key={task.id}>
                <Checkbox checked={task.completed}>
                  <Label style={{ margin: 0 }}>
                    <TaskDetails>
                      <TaskTitle>{task.title}</TaskTitle>
                      <TaskMeta>Assigned to {task.assignee}</TaskMeta>
                    </TaskDetails>
                  </Label>
                </Checkbox>
              </TaskItem>
            ))}
          </TaskList>
        </Section>

        <Section>
          <SectionTitle>Technical Details</SectionTitle>
          <TechnicalSection>
            <strong>Impact Assessment:</strong><br />
            Affected Systems: API Gateway, Authentication Service<br />
            Expected Downtime: None (rolling deployment)<br />
            User Impact: No visible impact expected<br /><br />
            <strong>Backout Plan:</strong><br />
            Revert via Jenkins pipeline (api-gateway-rollback)<br />
            Estimated Rollback Time: 15 minutes
          </TechnicalSection>
        </Section>
      </ContentContainer>
    </Container>
  );
}
