import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Tag } from '@zendeskgarden/react-tags';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Accordion } from '@zendeskgarden/react-accordions';
import UserIcon from '@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react';

const Container = styled.div`
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  background: white;
  overflow: hidden;
`;

const Section = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &:last-child {
    border-bottom: none;
  }
`;

const SectionHeader = styled.h4`
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: ${PALETTE.grey[700]};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 12px 20px;
  align-items: start;
`;

const Label = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
  font-weight: 500;
`;

const Value = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[800]};
`;

const PersonValue = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const RiskIndicator = styled.div<{ level: string }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border-radius: 12px;
  background: ${props =>
    props.level === 'high' ? PALETTE.red[100] :
    props.level === 'medium' ? PALETTE.yellow[100] :
    PALETTE.green[100]};
  color: ${props =>
    props.level === 'high' ? PALETTE.red[700] :
    props.level === 'medium' ? PALETTE.yellow[700] :
    PALETTE.green[700]};
  font-weight: 600;
  font-size: 13px;
`;

const RiskScore = styled.span`
  font-size: 16px;
  font-weight: 700;
`;

export default function TechnicalContextPanel() {
  return (
    <Container>
      <Section>
        <SectionHeader>Basic Info</SectionHeader>
        <InfoGrid>
          <Label>Change ID</Label>
          <Value>CHG-1234</Value>

          <Label>Title</Label>
          <Value>Auth Service Upgrade - Q2 2026</Value>

          <Label>Description</Label>
          <Value>
            Upgrading authentication service to support new OAuth 2.1 standards and improve security posture.
            Includes database schema changes and API endpoint updates.
          </Value>

          <Label>Category</Label>
          <Value>
            <Tag size="small">
              <span>Standard</span>
            </Tag>
          </Value>

          <Label>Environment</Label>
          <Value>Production</Value>
        </InfoGrid>
      </Section>

      <Section>
        <SectionHeader>People & Assignment</SectionHeader>
        <InfoGrid>
          <Label>Requester</Label>
          <PersonValue>
            <Avatar size="extrasmall" backgroundColor="grey">
              <UserIcon aria-hidden="true" />
            </Avatar>
            <span>Riley Green</span>
          </PersonValue>

          <Label>Assignee</Label>
          <PersonValue>
            <Avatar size="extrasmall" backgroundColor="grey">
              <UserIcon aria-hidden="true" />
            </Avatar>
            <span>Alex Smith (Support)</span>
          </PersonValue>

          <Label>Implementer</Label>
          <PersonValue>
            <Avatar size="extrasmall" backgroundColor="grey">
              <UserIcon aria-hidden="true" />
            </Avatar>
            <span>Alice Chen (Engineering)</span>
          </PersonValue>

          <Label>Followers</Label>
          <Value>
            <Tag size="small">
              <span>Kim Schmitt</span>
            </Tag>{' '}
            <Tag size="small">
              <span>Ike Rose</span>
            </Tag>
          </Value>
        </InfoGrid>
      </Section>

      <Section>
        <SectionHeader>Risk & Impact</SectionHeader>
        <InfoGrid>
          <Label>Risk Level</Label>
          <Value>
            <RiskIndicator level="low">
              <RiskScore>35</RiskScore> Low Risk
            </RiskIndicator>
          </Value>

          <Label>Impact</Label>
          <Value>Medium - Affects 10,000 users</Value>

          <Label>Affected Systems</Label>
          <Value>API Gateway, Authentication Service, Redis Cache</Value>

          <Label>Downtime</Label>
          <Value>None expected (rolling deployment)</Value>

          <Label>Backout Plan</Label>
          <Value>
            Revert deployment via Jenkins pipeline (api-gateway-rollback).
            Estimated rollback time: 15 minutes.
          </Value>
        </InfoGrid>
      </Section>

      <Section>
        <SectionHeader>Schedule & Timing</SectionHeader>
        <InfoGrid>
          <Label>Planned Start</Label>
          <Value>2026-05-15 02:00 UTC</Value>

          <Label>Planned End</Label>
          <Value>2026-05-15 04:00 UTC</Value>

          <Label>Duration</Label>
          <Value>2 hours</Value>

          <Label>Maintenance Window</Label>
          <Value>
            <Tag size="small" hue="blue">
              <span>Approved - Off-Peak Hours</span>
            </Tag>
          </Value>
        </InfoGrid>
      </Section>
    </Container>
  );
}
