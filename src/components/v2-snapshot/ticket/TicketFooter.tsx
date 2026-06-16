import { Button } from '@zendeskgarden/react-buttons';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const Container = styled.div`
  background: white;
  border-top: 1px solid #d8dcde;
  padding: 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusLabel = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

type ChangeStatus = 'Draft' | 'Review' | 'Scheduled' | 'Implementation' | 'Verification' | 'Closed';

interface TicketFooterProps {
  status?: ChangeStatus;
}

export default function TicketFooter({ status = 'Review' }: TicketFooterProps) {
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
      <LeftSection>
        <StatusLabel>Current Status: <strong>{status}</strong></StatusLabel>
      </LeftSection>
      <Actions>{renderActionsForStatus()}</Actions>
    </Container>
  );
}
