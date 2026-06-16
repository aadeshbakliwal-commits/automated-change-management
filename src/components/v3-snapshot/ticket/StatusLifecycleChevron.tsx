import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 20px;
  background: ${PALETTE.grey[100]};
  border-bottom: 1px solid ${PALETTE.grey[300]};
  gap: 12px;
  flex-shrink: 0;
`;

const StatusStep = styled.div<{ isActive?: boolean; isComplete?: boolean }>`
  font-size: 13px;
  padding: 8px 16px;
  border-radius: 4px;
  background: ${props =>
    props.isActive ? PALETTE.blue[100] :
    props.isComplete ? PALETTE.green[100] :
    'transparent'};
  color: ${props =>
    props.isActive ? PALETTE.blue[700] :
    props.isComplete ? PALETTE.green[700] :
    PALETTE.grey[600]};
  font-weight: ${props => props.isActive ? 600 : 400};
  transition: all 0.2s ease;
`;

const Chevron = styled.div`
  color: ${PALETTE.grey[400]};
  font-size: 16px;
`;

const STATUSES = [
  'Draft',
  'Review',
  'Scheduled',
  'Implementation',
  'Rollback',
  'Complete',
  'Cancelled'
];

interface StatusLifecycleChevronProps {
  currentStatus?: string;
}

export default function StatusLifecycleChevron({ currentStatus = 'Review' }: StatusLifecycleChevronProps) {
  const currentIndex = STATUSES.indexOf(currentStatus);

  return (
    <Container>
      {STATUSES.map((status, index) => (
        <>
          <StatusStep
            key={status}
            isActive={index === currentIndex}
            isComplete={index < currentIndex}
          >
            {status}
          </StatusStep>
          {index < STATUSES.length - 1 && <Chevron>›</Chevron>}
        </>
      ))}
    </Container>
  );
}
