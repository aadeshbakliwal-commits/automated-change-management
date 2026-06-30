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

const NoActions = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
`;

// Canonical change-record states. Older callers may still pass legacy values
// (e.g. "Review", "Complete"), so those are normalized below.
type ChangeStatus =
  | 'Draft'
  | 'Pending approval'
  | 'Scheduled'
  | 'Implementation'
  | 'Completed'
  | 'Cancelled'
  | 'Rolled back';

type Tone = 'primary' | 'danger' | 'default';

type Transition = { label: string; to: ChangeStatus; tone: Tone };

// State machine: each state only exposes its valid next immediate steps.
const TRANSITIONS: Record<ChangeStatus, Transition[]> = {
  Draft: [
    { label: 'Cancel', to: 'Cancelled', tone: 'danger' },
    { label: 'Submit for approval', to: 'Pending approval', tone: 'primary' },
  ],
  'Pending approval': [
    { label: 'Cancel', to: 'Cancelled', tone: 'danger' },
    { label: 'Approve & schedule', to: 'Scheduled', tone: 'primary' },
  ],
  Scheduled: [
    { label: 'Roll back', to: 'Rolled back', tone: 'default' },
    { label: 'Cancel', to: 'Cancelled', tone: 'danger' },
    { label: 'Complete', to: 'Completed', tone: 'primary' },
  ],
  Implementation: [
    { label: 'Roll back', to: 'Rolled back', tone: 'default' },
    { label: 'Complete', to: 'Completed', tone: 'primary' },
  ],
  Completed: [],
  Cancelled: [],
  'Rolled back': [],
};

const LEGACY_STATUS: Record<string, ChangeStatus> = {
  Review: 'Pending approval',
  Complete: 'Completed',
  Closed: 'Completed',
  Verification: 'Implementation',
  Rollback: 'Rolled back',
};

const normalizeStatus = (status: string): ChangeStatus =>
  (LEGACY_STATUS[status] ?? (status as ChangeStatus));

interface ActionControlBarProps {
  status?: string;
  onTransition?: (newStatus: ChangeStatus) => void;
}

export default function ActionControlBar({ status = 'Draft', onTransition }: ActionControlBarProps) {
  const current = normalizeStatus(status);
  const transitions = TRANSITIONS[current] ?? [];

  return (
    <Container>
      <LeftActions>
        <StateLabel>
          Current Status: <strong>&nbsp;{current}</strong>
        </StateLabel>
      </LeftActions>
      <RightActions>
        {transitions.length === 0 ? (
          <NoActions>No further actions — this change is in a final state.</NoActions>
        ) : (
          transitions.map((transition) => (
            <Button
              key={transition.to}
              isPrimary={transition.tone === 'primary'}
              isDanger={transition.tone === 'danger'}
              onClick={() => onTransition?.(transition.to)}
            >
              {transition.label}
            </Button>
          ))
        )}
      </RightActions>
    </Container>
  );
}
