import { useState } from "react";
import styled, { keyframes } from "styled-components";
import {
  PALETTE,
  Alert,
  Anchor,
  Button,
  DEFAULT_THEME,
  Field,
  LG,
  MD,
  ThemeProvider,
  Well,
} from "@zendesk-ui/react-components";
// No Flora equivalent yet for these content icons — Garden fallbacks (per flora-check).
import ClockIcon from "@zendeskgarden/svg-icons/src/16/clock-stroke.svg?react";
import CalendarIcon from "@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react";
import AlertIcon from "@zendeskgarden/svg-icons/src/16/alert-error-stroke.svg?react";
import NewWindowIcon from "@zendesk-ui/assets/icons/20px/external-link-fill.svg?react";
import { getStageTagColors } from "../components/stageColors";

// Exploration page — a new "Scheduled window" tile, sized like the Tasks well on
// the ticket workspace (~852×264). It reframes the project's calendar language
// (blue = upcoming/today, green = active, red = overrun — matching
// ChangeRequestCalendarView) into a single tile that answers one question:
// "where are we relative to the scheduled implementation window?".
//
// Three treatments, each shown in the three states a scheduled change moves
// through:
//   1. Scheduled — time is ticking (counting down to the window opening)
//   2. Now — the scheduled time has arrived (window is live)
//   3. Overtime — the window's planned end has passed and it's still running
//
// Competitor reference: the live "now" line is the Google Calendar / Outlook
// day-view convention; the countdown + progress framing follows Atlassian
// Statuspage and PagerDuty maintenance-window cards; the horizontal window bar
// mirrors ServiceNow's change-window Gantt. This page is standalone
// (route: /lab/schedule-tile) and is NOT wired into the prototype.

/* --------------------------------------------------------------------------
 * Scenario model
 * ------------------------------------------------------------------------ */

type Scenario = "scheduled" | "now" | "overtime";

// A shared 11:00–17:00 (360 min) window used by every variation so the three
// treatments stay directly comparable. Planned implementation window: 14:00–16:00.
const GRID_MIN = 360;
const WIN_START_MIN = 180; // 14:00
const WIN_END_MIN = 300; // 16:00
const WIN_DURATION = WIN_END_MIN - WIN_START_MIN; // 120 min

const pct = (min: number) => (min / GRID_MIN) * 100;
const WIN_TOP_PCT = pct(WIN_START_MIN); // 50
const WIN_END_PCT = pct(WIN_END_MIN); // 83.33
const WIN_HEIGHT_PCT = pct(WIN_DURATION); // 33.33

interface ScenarioConfig {
  id: Scenario;
  tabLabel: string;
  stateLabel: string;
  nowMin: number; // position of "now" on the 11:00–17:00 grid
  nowClock: string; // wall-clock label for the now marker
  headline: string; // large primary read-out
  headlineValue: string;
  sub: string; // supporting line
  // fraction of the planned window elapsed (0 = not started, >1 = overrun)
  elapsed: number;
}

const SCENARIOS: ScenarioConfig[] = [
  {
    id: "scheduled",
    tabLabel: "Scheduled — ticking",
    stateLabel: "Scheduled",
    nowMin: 45, // 11:45
    nowClock: "11:45",
    headline: "Starts in",
    headlineValue: "2h 15m",
    sub: "Window opens 14:00 · Thu, Jul 9",
    elapsed: 0,
  },
  {
    id: "now",
    tabLabel: "Now — window live",
    stateLabel: "In progress",
    nowMin: 255, // 15:15
    nowClock: "15:15",
    headline: "Ends in",
    headlineValue: "45m",
    sub: "Started 14:00 · on track to close 16:00",
    elapsed: 75 / WIN_DURATION, // 62.5%
  },
  {
    id: "overtime",
    tabLabel: "Overtime",
    stateLabel: "Overrunning",
    nowMin: 320, // 16:20
    nowClock: "16:20",
    headline: "Overdue by",
    headlineValue: "20m",
    sub: "Planned end 16:00 · still in progress",
    elapsed: 140 / WIN_DURATION, // 116.6%
  },
];

const TONE: Record<
  Scenario,
  { fg: string; solid: string; tint: string; track: string }
> = {
  scheduled: {
    fg: PALETTE.blue[700],
    solid: PALETTE.blue[600],
    tint: PALETTE.blue[100],
    track: PALETTE.blue[200],
  },
  now: {
    fg: PALETTE.green[700],
    solid: PALETTE.green[600],
    tint: PALETTE.green[100],
    track: PALETTE.green[200],
  },
  overtime: {
    fg: PALETTE.red[700],
    solid: PALETTE.red[600],
    tint: PALETTE.red[100],
    track: PALETTE.red[200],
  },
};

const HOURS = ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

/* --------------------------------------------------------------------------
 * Page scaffold (mirrors StatusStepperLab)
 * ------------------------------------------------------------------------ */

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
  font-family: "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
`;

const Inner = styled.div`
  max-width: 960px;
  margin: 0 auto;
`;

const PageTitle = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin: 0 0 8px;
`;

const PageSub = styled.p`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[700]};
  margin: 0 0 24px;
  max-width: 680px;
`;

const Card = styled.section`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
`;

const CardTitle = styled.h2`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin: 0 0 2px;
`;

