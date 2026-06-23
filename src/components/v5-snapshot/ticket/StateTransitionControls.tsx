import styled from 'styled-components';
import { Button, IconButton, SplitButton } from '@zendeskgarden/react-buttons';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import { PALETTE } from '@zendeskgarden/react-theming';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';

const Container = styled.div`
  background: white;
  border-top: 1px solid #d8dcde;
  padding: 14px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
  position: relative;
  z-index: 1000;
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const StatusLabel = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
`;

const StatusValue = styled.span`
  font-weight: 600;
  color: ${PALETTE.grey[800]};
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  position: relative;
  z-index: 100;
`;

type ChangeStatus = 'Draft' | 'Review' | 'Scheduled' | 'Implementation' | 'Rollback' | 'Complete' | 'Cancelled';

interface StateTransitionControlsProps {
  status?: ChangeStatus;
  onTransition?: (newStatus: string) => void;
}

export default function StateTransitionControls({
  status = 'Review',
  onTransition
}: StateTransitionControlsProps) {
  const renderActionsForStatus = () => {
    switch (status) {
      case 'Draft':
        return (
          <>
            <Button onClick={() => onTransition?.('save')}>Save Draft</Button>
            <Button isPrimary onClick={() => onTransition?.('submit')}>
              Submit for Review
            </Button>
          </>
        );
      case 'Review':
        return (
          <SplitButton isPill={false}>
            <Button isPrimary onClick={() => onTransition?.('approve')}>
              Promote to scheduled
            </Button>
            <Menu
              button={props => (
                <IconButton {...props} isPrimary isPill={false} aria-label="More actions">
                  <ChevronDownIcon />
                </IconButton>
              )}
              placement="top-end"
              zIndex={10000}
            >
              <Item value="request-changes" onClick={() => onTransition?.('request-changes')}>Request changes</Item>
              <Item value="reject" type="danger" onClick={() => onTransition?.('reject')}>Reject</Item>
            </Menu>
          </SplitButton>
        );
      case 'Scheduled':
        return (
          <>
            <Button onClick={() => onTransition?.('reschedule')}>
              Reschedule
            </Button>
            <Button isDanger onClick={() => onTransition?.('cancel')}>
              Cancel change
            </Button>
            <Button isPrimary onClick={() => onTransition?.('begin')}>
              Start implementation
            </Button>
          </>
        );
      case 'Implementation':
        return (
          <>
            <Button isDanger onClick={() => onTransition?.('rollback')}>
              Initiate rollback
            </Button>
            <Button isPrimary onClick={() => onTransition?.('complete')}>
              Complete change
            </Button>
          </>
        );
      case 'Rollback':
        return (
          <>
            <Button onClick={() => onTransition?.('document')}>
              Document Incident
            </Button>
            <Button isPrimary onClick={() => onTransition?.('close')}>
              Close Change
            </Button>
          </>
        );
      case 'Complete':
        return (
          <>
            <Button onClick={() => onTransition?.('reopen')}>
              Reopen
            </Button>
            <Button isPrimary onClick={() => onTransition?.('verify')}>
              Verify Success
            </Button>
          </>
        );
      case 'Cancelled':
        return (
          <Button onClick={() => onTransition?.('reopen')}>
            Reopen Change
          </Button>
        );
      default:
        return <Button>View Details</Button>;
    }
  };

  return (
    <Container>
      <LeftSection>
        <StatusLabel>
          Current Status: <StatusValue>{status}</StatusValue>
        </StatusLabel>
      </LeftSection>
      <Actions>{renderActionsForStatus()}</Actions>
    </Container>
  );
}
