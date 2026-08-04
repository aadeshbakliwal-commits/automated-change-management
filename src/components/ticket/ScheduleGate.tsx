import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Accordion,
  Alert,
  Button,
  DEFAULT_THEME,
  Field,
  IconButton,
  Tooltip,
  getColor,
} from "@zendesk-ui/react-components";
import EditIcon from "@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react";
import NewWindowIcon from "@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react";
import PinIcon from "../../icons/central-icon-system/pin-stroke.svg?react";
import PinFillIcon from "../../icons/central-icon-system/pin-fill.svg?react";
import DateTimeField, {
  formatDuration,
  getDurationMinutes,
} from "../DateTimeField";
import DurationField from "../DurationField";
import { formatPlanned } from "../scheduleConflicts";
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

const ConflictAlert = styled(Alert)`
  margin-top: 12px;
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
  plannedStart: string;
  plannedEnd: string;
  hasConflict?: boolean;
  conflictName?: string;
  onSave?: (plannedStart: string, plannedEnd: string) => void;
  startEditing?: boolean;
  onEditStarted?: () => void;
  readOnly?: boolean;
  // The schedule card is unpinned from Details, so offer to bring it back.
  canPin?: boolean;
  onPin?: () => void;
  isPinned?: boolean;
  // While the card is pinned it owns the editing, so Edit points at it rather
  // than opening a second set of fields here.
  onHighlightPinned?: () => void;
}

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

// Marks the schedule as living in the Details tab, the way the apps dock marks
// the sections pinned out of it. It sits inside the label, after the text, so
// the heading keeps the left edge it lines up on with the accordions above.
const LabelRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${(p) => p.theme.space.xxs};
`;

const PinnedMark = styled.span`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: ${(p) =>
    getColor({ theme: p.theme, variable: "foreground.primary" })};

  svg {
    width: 14px;
    height: 14px;
  }
`;

export default function ScheduleGate({
  plannedStart,
  plannedEnd,
  hasConflict = false,
  onSave,
  startEditing,
  onEditStarted,
  readOnly = false,
  canPin = false,
  onPin,
  isPinned = false,
  onHighlightPinned,
}: ScheduleGateProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ plannedStart, plannedEnd });

  // Keep the draft in sync with the saved schedule whenever it's not being edited.
  useEffect(() => {
    if (!isEditing) {
      setFormData({ plannedStart, plannedEnd });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plannedStart, plannedEnd]);

  // Let the Details "Edit" button open this section straight into edit mode.
  useEffect(() => {
    if (startEditing) {
      setIsEditing(true);
      onEditStarted?.();
    }
  }, [startEditing, onEditStarted]);

  const handleSave = () => {
    onSave?.(formData.plannedStart, formData.plannedEnd);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({ plannedStart, plannedEnd });
    setIsEditing(false);
  };

  return (
    <Accordion level={4} isExpandable={!isEditing}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>
            <LabelRow>
              Scheduled dates
              {isPinned && (
                <PinnedMark role="img" aria-label="Pinned to details">
                  <PinFillIcon />
                </PinnedMark>
              )}
            </LabelRow>
          </Accordion.Label>
          {!isEditing && (
            <HeaderActions>
              {canPin && onPin && (
                <Tooltip content="Pin to details">
                  <IconButton
                    aria-label="Pin schedule to details"
                    size="small"
                    isBasic
                    onClick={(e) => {
                      e.stopPropagation();
                      onPin();
                    }}
                  >
                    <PinIcon />
                  </IconButton>
                </Tooltip>
              )}
              {!readOnly && (
                <IconButton
                  aria-label={
                    isPinned && onHighlightPinned
                      ? "Show the schedule pinned to details"
                      : "Edit schedule date"
                  }
                  size="small"
                  isBasic
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isPinned && onHighlightPinned) {
                      onHighlightPinned();
                      return;
                    }
                    setIsEditing(true);
                  }}
                >
                  <EditIcon />
                </IconButton>
              )}
            </HeaderActions>
          )}
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            {isEditing ? (
              <>
                <div style={{ marginBottom: "16px" }}>
                  <DateTimeField
                    label="Planned start"
                    value={formData.plannedStart}
                    onChange={(v) =>
                      setFormData({ ...formData, plannedStart: v })
                    }
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <DateTimeField
                    label="Planned end"
                    value={formData.plannedEnd}
                    onChange={(v) => setFormData({ ...formData, plannedEnd: v })}
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <DurationField
                    start={formData.plannedStart}
                    onChange={(end) =>
                      setFormData({ ...formData, plannedEnd: end })
                    }
                  />
                </div>

                <ActionButtons>
                  <Button isBasic onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>Save</Button>
                </ActionButtons>
              </>
            ) : (
              <>
                <InfoRow>
                  <Label>Lead time</Label>
                  <Value>
                    {(() => {
                      const minutes = getDurationMinutes(plannedStart, plannedEnd);
                      return minutes != null ? formatDuration(minutes) : "Not set";
                    })()}
                  </Value>
                </InfoRow>

                <InfoRow>
                  <Label>Start</Label>
                  <Value>{formatPlanned(plannedStart)}</Value>
                </InfoRow>

                <InfoRow>
                  <Label>End</Label>
                  <Value>{formatPlanned(plannedEnd)}</Value>
                </InfoRow>

                {hasConflict && (
                  <ConflictAlert type="warning">
                    <Alert.Title>Scheduling conflict</Alert.Title>
                    <Alert.Paragraph>
                      The selected time conflicts with another scheduled change
                      or window. Select a different time or adjust the planned
                      start and end.
                    </Alert.Paragraph>
                    <div style={{ marginTop: DEFAULT_THEME.space.base * 3 }}>
                      <Button
                        isLink
                        aria-label="Calendar (opens in a new tab)"
                        onClick={() =>
                          window.open(
                            `${window.location.pathname}?view=calendar`,
                            "_blank",
                            "noopener,noreferrer",
                          )
                        }
                      >
                        Calendar
                        <Button.EndIcon
                          style={{
                            width: DEFAULT_THEME.iconSizes.md,
                            height: DEFAULT_THEME.iconSizes.md,
                          }}
                        >
                          <NewWindowIcon />
                        </Button.EndIcon>
                      </Button>
                    </div>
                  </ConflictAlert>
                )}
              </>
            )}
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