const CardDesc = styled.p`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin: 0 0 24px;
  max-width: 680px;
`;

const TileStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const TileFrame = styled.div``;

const StateCaption = styled.div<{ $tone: Scenario }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${(p) => TONE[p.$tone].fg};
  margin-bottom: 8px;

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${(p) => TONE[p.$tone].solid};
  }
`;

// The tile itself — matches the ticket workspace Tasks well: white surface,
// 20px padding, ~264px tall (min-height 224 + padding).
const Tile = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 20px;
  min-height: 224px;
  display: flex;
  flex-direction: column;
`;

const TileHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 16px;
`;

const TileTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.grey[600]};
  }
`;

const StatusTag = styled.span<{ $tone: Scenario }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  background: ${(p) => TONE[p.$tone].tint};
  color: ${(p) => TONE[p.$tone].fg};

  svg {
    width: 12px;
    height: 12px;
  }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

const LiveDot = styled.span<{ $tone: Scenario }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${(p) => TONE[p.$tone].solid};
  animation: ${pulse} 1.4s ease-in-out infinite;
`;

/* --------------------------------------------------------------------------
 * Variation 1 — Horizontal window bar with a NOW marker (Gantt style)
 * ------------------------------------------------------------------------ */

const BarReadout = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 20px;
`;

const BarHeadline = styled.span`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
`;

const BarValue = styled.span<{ $tone: Scenario }>`
  font-size: 26px;
  font-weight: 700;
  color: ${(p) => TONE[p.$tone].fg};
  letter-spacing: -0.5px;
`;

const AxisWrap = styled.div`
  margin-top: auto;
`;

const Track = styled.div`
  position: relative;
  height: 34px;
  background: ${PALETTE.grey[100]};
  border-radius: 6px;
`;

const WindowBlock = styled.div<{ $tone: Scenario }>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${WIN_TOP_PCT}%;
  width: ${WIN_HEIGHT_PCT}%;
  background: ${(p) => TONE[p.$tone].tint};
  border: 1px solid ${(p) => TONE[p.$tone].track};
  border-radius: 6px;
  overflow: hidden;
`;

const WindowFill = styled.div<{ $tone: Scenario; $w: number }>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: ${(p) => p.$w}%;
  background: ${(p) => TONE[p.$tone].solid};
  opacity: 0.85;
`;

const WindowLabel = styled.span`
  position: absolute;
  top: 50%;
  left: 8px;
  transform: translateY(-50%);
  font-size: 11px;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  white-space: nowrap;
  z-index: 2;
`;

const OverrunBlock = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${WIN_END_PCT}%;
  background: repeating-linear-gradient(
    45deg,
    ${PALETTE.red[600]},
    ${PALETTE.red[600]} 5px,
    ${PALETTE.red[400]} 5px,
    ${PALETTE.red[400]} 10px
  );
  border-radius: 0 6px 6px 0;
`;

const NowMarker = styled.div<{ $left: number }>`
  position: absolute;
  top: -6px;
  bottom: -6px;
  left: ${(p) => p.$left}%;
  width: 2px;
  background: ${PALETTE.grey[900]};
  z-index: 3;

  &::before {
    content: "";
    position: absolute;
    top: -4px;
    left: 50%;
    transform: translateX(-50%);
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${PALETTE.grey[900]};
  }
`;

const NowChip = styled.span`
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  font-weight: 700;
  color: ${PALETTE.white};
  background: ${PALETTE.grey[900]};
  padding: 1px 5px;
  border-radius: 4px;
  white-space: nowrap;
`;

const AxisLabels = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 10px;
  color: ${PALETTE.grey[600]};
`;

