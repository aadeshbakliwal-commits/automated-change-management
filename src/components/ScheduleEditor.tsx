import { useMemo, useState } from "react";
import styled from "styled-components";
import {
  Alert,
  Button,
  DEFAULT_THEME,
  Field,
  ToggleButton,
  getColor,
} from "@zendesk-ui/react-components";
import NewWindowIcon from "@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react";
import TriangleExclamationFillIcon from "@zendesk-ui/assets/icons/20px/triangle-exclamation-fill.svg?react";

import DateTimeField, { toLocalInput } from "./DateTimeField";
import DurationField from "./DurationField";
import ScheduleWindowTimeline, {
  type ScheduleTimelineTick,
} from "./ScheduleWindowTimeline";
import { getBlackoutWindows, getScheduleConflict } from "./scheduleConflicts";

// Picking the change window: a duration, a few recommended slots, the exact
// start and end, and a timeline showing where the window lands against
// everything else already booked. Shared by the creation wizard and the
// schedule card pinned into a draft, so both offer the same choices.

const Label = Field.Label;

// A wizard step can breathe; the same editor pinned into a card follows the
// card's own rhythm. Either way the last block sheds its margin, so the editor
// never leaves a band of dead space above whatever contains it.
const Root = styled.div<{ $compact?: boolean }>`
  display: flex;
  flex-direction: column;

  > *:last-child {
    margin-bottom: 0;
  }
`;

const Section = styled.div<{ $compact?: boolean }>`
  margin-bottom: ${(p) => (p.$compact ? p.theme.space.md : p.theme.space.lg)};
`;

const DurationSection = styled(Section)`
  max-width: 280px;
`;

const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${(p) => p.theme.space.sm};
  margin-top: ${(p) => p.theme.space.xs};
`;

// Filled Flora warning icon at the end of a conflicting chip.
const ChipEndIcon = styled.span`
  display: inline-flex;
  margin-left: ${(p) => p.theme.space.xs};
  vertical-align: middle;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.warning" })};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const TwoColRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${(p) => p.theme.space.md};
  max-width: 600px;
`;

const TimelinePreview = styled(Section)`
  width: 100%;
  max-width: 600px;
