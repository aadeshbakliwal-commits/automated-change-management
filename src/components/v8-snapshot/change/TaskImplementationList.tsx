import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Checkbox, Label } from '@zendeskgarden/react-forms';
import CheckIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';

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

const TaskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const TaskItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  background: ${PALETTE.grey[100]};
`;

const TaskDetails = styled.div`
  flex: 1;
`;

const TaskTitle = styled.div`
  font-weight: 500;
  font-size: 14px;
  color: ${PALETTE.grey[800]};
`;

const TaskMeta = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  margin-top: 4px;
`;

// Placeholder data for implementation tasks/sub-tickets
const TASKS = [
  { id: 1, title: 'Update database schema', assignee: 'Alice Chen', completed: true },
  { id: 2, title: 'Deploy API changes to staging', assignee: 'Bob Smith', completed: false },
  { id: 3, title: 'Run smoke tests', assignee: 'Carol Davis', completed: false },
  { id: 4, title: 'Update documentation', assignee: 'David Lee', completed: false }
];

export default function TaskImplementationList() {
  return (
    <Container>
      <Header>Implementation Tasks</Header>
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
    </Container>
  );
}