function VariationBar({ scenario }: { scenario: ScenarioConfig }) {
  const tone = scenario.id;
  const nowLeft = pct(scenario.nowMin);
  const fillW =
    scenario.elapsed <= 0
      ? 0
      : Math.min(scenario.elapsed, 1) * 100; // % of the window block
  const isLive = tone === "now";

  return (
    <Tile>
      <TileHead>
        <TileTitle>
          <ClockIcon />
          Implementation window
        </TileTitle>
        <StatusTag $tone={tone}>
          {isLive ? <LiveDot $tone={tone} /> : <ClockIcon />}
          {scenario.stateLabel}
        </StatusTag>
      </TileHead>

      <BarReadout>
        <BarHeadline>{scenario.headline}</BarHeadline>
        <BarValue $tone={tone}>{scenario.headlineValue}</BarValue>
      </BarReadout>

      <AxisWrap>
        <Track>
          <WindowBlock $tone={tone}>
            {fillW > 0 && <WindowFill $tone={tone} $w={fillW} />}
            <WindowLabel>14:00 – 16:00</WindowLabel>
          </WindowBlock>
          {tone === "overtime" && (
            <OverrunBlock style={{ width: `${nowLeft - WIN_END_PCT}%` }} />
          )}
          <NowMarker $left={nowLeft}>
            <NowChip>NOW {scenario.nowClock}</NowChip>
          </NowMarker>
        </Track>
        <AxisLabels>
          {HOURS.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </AxisLabels>
      </AxisWrap>
    </Tile>
  );
}

/* --------------------------------------------------------------------------
 * Variation 2 — Calendar day-view column with a live "now" line
 * (reuses the project's calendar palette: blue today, red overrun)
 * ------------------------------------------------------------------------ */

const DayReadout = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 14px;
`;

const CalBody = styled.div`
  flex: 1;
  display: flex;
  gap: 0;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 6px;
  overflow: hidden;
  min-height: 120px;
`;

const TimeGutter = styled.div`
  width: 52px;
  flex-shrink: 0;
  background: ${PALETTE.grey[100]};
  border-right: 1px solid ${PALETTE.grey[300]};
  position: relative;
`;

const GutterLabel = styled.span<{ $top: number }>`
  position: absolute;
  top: ${(p) => p.$top}%;
  right: 6px;
  transform: translateY(-50%);
  font-size: 9px;
  color: ${PALETTE.grey[600]};
`;

const DayCol = styled.div`
  flex: 1;
  position: relative;
  background: ${PALETTE.white};
`;

const HourLine = styled.div<{ $top: number }>`
  position: absolute;
  left: 0;
  right: 0;
  top: ${(p) => p.$top}%;
  border-top: 1px solid ${PALETTE.grey[200]};
`;

const EventBlock = styled.div<{ $tone: Scenario }>`
  position: absolute;
  left: 6px;
  right: 6px;
  top: ${WIN_TOP_PCT}%;
  height: ${WIN_HEIGHT_PCT}%;
  background: ${(p) => TONE[p.$tone].tint};
  border: 1px solid ${(p) => TONE[p.$tone].track};
  border-left: 3px solid ${(p) => TONE[p.$tone].solid};
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 11px;
  font-weight: 600;
  color: ${(p) => TONE[p.$tone].fg};
  z-index: 2;
`;

const OverrunSlot = styled.div<{ $top: number; $height: number }>`
  position: absolute;
  left: 6px;
  right: 6px;
  top: ${(p) => p.$top}%;
  height: ${(p) => p.$height}%;
  background: repeating-linear-gradient(
    45deg,
    ${PALETTE.red[100]},
    ${PALETTE.red[100]} 5px,
    ${PALETTE.red[200]} 5px,
    ${PALETTE.red[200]} 10px
  );
  border-left: 3px solid ${PALETTE.red[600]};
  border-radius: 0 0 4px 4px;
  z-index: 1;
`;

const NowLine = styled.div<{ $top: number }>`
  position: absolute;
  left: 0;
  right: 0;
  top: ${(p) => p.$top}%;
  height: 2px;
  background: ${PALETTE.red[600]};
  z-index: 4;

  &::before {
    content: "";
    position: absolute;
    left: -4px;
    top: 50%;
    transform: translateY(-50%);
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${PALETTE.red[600]};
  }
`;

const NowTimeChip = styled.span`
  position: absolute;
  right: 4px;
  top: -8px;
  font-size: 9px;
  font-weight: 700;
  color: ${PALETTE.white};
  background: ${PALETTE.red[600]};
  padding: 1px 4px;
  border-radius: 3px;
`;

function VariationCalendar({ scenario }: { scenario: ScenarioConfig }) {
  const tone = scenario.id;
  const nowTop = pct(scenario.nowMin);
  const isLive = tone === "now";
  const overrunHeight =
    tone === "overtime" ? pct(scenario.nowMin - WIN_END_MIN) : 0;

  return (
    <Tile>
      <TileHead>
        <TileTitle>
          <CalendarIcon />
          Thu, Jul 9
        </TileTitle>
        <StatusTag $tone={tone}>
          {isLive ? <LiveDot $tone={tone} /> : <ClockIcon />}
          {scenario.stateLabel}
        </StatusTag>
      </TileHead>

      <DayReadout>
        <BarHeadline>{scenario.headline}</BarHeadline>
        <BarValue $tone={tone}>{scenario.headlineValue}</BarValue>
      </DayReadout>

      <CalBody>
        <TimeGutter>
          {HOURS.map((h, i) => (
            <GutterLabel key={h} $top={(i / (HOURS.length - 1)) * 100}>
              {h}
            </GutterLabel>
          ))}
        </TimeGutter>
        <DayCol>
          {HOURS.map((h, i) =>
            i === 0 ? null : (
              <HourLine key={h} $top={(i / (HOURS.length - 1)) * 100} />
            ),
          )}
          <EventBlock $tone={tone}>Implementation · 14:00–16:00</EventBlock>
          {tone === "overtime" && (
            <OverrunSlot $top={WIN_END_PCT} $height={overrunHeight} />
          )}
          <NowLine $top={nowTop}>
            <NowTimeChip>{scenario.nowClock}</NowTimeChip>
          </NowLine>
        </DayCol>
      </CalBody>
    </Tile>
  );
}

/* --------------------------------------------------------------------------
 * Variation 3 — Countdown ring + window detail (Statuspage / PagerDuty style)
 * ------------------------------------------------------------------------ */

const RingRow = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  flex: 1;
`;

const RingWrap = styled.div`
  position: relative;
  width: 132px;
  height: 132px;
  flex-shrink: 0;
`;

const RingCenter = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
`;

const RingLabel = styled.span<{ $tone: Scenario }>`
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${(p) => TONE[p.$tone].fg};
`;

const RingValue = styled.span`
  font-size: 24px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  letter-spacing: -0.5px;
`;

const RingSub = styled.span`
  font-size: 10px;
  color: ${PALETTE.grey[600]};
  margin-top: 2px;
`;

const DetailCol = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const DetailRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: ${PALETTE.grey[700]};

  svg {
    width: 14px;
    height: 14px;
    color: ${PALETTE.grey[600]};
    flex-shrink: 0;
  }

  strong {
    color: ${PALETTE.grey[900]};
    font-weight: 600;
  }
`;

const MiniBar = styled.div`
  position: relative;
  height: 8px;
  border-radius: 4px;
  background: ${PALETTE.grey[200]};
  margin-top: 4px;
  overflow: hidden;
`;

const MiniFill = styled.div<{ $tone: Scenario; $w: number }>`
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: ${(p) => p.$w}%;
  background: ${(p) => TONE[p.$tone].solid};
`;

const MiniOverrun = styled.div<{ $w: number }>`
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: ${(p) => p.$w}%;
  background: repeating-linear-gradient(
    45deg,
    ${PALETTE.red[600]},
    ${PALETTE.red[600]} 4px,
    ${PALETTE.red[400]} 4px,
    ${PALETTE.red[400]} 8px
  );
`;

const R = 54;
const CIRC = 2 * Math.PI * R;

function Ring({
  scenario,
  hideSub,
  hideCenter,
}: {
  scenario: ScenarioConfig;
  hideSub?: boolean;
  hideCenter?: boolean;
}) {
  const tone = scenario.id;
  const progress = Math.min(scenario.elapsed, 1);
  const overshoot = Math.max(scenario.elapsed - 1, 0);
  const color = TONE[tone].solid;

  return (
    <RingWrap>
      <svg width="132" height="132" viewBox="0 0 132 132">
        <circle
          cx="66"
          cy="66"
          r={R}
          fill="none"
          stroke={PALETTE.grey[200]}
          strokeWidth="10"
        />
        {progress > 0 && (
          <circle
            cx="66"
            cy="66"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${CIRC * progress} ${CIRC}`}
            transform="rotate(-90 66 66)"
          />
        )}
        {overshoot > 0 && (
          <circle
            cx="66"
            cy="66"
            r={R}
            fill="none"
            stroke={PALETTE.red[600]}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${CIRC * Math.min(overshoot, 1)} ${CIRC}`}
            transform="rotate(-90 66 66)"
          />
        )}
      </svg>
      {!hideCenter && (
        <RingCenter>
          <RingLabel $tone={tone}>{scenario.headline}</RingLabel>
          <RingValue>{scenario.headlineValue}</RingValue>
          {!hideSub && (
            <RingSub>
              {tone === "scheduled"
                ? "until start"
                : tone === "now"
                  ? "until close"
                  : "past plan"}
            </RingSub>
          )}
        </RingCenter>
      )}
    </RingWrap>
  );
}

