import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: ${PALETTE.grey[100]};
  border-bottom: 1px solid ${PALETTE.grey[300]};
`;

const StatusStep = styled.div<{ isActive?: boolean; isComplete?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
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
  font-size: 14px;
`;

const Chevron = styled.div`
  color: ${PALETTE.grey[400]};
  font-size: 16px;
`;

// Placeholder for 7-step progress: Draft → Review → Scheduled → Implementation → Verification → Closed → Cancelled
const STATUSES = [
  'Draft',
  'Review',
  'Scheduled',
  'Implementation',
  'Verification',
  'Closed'
];

export default function StatusProgressChevron() {
  // Placeholder: current status is "Review"
  const currentStatus = 'Review';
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
