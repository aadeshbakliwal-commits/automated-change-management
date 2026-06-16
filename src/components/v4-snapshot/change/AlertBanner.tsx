import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Notification, Title, Close } from '@zendeskgarden/react-notifications';

const Container = styled.div`
  padding: 16px;
`;

export default function AlertBanner() {
  // Placeholder for Conflict Detection and Emergency alerts
  return (
    <Container>
      <Notification type="warning">
        <Title>Conflict Detection</Title>
        <span>No conflicts detected with other scheduled changes</span>
      </Notification>
    </Container>
  );
}