function VariationRing({ scenario }: { scenario: ScenarioConfig }) {
  const tone = scenario.id;
  const isLive = tone === "now";
  const fillW = Math.min(scenario.elapsed, 1) * 100;
  const overrunW = Math.min(Math.max(scenario.elapsed - 1, 0), 1) * 40;

  return (
    <Tile>
      <TileHead>
        <TileTitle>
          <ClockIcon />
          Implementation window
        </TileTitle>
        <StatusTag $tone={tone}>
          {isLive ? <LiveDot $tone={tone} /> : <ClockIcon />}
          {scenario.stateLabel}
        </StatusTag>
      </TileHead>

      <RingRow>
        <Ring scenario={scenario} />
        <DetailCol>
          <DetailRow>
            <CalendarIcon />
            <span>
              <strong>Thu, Jul 9</strong> · 14:00 – 16:00
            </span>
          </DetailRow>
          <DetailRow>
            {tone === "overtime" ? <AlertIcon /> : <ClockIcon />}
            <span>{scenario.sub}</span>
          </DetailRow>
          <div>
            <MiniBar>
              <MiniFill $tone={tone} $w={fillW} />
              {tone === "overtime" && <MiniOverrun $w={overrunW} />}
            </MiniBar>
            <DetailRow style={{ marginTop: 6, fontSize: 11 }}>
              <span>
                Now {scenario.nowClock} ·{" "}
                {tone === "scheduled"
                  ? "0% elapsed"
                  : `${Math.round(scenario.elapsed * 100)}% elapsed`}
              </span>
            </DetailRow>
          </div>
        </DetailCol>
      </RingRow>
    </Tile>
  );
}

/* --------------------------------------------------------------------------
 * Variation 4 — Minimal countdown ring (based on #3, stripped back)
 * Just the ring + one line of window detail, with a "View all" link that
 * opens the full schedule in a new tab (Flora Anchor, isExternal).
 * ------------------------------------------------------------------------ */

const ViewAllLink = styled(Anchor)`
  font-size: 13px;
  font-weight: 600;
`;

const MiniDetail = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[700]};

  strong {
    color: ${PALETTE.grey[900]};
    font-weight: 600;
  }
