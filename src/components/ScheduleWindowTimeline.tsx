import styled from "styled-components";
import {
  PALETTE,
  Alert,
  Button,
  DEFAULT_THEME,
  Field,
  MD,
} from "@zendesk-ui/react-components";
import NewWindowIcon from "@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react";
import { getStageTagColors } from "./stageColors";

// A compact, change-anchored week timeline shown in the Scheduled stage. "This
// change" is always the green hero, centred at ~60% of the width; freeze windows
// and other co-scheduled changes are sized around it, with a "NOW" marker and a
// scheduling-conflict alert. Shared by the ticket Schedule well and the lab.
export type ScheduleTimelineVariant = "clear" | "others" | "conflict";
export type ScheduleTimelineTick = { at: number; label: string };

// The change always occupies the centre 60% of the width.
const CHANGE_SPAN = { left: 20, width: 60 };

// Change blocks are coloured by change type (same mapping as the calendar).
type ChangeType = "Standard" | "Normal" | "Emergency";

const CHANGE_TYPE_COLOR: Record<ChangeType, { bg: string; border: string }> = {
  Standard: { bg: PALETTE.green[100], border: PALETTE.green[600] },
  Normal: { bg: PALETTE.blue[100], border: PALETTE.blue[600] },
  Emergency: { bg: PALETTE.red[100], border: PALETTE.red[600] },
};

interface Viz {
  ticks: { at: number; label: string }[];
  freeze: { start: number; end: number } | null;
  others: {
    left: number;
    width: number;
    label: string;
    type: ChangeType;
    stage: string;
  }[];
  now: number;
  conflict: boolean;
}

const TICKS = [
  { at: 0.2, label: "Thu" },
  { at: 0.5, label: "Fri" },
  { at: 0.8, label: "Sat" },
];

const VIZ: Record<ScheduleTimelineVariant, Viz> = {
  // No other changes — this change on an otherwise clear calendar.
  clear: { ticks: TICKS, freeze: null, others: [], now: 0.1, conflict: false },
  // Other changes in the calendar — a co-scheduled Normal change mid-
  // implementation plus a weekend freeze right after this change.
  others: {
    ticks: TICKS,
    freeze: { start: 0.8, end: 1 },
    others: [
      {
        left: 0,
        width: 30,
        label: "CHG-1044",
        type: "Normal",
        stage: "Implementation",
      },
    ],
    now: 0.1,
    conflict: false,
  },
  // Conflict — this change overlaps a freeze window.
  conflict: {
    ticks: TICKS,
    freeze: { start: 0.62, end: 1 },
    others: [
      {
        left: 0,
        width: 30,
        label: "CHG-1044",
        type: "Normal",
        stage: "Implementation",
      },
    ],
    now: 0.1,
    conflict: true,
  },
};

// One-line countdown readout above the timeline (label + coarse value).
const WeekReadout = styled(Field)`
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 12px;
`;

// Bordered wrapper — reads as a continuous calendar grid (dividers run full
// height, header + track).
const WeekGrid = styled.div`
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 96px;
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: ${(p) => p.theme.borderRadii.md};
  overflow: hidden;
`;

const WeekHeader = styled.div`
  position: relative;
  flex-shrink: 0;
  height: 28px;
  background: ${PALETTE.grey[100]};
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

const WeekTickLabel = styled.span<{ $at: number }>`
  position: absolute;
  top: 50%;
  left: ${(p) => p.$at * 100}%;
  transform: translate(-50%, -50%);
  z-index: 2;
  font-size: 11px;
  line-height: 16px;
  font-weight: 600;
  color: ${PALETTE.grey[700]};
  white-space: nowrap;
`;

const WeekTrack = styled.div`
  position: relative;
  flex: 1;
  display: flex;
  background: ${PALETTE.white};
`;

const WeekLanes = styled.div`
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${(p) => p.theme.space.sm};
  padding: ${(p) => p.theme.space.md} 0;
`;

const WeekLane = styled.div`
  position: relative;
  width: 100%;
  height: 24px;
`;

const WeekGridLine = styled.span<{ $at: number }>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${(p) => p.$at * 100}%;
  width: 1px;
  background: ${PALETTE.grey[200]};
  z-index: 1;
  pointer-events: none;
`;

// Freeze / maintenance window bar — mirrors SpanningWindow in the calendar.
const WeekFreezeBar = styled.div<{ $left: number; $width: number }>`
  position: absolute;
  top: 0;
  height: 24px;
  left: ${(p) => p.$left}%;
  width: ${(p) => p.$width}%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 9px;
  line-height: 14px;
  font-weight: 600;
  letter-spacing: 0.3px;
  overflow: hidden;
  white-space: nowrap;
  background: ${PALETTE.red[100]};
  color: ${PALETTE.red[700]};
  border: 1px solid ${PALETTE.red[400]};
  border-left: 3px solid ${PALETTE.red[400]};
`;

const WeekBarName = styled.span`
  font-weight: 400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

// Another co-scheduled change — coloured by its change type, tagged with stage.
const WeekOtherBar = styled.div<{
  $left: number;
  $width: number;
  $type: ChangeType;
}>`
  position: absolute;
  top: 0;
  height: 24px;
  left: ${(p) => p.$left}%;
  width: ${(p) => p.$width}%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 10px;
  line-height: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  overflow: hidden;
  white-space: nowrap;
  background: ${(p) => CHANGE_TYPE_COLOR[p.$type].bg};
  border: 1px solid ${(p) => CHANGE_TYPE_COLOR[p.$type].border};
  border-left: 3px solid ${(p) => CHANGE_TYPE_COLOR[p.$type].border};
