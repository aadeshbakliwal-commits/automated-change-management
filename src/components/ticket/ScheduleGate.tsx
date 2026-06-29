import { useState } from "react";
import styled from "styled-components";
import {
  Accordion,
  Button,
  Field,
  IconButton,
  Input,
  PALETTE,
  Select,
  Tag,
} from "@zendesk-ui/react-components";
import EditIcon from "@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react";
import AlertWarningIcon from "@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react";
import CheckCircleIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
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
  align-items: flex-start;
  gap: 8px;
  padding: 12px;
  margin-top: 12px;
  border-radius: 6px;
  background: ${(props) =>
    props.hasConflict ? PALETTE.red[100] : PALETTE.green[100]};
  border: 1px solid
    ${(props) => (props.hasConflict ? PALETTE.red[300] : PALETTE.green[300])};
  color: ${(props) =>
    props.hasConflict ? PALETTE.red[700] : PALETTE.green[700]};

  svg {
    flex-shrink: 0;
    margin-top: 1px;
  }
`;

const ConflictTitle = styled.div`
  font-size: 13px;
  font-weight: 700;
`;

const ConflictDetail = styled.div`
  font-size: 12px;
  font-weight: 400;
  margin-top: 2px;
`;

const ActionButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e8eaec;
`;

interface ScheduleGateProps {
  hasConflict?: boolean;
}

export default function ScheduleGate({
  hasConflict = false,
}: ScheduleGateProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    plannedStart: "2026-05-15 02:00 UTC",
    plannedEnd: "2026-05-15 04:00 UTC",
    duration: "2 hours",
    window: "Off-Peak Hours",
  });

  const handleSave = () => {
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <Accordion level={4} isExpandable={!isEditing}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>Schedule gate</Accordion.Label>
          {!isEditing && (
            <IconButton
              aria-label="Edit schedule gate"
              size="small"
              isBasic
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
            >
              <EditIcon />
            </IconButton>
          )}
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            {isEditing ? (
              <>
                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Planned start *</Field.Label>
                  <Input
                    value={formData.plannedStart}
                    onChange={(e) =>
                      setFormData({ ...formData, plannedStart: e.target.value })
                    }
                  />
                </Field>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Planned end *</Field.Label>
                  <Input
                    value={formData.plannedEnd}
                    onChange={(e) =>
                      setFormData({ ...formData, plannedEnd: e.target.value })
                    }
                  />
                </Field>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Duration</Field.Label>
                  <Input
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({ ...formData, duration: e.target.value })
                    }
                  />
                </Field>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Window *</Field.Label>
                  <Select
                    value={formData.window}
                    onChange={(e) =>
                      setFormData({ ...formData, window: e.target.value })
                    }
                  >
                    <option>Off-Peak Hours</option>
                    <option>Peak Hours</option>
                    <option>Maintenance Window</option>
                  </Select>
                </Field>

                <ActionButtons>
                  <Button onClick={handleCancel}>Cancel</Button>
                  <Button isPrimary onClick={handleSave}>
                    Save
                  </Button>
                </ActionButtons>
              </>
            ) : (
              <>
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
                  {hasConflict ? <AlertWarningIcon /> : <CheckCircleIcon />}
                  <div>
                    <ConflictTitle>
                      {hasConflict
                        ? "Scheduling conflict"
                        : "No scheduling conflicts"}
                    </ConflictTitle>
                    {hasConflict && (
                      <ConflictDetail>
                        This window overlaps with the quarterly change freeze.
                        Pick a different slot before scheduling.
                      </ConflictDetail>
                    )}
                  </div>
                </ConflictStatus>
              </>
            )}
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