`;

function VariationRingMini({ scenario }: { scenario: ScenarioConfig }) {
  return (
    <Tile>
      <TileHead>
        <TileTitle>
          <ClockIcon />
          Implementation window
        </TileTitle>
        <ViewAllLink
          href="/lab/schedule-tile"
          target="_blank"
          rel="noopener noreferrer"
          isExternal
        >
          View all
        </ViewAllLink>
      </TileHead>

      <RingRow>
        <Ring scenario={scenario} />
        <MiniDetail>
          <strong>Thu, Jul 9</strong> · 14:00 – 16:00
        </MiniDetail>
      </RingRow>
    </Tile>
  );
}

/* --------------------------------------------------------------------------
 * Variation 5 — Compact ring in a 1/3 column, next to an empty 2/3 container
 * Refinements: no icon in the title, the window date/time sits next to the
 * title (Tasks-well header style), the ring shows only the headline + value,
 * and "View all" is a Flora Button (matching the Tasks "View all").
 * ------------------------------------------------------------------------ */

const ColumnLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 16px;
  align-items: stretch;
`;

// Ticket "Schedule" well, replicated exactly from OrchestratedWorkspace's
// renderScheduleSection (Well + header + bordered ring row).
const SchedWell = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
  display: flex;
  flex-direction: column;
`;

const SchedWellHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

// Coarser, date-scale countdown values to match the full dates shown above
// (days/hours rather than minutes).
const COARSE_VALUE: Record<Scenario, string> = {
  scheduled: "2 days",
  now: "1 hour",
  overtime: "3 hours",
};

// Bordered ring row: ring on the left, headline/value beside it — mirrors the
// ticket well's SchedRingRow / SchedRingWrap / SchedText exactly.
const SchedRingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${(p) => p.theme.space.md};
  padding: ${(p) => p.theme.space.md};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: ${(p) => p.theme.borderRadii.md};
`;

const SchedRingWrap = styled.div`
  position: relative;
  width: 96px;
  height: 96px;
  flex-shrink: 0;
`;

const SchedText = styled.div`
  width: 100px;
  flex-shrink: 0;
  text-align: left;
`;

const EmptyContainer = styled.div`
  border: 1px dashed ${PALETTE.grey[400]};
  border-radius: 8px;
  background: ${PALETTE.grey[100]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[600]};
  font-size: 13px;
`;

function VariationRingColumn({ scenario }: { scenario: ScenarioConfig }) {
  const RADIUS = 43;
  const CIRC96 = 2 * Math.PI * RADIUS;
  const progress = Math.min(scenario.elapsed, 1);
  const overshoot = Math.max(scenario.elapsed - 1, 0);
  const color = TONE[scenario.id].solid;
  return (
    <ColumnLayout>
      <SchedWell>
        <SchedWellHeader>
          <LG style={{ margin: 0 }}>Schedule</LG>
          <Button
            isBasic
            onClick={() =>
              window.open("/lab/schedule-tile", "_blank", "noopener,noreferrer")
            }
          >
            View
            <Button.EndIcon>
              <NewWindowIcon />
            </Button.EndIcon>
          </Button>
        </SchedWellHeader>
        <SchedRingRow>
          <SchedRingWrap>
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={RADIUS}
                fill="none"
                stroke={PALETTE.grey[200]}
                strokeWidth="8"
              />
              {progress > 0 && (
                <circle
                  cx="48"
                  cy="48"
                  r={RADIUS}
                  fill="none"
                  stroke={color}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${CIRC96 * progress} ${CIRC96}`}
                  transform="rotate(-90 48 48)"
                />
              )}
              {overshoot > 0 && (
                <circle
                  cx="48"
                  cy="48"
                  r={RADIUS}
                  fill="none"
                  stroke={PALETTE.red[600]}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${CIRC96 * Math.min(overshoot, 1)} ${CIRC96}`}
                  transform="rotate(-90 48 48)"
                />
              )}
            </svg>
          </SchedRingWrap>
          <SchedText>
            <Field>
              <Field.Label>{scenario.headline}</Field.Label>
              <MD as="div" style={{ margin: 0 }}>
                {COARSE_VALUE[scenario.id]}
              </MD>
            </Field>
          </SchedText>
        </SchedRingRow>
      </SchedWell>
      <EmptyContainer>Content area</EmptyContainer>
    </ColumnLayout>
  );
}

/* --------------------------------------------------------------------------
 * Variation 6 — Horizontal 3-phase progress bar
 * No ring, no status pill, no "now" line. A single horizontal bar split into
 * three phases (before → window → overrun) with the middle (the actual window)
 * the biggest. The current state highlights its phase. Icon-less title, and a
 * "View full calendar" external link in the top-right.
 * ------------------------------------------------------------------------ */

// Per-state config: which single "current" info to show, plus how full the
// window (green) and overrun (red) segments are.
const V6_STATES: Record<
  Scenario,
  {
    label: string;
    date: string;
    windowFill: number;
    overrunFill: number;
  }
> = {
  scheduled: {
    label: "Starts in 2 days",
    date: "Thu, Jul 9 · 14:00 UTC",
    windowFill: 0,
    overrunFill: 0,
  },
  now: {
    label: "Ends in 2 days",
    date: "Thu, Jul 9 · 16:00 UTC",
    windowFill: 62,
    overrunFill: 0,
  },
  overtime: {
    label: "Overdue by 3 hours",
    date: "Due Thu, Jul 9 · 16:00 UTC",
    windowFill: 100,
    overrunFill: 100,
  },
};

