import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button } from '@zendeskgarden/react-buttons';

const Container = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-top: 1px solid ${PALETTE.grey[300]};
`;

const LeftActions = styled.div`
  display: flex;
  gap: 12px;
`;

const RightActions = styled.div`
  display: flex;
  gap: 12px;
`;

const StateLabel = styled.div`
  font-size: 14px;
  color: ${PALETTE.grey[600]};
  display: flex;
  align-items: center;
`;

// State machine determines which buttons to show
type ChangeStatus = 'Draft' | 'Review' | 'Scheduled' | 'Implementation' | 'Verification' | 'Closed';

interface ActionControlBarProps {
  status?: ChangeStatus;
}

export default function ActionControlBar({ status = 'Review' }: ActionControlBarProps) {
  const renderActionsForStatus = () => {
    switch (status) {
      case 'Draft':
        return (
          <>
            <Button>Save Draft</Button>
            <Button isPrimary>Submit for Review</Button>
          </>
        );
      case 'Review':
        return (
          <>
            <Button isDanger>Reject</Button>
            <Button>Request Changes</Button>
            <Button isPrimary>Approve</Button>
          </>
        );
      case 'Scheduled':
        return (
          <>
            <Button>Reschedule</Button>
            <Button isDanger>Cancel Change</Button>
            <Button isPrimary>Begin Implementation</Button>
          </>
        );
      case 'Implementation':
        return (
          <>
            <Button isDanger>Rollback</Button>
            <Button isPrimary>Mark Complete</Button>
          </>
        );
      case 'Verification':
        return (
          <>
            <Button>Report Issue</Button>
            <Button isPrimary>Verify Success</Button>
          </>
        );
      default:
        return <Button>View Details</Button>;
    }
  };

  return (
    <Container>
      <LeftActions>
        <StateLabel>Current Status: <strong>{status}</strong></StateLabel>
      </LeftActions>
      <RightActions>{renderActionsForStatus()}</RightActions>
    </Container>
  );
}
