import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Avatar } from '@zendeskgarden/react-avatars';

const Container = styled.div`
  background: white;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 16px;
`;

const Header = styled.h4`
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: ${PALETTE.grey[800]};
`;

const Timeline = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  max-height: 300px;
  overflow-y: auto;
`;

const TimelineItem = styled.div`
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-left: 2px solid ${PALETTE.grey[300]};
  padding-left: 12px;
  position: relative;

  &:before {
    content: '';
    position: absolute;
    left: -5px;
    top: 14px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${PALETTE.blue[400]};
    border: 2px solid white;
  }

  &:first-child {
    padding-top: 0;
  }

  &:last-child {
    border-left-color: transparent;
  }
`;

const ItemContent = styled.div`
  flex: 1;
`;

const ItemTime = styled.div`
  font-size: 11px;
  color: ${PALETTE.grey[600]};
  margin-bottom: 4px;
`;

const ItemAction = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[800]};
  line-height: 1.4;
`;

const ActorName = styled.span`
  font-weight: 600;
`;

// Placeholder audit trail data
const AUDIT_EVENTS = [
  { time: '5 mins ago', actor: 'Saurabh Kumar', action: 'approved for IT Ops' },
  { time: '15 mins ago', actor: 'Carol Davis', action: 'approved as IT Director' },
  { time: '45 mins ago', actor: 'Bob Smith', action: 'completed security scan - no issues found' },
  { time: '1 hour ago', actor: 'Alice Chen', action: 'marked task "Update database schema" as complete' },
  { time: '2 hours ago', actor: 'Riley Green', action: 'submitted change for review' },
  { time: '3 hours ago', actor: 'Riley Green', action: 'created change request CHG-1234' }
];

export default function LiveAuditTrail() {
  return (
    <Container>
      <Header>Live Audit Trail</Header>
      <Timeline>
        {AUDIT_EVENTS.map((event, index) => (
          <TimelineItem key={index}>
            <ItemContent>
              <ItemTime>{event.time}</ItemTime>
              <ItemAction>
                <ActorName>{event.actor}</ActorName> {event.action}
              </ItemAction>
            </ItemContent>
          </TimelineItem>
        ))}
      </Timeline>
    </Container>
  );
}
