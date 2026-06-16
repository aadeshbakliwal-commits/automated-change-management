import styled from 'styled-components';
import { Notification, Title, Close } from '@zendeskgarden/react-notifications';

const Container = styled.div`
  margin-bottom: 20px;
`;

interface ConflictDetectionBannerProps {
  hasConflict?: boolean;
  conflictMessage?: string;
}

export default function ConflictDetectionBanner({
  hasConflict = false,
  conflictMessage = 'No conflicts detected with other scheduled changes'
}: ConflictDetectionBannerProps) {
  if (!hasConflict) {
    return (
      <Container>
        <Notification type="success">
          <Title>Conflict Detection</Title>
          {conflictMessage}
        </Notification>
      </Container>
    );
  }

  return (
    <Container>
      <Notification type="error">
        <Title>⚠️ Change Conflict Detected</Title>
        {conflictMessage}
        <Close aria-label="Close" />
      </Notification>
    </Container>
  );
}