const PlainTitle = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
`;

// Current info sits above the bar container, left-aligned on a single line.
const PhaseCurrentRow = styled.div`
  display: flex;
  justify-content: flex-start;
  margin-bottom: 12px;
`;

// Label + date on a single line.
const InfoInline = styled(Field)`
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 8px;
  white-space: nowrap;
`;

const InfoDot = styled.span`
  color: ${PALETTE.grey[500]};
`;

// Bar: waiting (dark grey) | window (green progress) | overrun (red), the
// middle window segment the biggest.
const PhaseBar = styled.div`
  display: flex;
  gap: 4px;
`;

// Wrapper carries the flex ratio and hosts the hover tooltip (which must be
// able to escape the segment's clipped fill).
const PhaseSegWrap = styled.div<{ $flex: number }>`
  flex: ${(p) => p.$flex};
  min-width: 0;
  position: relative;

  &:hover [data-tip] {
    opacity: 1;
    visibility: visible;
    transform: translateX(-50%) translateY(0);
  }
`;

const PhaseSeg = styled.div`
  height: 10px;
  border-radius: 5px;
  background: ${PALETTE.grey[200]};
  position: relative;
  overflow: hidden;
`;

const PhaseFill = styled.div<{ $w: number; $color: string }>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: ${(p) => p.$w}%;
  background: ${(p) => p.$color};
`;

// Rounded container grouping the current-info row and the phase bar together.
const PhaseGroup = styled.div`
  margin: auto 0;
  padding: 16px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
`;

// Floating tooltip shown when hovering a non-active phase segment.
const PhaseTip = styled.div`
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  background: ${PALETTE.grey[900]};
  color: ${PALETTE.white};
  padding: 6px 9px;
  border-radius: 6px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  z-index: 10;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
  transition:
    opacity 0.12s ease,
    transform 0.12s ease;

  &::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 4px solid transparent;
    border-top-color: ${PALETTE.grey[900]};
  }
`;

// One Start/End-style row inside a tooltip: bold label on the left, value on
// the right (mirrors the ticket schedule panel's Start / End rows).
const TipRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 16px;
`;

const TipLabel = styled.div`
  font-size: 11px;
  font-weight: 700;
`;

const TipValue = styled.div`
  font-size: 11px;
  color: ${PALETTE.grey[300]};