`;

const WeekOtherLabel = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

// Stage tag on a change block — uses the shared stage-color palette.
const WeekStageTag = styled.span<{ $stage: string }>`
  margin-left: auto;
  flex-shrink: 0;
  font-size: 9px;
  line-height: 14px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 10px;
  white-space: nowrap;
  background: ${(p) => getStageTagColors(p.$stage).background};
  color: ${(p) => getStageTagColors(p.$stage).color};
`;

// "This change" bar — always green (the change is the subject), with a green
// border. A conflict is surfaced by the alert below the tile.
const WeekChangeBar = styled.div<{ $left: number; $width: number }>`
  position: absolute;
  top: 0;
  height: 24px;
  left: ${(p) => p.$left}%;
  width: ${(p) => p.$width}%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 10px;
  line-height: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  overflow: hidden;
  white-space: nowrap;
  background: ${PALETTE.green[100]};
  border: 1px solid ${PALETTE.green[600]};
  border-left: 3px solid ${PALETTE.green[600]};
`;

const WeekChangeLabel = styled.span`
  position: relative;
  z-index: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

// Always the "Scheduled" stage, in the shared stage-color tag.
const WeekChangeStatus = styled.span`
  position: relative;
  z-index: 1;
  margin-left: auto;
  flex-shrink: 0;
  font-size: 9px;
  line-height: 14px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 10px;
  white-space: nowrap;
  background: ${getStageTagColors("Scheduled").background};
  color: ${getStageTagColors("Scheduled").color};
`;

// "Now" marker — a full-height line across the grid with a small NOW label.
const WeekNowLine = styled.span<{ $at: number }>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${(p) => p.$at * 100}%;
  width: 2px;
  background: ${PALETTE.grey[900]};
  z-index: 3;
  pointer-events: none;
`;

const WeekNowTag = styled.span<{ $at: number }>`
  position: absolute;
  top: 2px;
  left: ${(p) => p.$at * 100}%;
  transform: translateX(-50%);
  z-index: 4;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: ${PALETTE.white};
  background: ${PALETTE.grey[900]};
  padding: 0 4px;
  border-radius: 3px;
  pointer-events: none;
`;

export default function ScheduleWindowTimeline({
  variant,
  headline = "Starts in",
  headlineValue = "2 days",
  now,
  ticks,
  showHeadline = true,
  showConflictAlert = true,
  changeLabel = "CHG-1050 · This change",
  showChangeStatus = true,
  onOpenCalendar,
}: {
  variant: ScheduleTimelineVariant;
  headline?: string;
  headlineValue?: string;
  // 0..1 position of the "now" marker; falls back to the variant default.
  now?: number;
  ticks?: ScheduleTimelineTick[];
  showHeadline?: boolean;
  showConflictAlert?: boolean;
  changeLabel?: string;
  showChangeStatus?: boolean;
  // When provided, the conflict alert shows a "View calendar" link.
  onOpenCalendar?: () => void;
}) {
  const viz = VIZ[variant];
  const nowAt = now ?? viz.now;
  const timelineTicks = ticks ?? viz.ticks;

  return (
    <>
      {showHeadline && (
        <WeekReadout>
          <Field.Label>{headline}</Field.Label>
          <MD as="div" style={{ margin: 0, fontWeight: 600 }}>
            {headlineValue}
          </MD>
        </WeekReadout>
      )}

      <WeekGrid>
        <WeekHeader>
          {timelineTicks.map((t) => (
            <WeekTickLabel key={`${t.at}-${t.label}`} $at={t.at}>
              {t.label}
            </WeekTickLabel>
          ))}
        </WeekHeader>

        <WeekTrack>
          <WeekLanes>
            {(viz.freeze || viz.others.length > 0) && (
              <WeekLane>
                {viz.others.map((o) => (
                  <WeekOtherBar
                    key={o.label}
                    $left={o.left}
                    $width={o.width}
                    $type={o.type}
                  >
                    <WeekOtherLabel>{o.label}</WeekOtherLabel>
                    <WeekStageTag $stage={o.stage}>{o.stage}</WeekStageTag>
                  </WeekOtherBar>
                ))}
                {viz.freeze && (
                  <WeekFreezeBar
                    $left={viz.freeze.start * 100}
                    $width={(viz.freeze.end - viz.freeze.start) * 100}
                  >
                    FREEZE
                    <WeekBarName>Change freeze</WeekBarName>
                  </WeekFreezeBar>
                )}
              </WeekLane>
            )}
            <WeekLane>
              <WeekChangeBar
                $left={CHANGE_SPAN.left}
                $width={CHANGE_SPAN.width}
              >
                <WeekChangeLabel>{changeLabel}</WeekChangeLabel>
                {showChangeStatus && (
                  <WeekChangeStatus>Scheduled</WeekChangeStatus>
                )}
              </WeekChangeBar>
            </WeekLane>
          </WeekLanes>
        </WeekTrack>

        {timelineTicks.map((t) => (
          <WeekGridLine key={`${t.at}-${t.label}`} $at={t.at} />
        ))}

        <WeekNowLine $at={nowAt} />
        <WeekNowTag $at={nowAt}>NOW</WeekNowTag>
      </WeekGrid>

      {viz.conflict && showConflictAlert && (
        <Alert type="warning" style={{ marginTop: 20 }}>
          <Alert.Title>Scheduling conflict</Alert.Title>
          <Alert.Paragraph>
            The selected time conflicts with another scheduled change or window.
            Select a different time or adjust the planned start and end.
          </Alert.Paragraph>
          {onOpenCalendar && (
            <div style={{ marginTop: DEFAULT_THEME.space.base * 3 }}>
              <Button
                isLink
                aria-label="View calendar (opens in a new tab)"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenCalendar();
                }}
              >
                View calendar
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
          )}
        </Alert>
      )}
    </>
  );
}
