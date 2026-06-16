import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Tag } from '@zendeskgarden/react-tags';
import { Accordion } from '@zendeskgarden/react-accordions';

const PanelContent = styled.div``;

const InfoRow = styled.div`
  display: flex;
  gap: 16px;
  padding: 6px 0;
  font-size: 14px;
`;

const Label = styled.div`
  color: #5c6970;
  width: 92px;
  flex-shrink: 0;
`;

const Value = styled.div`
  color: #293239;
`;

const ConflictStatus = styled.div<{ hasConflict: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  margin-top: 12px;
  border-radius: 4px;
  background: ${props => props.hasConflict ? PALETTE.red[100] : PALETTE.green[100]};
  border: 1px solid ${props => props.hasConflict ? PALETTE.red[300] : PALETTE.green[300]};
  color: ${props => props.hasConflict ? PALETTE.red[700] : PALETTE.green[700]};
  font-size: 13px;
  font-weight: 600;
`;

const ConflictIcon = styled.span`
  font-size: 16px;
`;

interface ScheduleGateProps {
  hasConflict?: boolean;
}

export default function ScheduleGate({ hasConflict = false }: ScheduleGateProps) {
  return (
    <Accordion level={4} isExpandable={false}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>Schedule gate</Accordion.Label>
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            <InfoRow>
        <Label>Planned start</Label>
        <Value>2026-05-15 02:00 UTC</Value>
      </InfoRow>

      <InfoRow>
        <Label>Planned end</Label>
        <Value>2026-05-15 04:00 UTC</Value>
      </InfoRow>

      <InfoRow>
        <Label>Duration</Label>
        <Value>2 hours</Value>
      </InfoRow>

      <InfoRow>
        <Label>Window</Label>
        <Value>
          <Tag size="small" hue="blue">
            <span>Off-Peak Hours</span>
          </Tag>
        </Value>
      </InfoRow>

      <ConflictStatus hasConflict={hasConflict}>
        <ConflictIcon>{hasConflict ? '⚠️' : '✓'}</ConflictIcon>
        {hasConflict ? 'Conflict detected' : 'No scheduling conflicts'}
      </ConflictStatus>
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