`;

// Per-phase tooltip copy — one or more label/value rows shown regardless of the
// current state. The window phase lists Start and End like the schedule panel.
const V6_PHASE_TIPS: Record<Scenario, { label: string; value: string }[]> = {
  scheduled: [{ label: "Started", value: "Thu, Jul 9 · 14:00 UTC" }],
  now: [
    { label: "Start", value: "Thu, Jul 9 · 14:00 UTC" },
    { label: "End", value: "Thu, Jul 9 · 16:00 UTC" },
  ],
  overtime: [{ label: "Overrun", value: "None yet" }],
};

function PhaseSegment({
  id,
  flex,
  fill,
  color,
  activeId,
}: {
  id: Scenario;
  flex: number;
  fill: number;
  color: string;
  activeId: Scenario;
}) {
  const rows = V6_PHASE_TIPS[id];
  return (
    <PhaseSegWrap $flex={flex}>
      <PhaseSeg>
        <PhaseFill $w={fill} $color={color} />
      </PhaseSeg>
      {id !== activeId && (
        <PhaseTip data-tip>
          {rows.map((row) => (
            <TipRow key={row.label}>
              <TipLabel>{row.label}</TipLabel>
              <TipValue>{row.value}</TipValue>
            </TipRow>
          ))}
        </PhaseTip>
      )}
    </PhaseSegWrap>
  );
}

function VariationPhases({ scenario }: { scenario: ScenarioConfig }) {
  const cfg = V6_STATES[scenario.id];
  const info = (
    <InfoInline>
      <Field.Label>{cfg.label}</Field.Label>
      <InfoDot aria-hidden>·</InfoDot>
      <MD as="div" style={{ margin: 0 }}>
        {cfg.date}
      </MD>
    </InfoInline>
  );
  return (
    <Tile>
      <TileHead>
        <PlainTitle>Schedule window</PlainTitle>
        <Button
          isBasic
          onClick={() =>
            window.open("/lab/schedule-tile", "_blank", "noopener,noreferrer")
          }
        >
          View full calendar
          <Button.EndIcon>
            <NewWindowIcon />
          </Button.EndIcon>
        </Button>
      </TileHead>

      <PhaseGroup>
        <PhaseCurrentRow>{info}</PhaseCurrentRow>

        <PhaseBar>
          <PhaseSegment
            id="scheduled"
            flex={1}
            fill={100}
            color={PALETTE.grey[600]}
            activeId={scenario.id}
          />
        <PhaseSegment
          id="now"
          flex={3}
          fill={cfg.windowFill}
          color={PALETTE.green[600]}
          activeId={scenario.id}
        />
          <PhaseSegment
            id="overtime"
            flex={1}
            fill={cfg.overrunFill}
            color={PALETTE.red[600]}
            activeId={scenario.id}
          />
        </PhaseBar>
      </PhaseGroup>
    </Tile>
  );
}

/* --------------------------------------------------------------------------
 * Variation 7 — Schedule window (change-anchored mini timeline)
 * The current change is the hero: always centred and ~60% of the width. The
 * axis around it adapts to the change span — an hour axis for a single-day
 * change, a day-of-week axis for a multi-day one — and everything else (tick
 * labels, grid dividers, any freeze window) is sized relative to the change.
 * Carries a "View calendar" button in the header (opens in a new tab).
 * ------------------------------------------------------------------------ */

// The change always occupies the centre 60% of the width; the surrounding 20%
// on each side is context (before/after the change window).
const CHANGE_SPAN = { left: 20, width: 60 }; // %, always centred

// Change blocks are coloured by change type (same mapping as the calendar).
type ChangeType = "Standard" | "Normal" | "Emergency";

const CHANGE_TYPE_COLOR: Record<ChangeType, { bg: string; border: string }> = {
  Standard: { bg: PALETTE.green[100], border: PALETTE.green[600] },
  Normal: { bg: PALETTE.blue[100], border: PALETTE.blue[600] },
  Emergency: { bg: PALETTE.red[100], border: PALETTE.red[600] },
};

// Ticks share their fractions with the change edges (0.2 / 0.8), so the header
// labels, the grid dividers and the change block always line up exactly.
interface WeekViz {
  ticks: { at: number; label: string }[]; // 0..1 across the width
  freeze: { start: number; end: number } | null;
  // Other co-scheduled changes on the same calendar (left/width as % of width),
  // coloured by change type and tagged with their current stage.
  others: {
    left: number;
    width: number;
    label: string;
    type: ChangeType;
    stage: string;
  }[];
  now: number; // 0..1 position of the "now" marker
}

// Variation 7 only ever renders in the Scheduled stage, so every case is an
// upcoming change ("Starts in 2 days") on a day view. The three cases differ
// only in what else sits on the calendar around it.
const V7_VIZ: Record<Scenario, WeekViz> = {
  // Case 2 — Other changes in the calendar: a co-scheduled change (CHG-1044,
  // a Normal change mid-implementation) plus a weekend freeze after this change.
  scheduled: {
    ticks: [
      { at: 0.2, label: "Thu" },
      { at: 0.5, label: "Fri" },
      { at: 0.8, label: "Sat" },
    ],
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
  },
  // Case 1 — No other changes: just this change on an otherwise clear calendar.
  now: {
    ticks: [
      { at: 0.2, label: "Thu" },
      { at: 0.5, label: "Fri" },
      { at: 0.8, label: "Sat" },
    ],
    freeze: null,
    others: [],
    now: 0.1,
  },
  // Case 3 — Conflict: this change overlaps a freeze window → amber warning.
  overtime: {
    ticks: [
      { at: 0.2, label: "Thu" },
      { at: 0.5, label: "Fri" },
      { at: 0.8, label: "Sat" },
    ],
    freeze: { start: 0.62, end: 1 },
    others: [],
    now: 0.1,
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

// Bordered wrapper — fills the tile and reads as a continuous calendar grid
// (dividers run full height, header + track).
const WeekGrid = styled.div`
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: ${(p) => p.theme.borderRadii.md};
  overflow: hidden;