`;

// Off-peak tonight, the coming weekend, and the next business morning.
function getSchedulingWindows() {
  const now = new Date();

  const tonight = new Date(now);
  tonight.setHours(0, 0, 0, 0);
  tonight.setDate(tonight.getDate() + 1);

  const tonightEnd = new Date(tonight);
  tonightEnd.setDate(tonightEnd.getDate() + 1);
  tonightEnd.setHours(4, 0, 0, 0);

  const weekend = new Date(now);
  const daysUntilSaturday = (6 - weekend.getDay() + 7) % 7 || 7;
  weekend.setDate(weekend.getDate() + daysUntilSaturday);
  weekend.setHours(8, 0, 0, 0);

  const weekendEnd = new Date(weekend);
  weekendEnd.setDate(weekendEnd.getDate() + 1);
  weekendEnd.setHours(12, 0, 0, 0);

  const business = new Date(now);
  const currentDay = business.getDay();
  const currentHour = business.getHours();

  // Friday evening and the weekend roll forward to the next working morning.
  if (currentDay === 5 && currentHour >= 17) {
    business.setDate(business.getDate() + 3);
  } else if (currentDay === 6) {
    business.setDate(business.getDate() + 2);
  } else if (currentDay === 0) {
    business.setDate(business.getDate() + 1);
  } else if (currentHour >= 17) {
    business.setDate(business.getDate() + 1);
  }
  business.setHours(9, 0, 0, 0);

  const businessEnd = new Date(business);
  businessEnd.setDate(businessEnd.getDate() + 1);
  businessEnd.setHours(10, 0, 0, 0);

  return { tonight, tonightEnd, weekend, weekendEnd, business, businessEnd };
}

function formatWindowChip(start: Date, end: Date) {
  const d = (x: Date) =>
    x.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  const t = (x: Date) =>
    x.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

  // Same-day windows show the date once; multi-day windows repeat it.
  return start.toDateString() === end.toDateString()
    ? `${d(start)} · ${t(start)} – ${t(end)}`
    : `${d(start)} ${t(start)} – ${d(end)} ${t(end)}`;
}

export default function ScheduleEditor({
  plannedStart,
  plannedEnd,
  onChange,
  // Emergency changes go out when they go out, so they get no recommendations.
  showRecommended = true,
  // Pinned into a card rather than laid out as a wizard step.
  compact = false,
}: {
  plannedStart: string;
  plannedEnd: string;
  onChange: (next: { plannedStart: string; plannedEnd: string }) => void;
  showRecommended?: boolean;
  compact?: boolean;
}) {
  // Which recommended slot the current window came from, if any. A manual edit
  // clears it, since the window no longer matches the slot it started as.
  const [selectedWindow, setSelectedWindow] = useState("");

  const windows = getSchedulingWindows();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const blackoutWindows = getBlackoutWindows();
  const conflict = getScheduleConflict(
    plannedStart,
    plannedEnd,
    blackoutWindows,
  );

  const ticks = useMemo<ScheduleTimelineTick[] | undefined>(() => {
    const start = new Date(plannedStart);
    const end = new Date(plannedEnd);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return undefined;
    }

    const startDay = new Date(start);
    startDay.setHours(0, 0, 0, 0);

    const previousDay = new Date(startDay);
    previousDay.setDate(previousDay.getDate() - 1);

    const endDay = new Date(end);
    endDay.setHours(0, 0, 0, 0);
    if (endDay.getTime() === startDay.getTime()) {
      endDay.setDate(endDay.getDate() + 1);
    }

    const formatDay = (date: Date) =>
      date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });

    return [
      { at: 0.2, label: formatDay(previousDay) },
      { at: 0.5, label: formatDay(startDay) },
      { at: 0.8, label: formatDay(endDay) },
    ];
  }, [plannedEnd, plannedStart]);

  // Data-driven, so any number of slots can be offered; each is checked against
  // the blackout windows so a conflict surfaces on the chip itself.
  const recommendations = [
    {
      id: "off-peak",
      label: "Off-peak hours",
      start: windows.tonight,
      end: windows.tonightEnd,
    },
    {
      id: "weekend",
      label: "Weekend",
      start: windows.weekend,
      end: windows.weekendEnd,
    },
    {
      id: "business",
      label: "Business hours",
      start: windows.business,
      end: windows.businessEnd,
    },
  ].map((slot, index, slots) => ({
    ...slot,
    conflict:
      index === slots.length - 1
        ? getScheduleConflict(
            slot.start.toISOString(),
            slot.end.toISOString(),
            blackoutWindows,
          )
        : null,
  }));

  const visibleConflict = selectedWindow
    ? (recommendations.find((slot) => slot.id === selectedWindow)?.conflict ??
      null)
    : conflict;

  return (
    <Root $compact={compact}>
      <DurationSection $compact={compact}>
        <DurationField
          start={plannedStart}
          onChange={(end) => {
            setSelectedWindow("");
            onChange({ plannedStart, plannedEnd: end });
          }}
        />
      </DurationSection>

      {showRecommended && (
        <Section $compact={compact}>
          <Field style={{ marginBottom: DEFAULT_THEME.space.xs }}>
            <Label>Recommended</Label>
          </Field>
          <ChipRow>
            {recommendations.map((rec) => (
              <ToggleButton
                key={rec.id}
                size="medium"
                isPressed={selectedWindow === rec.id}
                onClick={() => {
                  setSelectedWindow(rec.id);
                  onChange({
                    plannedStart: toLocalInput(rec.start),
                    plannedEnd: toLocalInput(rec.end),
                  });
                }}
              >
                {formatWindowChip(rec.start, rec.end)}
                {rec.conflict && (
                  <ChipEndIcon>
                    <TriangleExclamationFillIcon />
                  </ChipEndIcon>
                )}
              </ToggleButton>
            ))}
          </ChipRow>
        </Section>
      )}

      <Section $compact={compact}>
        <TwoColRow>
          <DateTimeField
            label="Start"
            value={plannedStart}
            minValue={today}
            onChange={(v) => {
              setSelectedWindow("");
              onChange({ plannedStart: v, plannedEnd });
            }}
          />
          <DateTimeField
            label="End"
            value={plannedEnd}
            minValue={today}
            onChange={(v) => {
              setSelectedWindow("");
              onChange({ plannedStart, plannedEnd: v });
            }}
          />
        </TwoColRow>
      </Section>

      <TimelinePreview $compact={compact}>
        <ScheduleWindowTimeline
          variant={visibleConflict ? "conflict" : "others"}
          ticks={ticks}
          showHeadline={false}
          showConflictAlert={false}
          changeLabel="This change"
          showChangeStatus={false}
        />
      </TimelinePreview>

      {visibleConflict && (
        <Alert
          type="warning"
          style={{
            width: "100%",
            maxWidth: 600,
            marginBottom: DEFAULT_THEME.space.lg,
          }}
        >
          <Alert.Title>Scheduling conflict</Alert.Title>
          The selected time conflicts with another scheduled change or window.
          Select a different time or adjust the planned start and end.
          <div style={{ marginTop: DEFAULT_THEME.space.base * 3 }}>
            <Button
              isLink
              aria-label="View calendar (opens in a new tab)"
              onClick={() =>
                window.open(
                  `${window.location.pathname}?view=calendar`,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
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
        </Alert>
      )}
    </Root>
  );
}
