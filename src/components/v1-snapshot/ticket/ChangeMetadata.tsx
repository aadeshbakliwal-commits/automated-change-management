import styled from 'styled-components';
import { Tag } from '@zendeskgarden/react-tags';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Accordion } from '@zendeskgarden/react-accordions';
import { PALETTE } from '@zendeskgarden/react-theming';

const PanelContent = styled.div``;

const InfoRow = styled.div`
  display: flex;
  gap: 16px;
  padding: 6px 0;
  font-size: 14px;
`;

const InfoLabel = styled.div`
  color: #5c6970;
  width: 92px;
  flex-shrink: 0;
`;

const InfoValue = styled.div`
  color: #293239;
`;

const PersonValue = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export default function ChangeMetadata() {
  return (
    <Accordion level={4} isExpandable={false}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>Change information</Accordion.Label>
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            <InfoRow>
        <InfoLabel>Title</InfoLabel>
        <InfoValue>Auth Service Upgrade - Q2 2026</InfoValue>
      </InfoRow>

      <InfoRow>
        <InfoLabel>Category</InfoLabel>
        <InfoValue>
          <Tag size="small">
            <span>Standard Change</span>
          </Tag>
        </InfoValue>
      </InfoRow>

      <InfoRow>
        <InfoLabel>Created</InfoLabel>
        <InfoValue>May 10, 2026</InfoValue>
      </InfoRow>

      <InfoRow>
        <InfoLabel>Environment</InfoLabel>
        <InfoValue>Production</InfoValue>
      </InfoRow>

      <InfoRow>
        <InfoLabel>Requester</InfoLabel>
        <PersonValue>
          <Avatar size="extrasmall">
            <img alt="Riley Green" src="https://i.pravatar.cc/24?u=riley" />
          </Avatar>
          <span>Riley Green</span>
        </PersonValue>
      </InfoRow>

      <InfoRow>
        <InfoLabel>Assignee</InfoLabel>
        <PersonValue>
          <Avatar size="extrasmall">
            <img alt="Alex Smith" src="https://i.pravatar.cc/24?u=alex" />
          </Avatar>
          <span>Alex Smith</span>
        </PersonValue>
      </InfoRow>

      <InfoRow>
        <InfoLabel>Affected</InfoLabel>
        <InfoValue>API Gateway, Auth Service</InfoValue>
      </InfoRow>

      <InfoRow>
        <InfoLabel>Downtime</InfoLabel>
        <InfoValue>None (rolling)</InfoValue>
      </InfoRow>
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