`;

// Header band holding the axis tick labels.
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

// Bars live in evenly-spaced lanes, vertically centred in the track with
// comfortable inner padding.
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

// A single full-height divider; both header ticks and track bars are positioned
// from the same fractions, so these always align with the labels above them.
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

// Another co-scheduled change on the calendar — coloured by its change type so
// it reads like the calendar's change blocks, tagged with its current stage.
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

// "This change" bar — always green (the change is the subject), with the green
// border restored (mirrors the freeze bar). A conflict is surfaced by the amber
// warning icon inside.
const WeekChangeBar = styled.div<{
  $left: number;
  $width: number;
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

function VariationScheduleOverview({ scenario }: { scenario: ScenarioConfig }) {
  const viz = V7_VIZ[scenario.id];
  // The change spans the centre 60%; a freeze overlapping that range conflicts.
  const conflict = viz.freeze
    ? viz.freeze.start < 0.8 && viz.freeze.end > 0.2
    : false;

  return (
    <Tile>
      <TileHead>
        <LG tag="div" style={{ margin: 0 }}>
          Schedule window
        </LG>
        <Button
          isBasic
          onClick={() =>
            window.open("/lab/schedule-tile", "_blank", "noopener,noreferrer")
          }
        >
          View calendar
          <Button.EndIcon>
            <NewWindowIcon />
          </Button.EndIcon>
        </Button>
      </TileHead>

      <WeekReadout>
        <Field.Label>Starts in</Field.Label>
        <MD as="div" style={{ margin: 0, fontWeight: 600 }}>
          2 days
        </MD>
      </WeekReadout>

      <WeekGrid>
        <WeekHeader>
          {viz.ticks.map((t) => (
            <WeekTickLabel key={t.label} $at={t.at}>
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
                <WeekChangeLabel>CHG-1050 · This change</WeekChangeLabel>
                <WeekChangeStatus>Scheduled</WeekChangeStatus>
              </WeekChangeBar>
            </WeekLane>
          </WeekLanes>
        </WeekTrack>

        {viz.ticks.map((t) => (
          <WeekGridLine key={t.label} $at={t.at} />
        ))}

        <WeekNowLine $at={viz.now} />
        <WeekNowTag $at={viz.now}>NOW</WeekNowTag>
      </WeekGrid>

      {conflict && (
        <Alert type="warning" style={{ marginTop: DEFAULT_THEME.space.md }}>
          <Alert.Title>Scheduling conflict</Alert.Title>
          <Alert.Paragraph>
            The selected time conflicts with another scheduled change or window.
            Select a different time or adjust the planned start and end.
          </Alert.Paragraph>
        </Alert>
      )}
    </Tile>
  );
}

/* --------------------------------------------------------------------------
 * Page
 * ------------------------------------------------------------------------ */

const VARIATIONS: {
  title: string;
  desc: string;
  // Optional per-variation caption; falls back to the scenario's state label.
  caption?: (s: ScenarioConfig) => string;
  render: (s: ScenarioConfig) => React.ReactNode;
}[] = [
  {
    title: "5 — Compact ring in a 1/3 column",
    desc: "The minimal ring sized to a 1/3-width column beside a 2/3 content area. No title icon, the window date/time sits with the title (Tasks-well header style), the ring shows only the headline and value, and \"View all\" is a Flora Button (opens in a new tab).",
    render: (s) => <VariationRingColumn scenario={s} />,
  },
  {
    title: "6 — Horizontal 3-phase progress bar",
    desc: "No ring — a single horizontal bar split into three phases (before \u2192 window \u2192 overrun), the middle window segment the biggest. The current state highlights its phase, each labelled with its countdown and full date. Icon-less title, with a \"View full calendar\" link that opens in a new tab.",
    render: (s) => <VariationPhases scenario={s} />,
  },
  {
    title: "7 — Change-anchored mini timeline (Scheduled stage)",
    caption: (s) =>
      s.id === "now"
        ? "No other changes"
        : s.id === "overtime"
          ? "Conflict"
          : "Other changes in calendar",
    desc: "Shown only while a change is Scheduled, so it's always an upcoming change (\"Starts in 2 days\") on a day view, centred and ~60% of the width with the freeze/other blocks sized around it. Change blocks are coloured by change type and carry a stage tag (this change is always \"Scheduled\"; co-scheduled changes show their own stage). A \"NOW\" marker shows the current time on the timeline. Three calendar cases: no other changes (a clear calendar), other changes in the calendar (a co-scheduled Normal change mid-implementation plus a weekend freeze), and conflict (this change overlaps a freeze, surfacing a warning alert below the tile). Full-height dividers line up with the day labels, and a \"View calendar\" button opens in a new tab.",
    render: (s) => <VariationScheduleOverview scenario={s} />,
  },
];

export default function ScheduleTileLab() {
  const [only, setOnly] = useState<Scenario | "all">("all");
  const shown = only === "all" ? SCENARIOS : SCENARIOS.filter((s) => s.id === only);

  return (
    <ThemeProvider>
      <Page>
      <Inner>
        <PageTitle>Scheduled window tile — design exploration</PageTitle>
        <PageSub>
          A new tile for the ticket workspace, sized like the Tasks well, that
          shows where a change is relative to its scheduled implementation
          window. Seven treatments, each shown in the three states a change
          moves through: scheduled and counting down, live now, and overrunning.
          Colors follow the project's calendar (blue upcoming, green active, red
          overrun). Standalone lab page — the prototype is unchanged.
        </PageSub>

        <Controls>
          <ControlLabel>Show state</ControlLabel>
          <FilterButton $active={only === "all"} onClick={() => setOnly("all")}>
            All three
          </FilterButton>
          {SCENARIOS.map((s) => (
            <FilterButton
              key={s.id}
              $active={only === s.id}
              $tone={s.id}
              onClick={() => setOnly(s.id)}
            >
              {s.tabLabel}
            </FilterButton>
          ))}
        </Controls>

        {VARIATIONS.map((v) => (
          <Card key={v.title}>
            <CardTitle>{v.title}</CardTitle>
            <CardDesc>{v.desc}</CardDesc>
            <TileStack>
              {shown.map((s) => (
                <TileFrame key={s.id}>
                  <StateCaption $tone={s.id}>
                    {v.caption ? v.caption(s) : s.stateLabel}
                  </StateCaption>
                  {v.render(s)}
                </TileFrame>
              ))}
            </TileStack>
          </Card>
        ))}
      </Inner>
      </Page>
    </ThemeProvider>
  );
}

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 32px;
`;

const ControlLabel = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${PALETTE.grey[700]};
  margin-right: 4px;
`;

const FilterButton = styled.button<{ $active: boolean; $tone?: Scenario }>`
  border: 1px solid
    ${(p) =>
      p.$active
        ? p.$tone
          ? TONE[p.$tone].solid
          : PALETTE.grey[700]
        : PALETTE.grey[300]};
  background: ${(p) =>
    p.$active
      ? p.$tone
        ? TONE[p.$tone].tint
        : PALETTE.grey[200]
      : PALETTE.white};
  color: ${(p) =>
    p.$active
      ? p.$tone
        ? TONE[p.$tone].fg
        : PALETTE.grey[900]
      : PALETTE.grey[700]};
  font-weight: ${(p) => (p.$active ? 600 : 400)};
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: ${(p) =>
      p.$tone ? TONE[p.$tone].solid : PALETTE.grey[700]};
  }
`;
