import { useState } from 'react';
import styled from 'styled-components';
import { IconButton } from '@zendeskgarden/react-buttons';
import CircleIcon from '@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react';
import CheckCircleFillIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';

const Container = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: white;
  border-left: 1px solid #d8dcde;
  padding: 20px;
`;

const Header = styled.div`
  padding-bottom: 12px;
`;

const Title = styled.h2`
  margin: 0 0 2px 0;
  font-weight: 600;
  font-size: 14px;
  color: #2f3941;
`;

const Subtitle = styled.div`
  color: #68737d;
  margin: 0;
  font-size: 12px;
`;

const TasksList = styled.div`
  overflow: visible;
`;

const TaskItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 4px;
  padding: 8px 0;
  overflow: visible;
`;

const TaskIconWrapper = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  height: 20px;
`;

const TaskContent = styled.div`
  flex: 1;
`;

const TaskTitle = styled.div<{ completed: boolean }>`
  margin: 0 0 2px 0;
  font-weight: 600;
  color: #2f3941;
  font-size: 14px;
  line-height: 20px;
  text-decoration: ${props => props.completed ? 'line-through' : 'none'};
`;

const TaskDescription = styled.div`
  color: #68737d;
  font-size: 12px;
  line-height: 1.5;
  margin: 0;
`;

const LinkText = styled.span`
  text-decoration: underline;
  color: #1f73b7;
  cursor: pointer;
`;

interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
}

export default function TasksPanel() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 1,
      title: 'Verify signed offer letter & contract',
      description: 'Ensure the employee has signed and returned all required documents before proceeding.',
      completed: false
    },
    {
      id: 2,
      title: 'Initiate background check',
      description: 'Submit the background check request and verify employment eligibility before onboarding. Ensure you select the right verification package.',
      completed: false
    },
    {
      id: 3,
      title: 'Confirm employee ID & badge setup',
      description: 'Coordinate the creation of the employee\'s ID card, security badge, and office access if applicable.',
      completed: false
    },
    {
      id: 4,
      title: 'Schedule introductory meeting with cross-functional onboarding stakeholders',
      description: 'Coordinate a 30-minute sync between the new hire and stakeholders from IT, HR, and Facilities to provide context on tools, policies, and workspace logistics. Include calendar invites and prep materials ahead of the meeting.',
      completed: false
    }
  ]);

  const toggleTask = (taskId: number) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const renderDescription = (text: string) => {
    const parts = text.split('required documents');
    if (parts.length > 1) {
      return (
        <>
          {parts[0]}
          <LinkText>required documents</LinkText>
          {parts[1]}
        </>
      );
    }
    return text;
  };

  return (
    <Container>
      <Header>
        <Title>Onboarding checklist</Title>
        <Subtitle>Complete HR, IT, and payroll setup for new employees.</Subtitle>
      </Header>

      <TasksList>
        {tasks.map((task) => (
          <TaskItem key={task.id}>
            <TaskIconWrapper>
              <IconButton
                isBasic
                size="small"
                onClick={() => toggleTask(task.id)}
                aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
              >
                {task.completed ? <CheckCircleFillIcon /> : <CircleIcon />}
              </IconButton>
            </TaskIconWrapper>
            <TaskContent>
              <TaskTitle completed={task.completed}>{task.title}</TaskTitle>
              <TaskDescription>
                {renderDescription(task.description)}
              </TaskDescription>
            </TaskContent>
          </TaskItem>
        ))}
      </TasksList>
    </Container>
  );
}
