import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Checkbox, Label } from '@zendeskgarden/react-forms';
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

const TaskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const TaskItem = styled.div<{ completed?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid ${props => props.completed ? PALETTE.green[300] : PALETTE.grey[300]};
  border-radius: 4px;
  background: ${props => props.completed ? PALETTE.green[100] : 'white'};
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
`;

const TaskContent = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const TaskDetails = styled.div`
  flex: 1;
`;

const TaskTitle = styled.div<{ completed?: boolean }>`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.completed ? PALETTE.grey[600] : PALETTE.grey[800]};
  text-decoration: ${props => props.completed ? 'line-through' : 'none'};
`;

const TaskMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  margin-top: 4px;
`;

const ExternalLink = styled.a`
  font-size: 12px;
  color: ${PALETTE.blue[600]};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

// Placeholder task data
const TASKS = [
  {
    id: 1,
    title: 'Update database schema',
    assignee: 'Alice Chen',
    completed: true,
    linkedTicket: 'TASK-5678',
    externalLink: 'https://jira.example.com/TASK-5678'
  },
  {
    id: 2,
    title: 'Deploy API changes to staging',
    assignee: 'Bob Smith',
    completed: false,
    linkedTicket: 'TASK-5679'
  },
  {
    id: 3,
    title: 'Run smoke tests and validate',
    assignee: 'Carol Davis',
    completed: false,
    linkedTicket: 'TASK-5680'
  },
  {
    id: 4,
    title: 'Update technical documentation',
    assignee: 'David Lee',
    completed: false,
    linkedTicket: 'TASK-5681'
  },
  {
    id: 5,
    title: 'Configure monitoring alerts',
    assignee: 'Emma Wilson',
    completed: false,
    linkedTicket: 'TASK-5682'
  }
];

export default function ExecutionTaskModule() {
  return (
    <Container>
      <Header>Implementation Tasks</Header>
      <TaskList>
        {TASKS.map(task => (
          <TaskItem key={task.id} completed={task.completed}>
            <Checkbox checked={task.completed}>
              <Label style={{ margin: 0 }}>
                <TaskContent>
                  <TaskDetails>
                    <TaskTitle completed={task.completed}>{task.title}</TaskTitle>
                    <TaskMeta>
                      <Avatar size="extrasmall" backgroundColor="grey">
                        <UserIcon aria-hidden="true" />
                      </Avatar>
                      <span>{task.assignee}</span>
                      {task.linkedTicket && (
                        <>
                          <span>•</span>
                          {task.externalLink ? (
                            <ExternalLink href={task.externalLink} target="_blank" rel="noopener noreferrer">
                              {task.linkedTicket} ↗
                            </ExternalLink>
                          ) : (
                            <Tag size="small">
                              <span>{task.linkedTicket}</span>
                            </Tag>
                          )}
                        </>
                      )}
                    </TaskMeta>
                  </TaskDetails>
                </TaskContent>
              </Label>
            </Checkbox>
          </TaskItem>
        ))}
      </TaskList>
    </Container>
  );
}
