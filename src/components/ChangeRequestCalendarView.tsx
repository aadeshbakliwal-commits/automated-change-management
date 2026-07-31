import { useState, useRef, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import {
  ThemeProvider,
  PALETTE,
  DEFAULT_THEME,
  Tag,
  Button,
  IconButton,
  ToggleButton,
  Anchor,
  Drawer,
  LG,
  MD,
  SM,
  Alert,
} from '@zendesk-ui/react-components';
// No Flora equivalent yet — Garden fallbacks (per flora-check).
import ChevronLeftIcon from '@zendeskgarden/svg-icons/src/16/chevron-left-stroke.svg?react';
import ChevronRightIcon from '@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react';
import { getStageTagColors, getStageTagStyle } from './stageColors';
import ChangeTypeLabel from './ChangeTypeLabel';
import RiskPill from './RiskPill';

const CalendarContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: ${PALETTE.white};
`;

// Sticky block holding the title, nav, view toggle, back link, and stats row
// so they stay visible while the calendar/schedule body scrolls.
const StickyHeader = styled.div`
  position: sticky;
  top: 0;
  z-index: 20;
  background: ${PALETTE.white};
  padding-bottom: 8px;
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

const CalendarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${p => p.theme.space.md};
  padding: ${p => p.theme.space.xs} ${p => p.theme.space.sm};
`;

const CalendarTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${p => p.theme.space.md};
`;

const CalendarNav = styled.div`
  display: flex;
  gap: ${p => p.theme.space.xs};
  align-items: center;
`;

const CalendarMonthLabel = styled.span`
  font-size: 18px;
  line-height: 24px;
  font-weight: ${p => p.theme.fontWeights.bold};
  color: ${PALETTE.grey[900]};
`;

// "← Back to month view" link shown under the title after a "+N more" jump.
const BackToViewLink = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  padding: 0;
  margin: 4px 0 0 0;
  cursor: pointer;
  font-size: 13px;
  line-height: 18px;
  font-weight: 600;
  color: ${PALETTE.blue[600]};

  &:hover { text-decoration: underline; }

  svg { width: 12px; height: 12px; }
`;

const StatsRow = styled(MD)`
  margin-top: ${DEFAULT_THEME.space.base * 4}px;
  margin-bottom: ${DEFAULT_THEME.space.base * 4}px;
  color: ${PALETTE.grey[700]};
`;

const ViewToggle = styled.div`
  display: flex;
  gap: ${p => p.theme.space.sm};
  align-items: center;
`;

const CalendarWrapper = styled.div`
  position: relative;
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  grid-auto-rows: 120px;
  gap: 1px;
  background: ${PALETTE.grey[300]};
  border: 1px solid ${PALETTE.grey[300]};
  overflow: visible;
  width: 100%;
  position: relative;
  z-index: 1;
`;

const WeekGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: ${PALETTE.grey[300]};
  border: 1px solid ${PALETTE.grey[300]};
  overflow: hidden;
`;

/* ── Google-Calendar-style time grid ─────────────────────────── */

// Each hour row is 60px tall → 1px = 1 minute
const HOUR_HEIGHT = 60;

const TimeGrid = styled.div`
  display: flex;
  flex-direction: column;
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 4px;
  overflow: hidden;
  background: ${PALETTE.white};
`;

const TimeGridHeader = styled.div`
  display: grid;
  grid-template-columns: 52px repeat(7, minmax(0, 1fr));
  border-bottom: 1px solid ${PALETTE.grey[200]};
  background: ${PALETTE.white};
  position: sticky;
  top: 0;
  z-index: 3;
`;

const TimeGridHeaderCell = styled.div<{ $isToday?: boolean }>`
  padding: 8px 4px;
  text-align: center;
  border-left: 1px solid ${PALETTE.grey[200]};
  &:first-child { border-left: none; }
`;

const TimeGridDayName = styled.div<{ $isToday?: boolean }>`
  font-size: 11px;
  font-weight: 600;
  color: ${p => p.$isToday ? PALETTE.blue[600] : PALETTE.grey[600]};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TimeGridDayNum = styled.div<{ $isToday?: boolean }>`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  margin: 2px auto 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: ${p => p.$isToday ? 700 : 400};
  color: ${p => p.$isToday ? PALETTE.white : PALETTE.grey[900]};
  background: ${p => p.$isToday ? PALETTE.blue[600] : 'transparent'};
`;

const TimeGridBody = styled.div`
  display: grid;
  grid-template-columns: 52px repeat(7, minmax(0, 1fr));
  position: relative;
  height: ${24 * HOUR_HEIGHT}px;
  overflow-y: auto;
`;

const TimeGutter = styled.div`
  position: relative;
  border-right: 1px solid ${PALETTE.grey[200]};
`;

const TimeGutterLabel = styled.div`
  position: absolute;
  right: 6px;
  font-size: 10px;
  color: ${PALETTE.grey[500]};
  line-height: 1;
  transform: translateY(-50%);
  white-space: nowrap;
  user-select: none;
`;

const TimeGridDayCol = styled.div<{ $isToday?: boolean; $hasBlackout?: boolean; $hasMaintenance?: boolean }>`
  position: relative;
  border-left: 1px solid ${PALETTE.grey[200]};
  background: ${p => (p.$hasBlackout || p.$hasMaintenance) ? PALETTE.grey[100] : p.$isToday ? PALETTE.blue[100] + '22' : PALETTE.white};
`;

const HourLine = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px solid ${PALETTE.grey[200]};
  pointer-events: none;
`;

const HalfHourLine = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px dashed ${PALETTE.grey[100]};
  pointer-events: none;
`;

const TimeGridEvent = styled.div<{ $type: string; $hasConflict?: boolean }>`
  position: absolute;
  left: 2px;
  right: 2px;
  border-radius: 4px;
  padding: 2px 6px;
  overflow: hidden;
  cursor: pointer;
  z-index: 2;
  border-left: 3px solid ${p => {
    switch (p.$type) {
      case 'Emergency': return PALETTE.red[600];
      case 'Standard':  return PALETTE.green[600];
      case 'Normal':    return PALETTE.blue[500];
      default:          return PALETTE.grey[400];
    }
  }};
  background: ${p => {
    if (p.$hasConflict) return PALETTE.red[100];
    switch (p.$type) {
      case 'Emergency': return PALETTE.red[100];
      case 'Standard':  return PALETTE.green[100];
      case 'Normal':    return PALETTE.blue[100];
      default:          return PALETTE.grey[100];
    }
  }};
  &:hover { filter: brightness(0.96); }
`;

const TimeGridEventTitle = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 14px;
`;

const TimeGridEventTime = styled.div`
  font-size: 10px;
  color: ${PALETTE.grey[600]};
  line-height: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

/* All-day banner row in week view — for freeze/maintenance windows */
const AllDayRow = styled.div`
  display: grid;
  grid-template-columns: 52px repeat(7, minmax(0, 1fr));
  border-bottom: 1px solid ${PALETTE.grey[200]};
  background: ${PALETTE.white};
  min-height: 28px;
`;

const AllDayGutter = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 6px;
  font-size: 9px;
  color: ${PALETTE.grey[500]};
  border-right: 1px solid ${PALETTE.grey[200]};
  user-select: none;
`;

const AllDayCell = styled.div`
  position: relative;
  border-left: 1px solid ${PALETTE.grey[200]};
  padding: 2px 3px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const AllDayBanner = styled.div<{ $variant: 'freeze' | 'maintenance' }>`
  font-size: 10px;
  font-weight: 700;
  line-height: 18px;
  padding: 0 6px;
  border-radius: 3px;
  background: ${p => p.$variant === 'freeze' ? PALETTE.red[100] : PALETTE.green[100]};
  color: ${p => p.$variant === 'freeze' ? PALETTE.red[700] : PALETTE.green[700]};
  border-left: 3px solid ${p => p.$variant === 'freeze' ? PALETTE.red[500] : PALETTE.green[500]};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
`;

const CurrentTimeLine = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: ${PALETTE.red[600]};
  z-index: 4;
  pointer-events: none;

  &::before {
    content: '';
    position: absolute;
    left: -4px;
    top: -4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${PALETTE.red[600]};
  }
`;

/* ── Schedule view ─────────────────────────────────────────────── */

const ScheduleContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const ScheduleDayGroup = styled.section`
  display: flex;
  flex-direction: column;
`;

const ScheduleDayHeader = styled.div<{ $isToday?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0 8px;
  border-bottom: 1px solid ${PALETTE.grey[200]};
  position: sticky;
  top: 0;
  background: ${PALETTE.white};
  z-index: 2;
`;

const ScheduleDayBadge = styled.div<{ $isToday?: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${p => p.$isToday ? PALETTE.blue[600] : 'transparent'};
  color: ${p => p.$isToday ? PALETTE.white : PALETTE.grey[900]};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
`;

const ScheduleDayLabel = styled.div`
  display: flex;
  flex-direction: column;
`;

const ScheduleDayName = styled.span`
  font-size: 11px;
  font-weight: 600;
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  line-height: 1.2;
`;

const ScheduleDayFull = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  line-height: 1.4;
`;

const ScheduleEventList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const ScheduleEventRow = styled.li<{ $type?: string; $isWindow?: boolean; $windowVariant?: 'freeze' | 'maintenance' }>`
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 0;
  align-items: stretch;
  border-bottom: 1px solid ${PALETTE.grey[100]};
  cursor: ${p => p.$isWindow ? 'default' : 'pointer'};

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: ${p => p.$isWindow ? 'transparent' : PALETTE.grey[100]};
  }

  &:focus-visible {
    outline: 2px solid ${PALETTE.blue[600]};
    outline-offset: -2px;
    border-radius: 4px;
  }
`;

const ScheduleTimeCol = styled.div`
  padding: 12px 16px 12px 0;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
`;

const ScheduleTime = styled.span`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  white-space: nowrap;
  line-height: 20px;
`;

const ScheduleEventContent = styled.div<{ $type?: string; $isWindow?: boolean; $windowVariant?: 'freeze' | 'maintenance'; $hasConflict?: boolean }>`
  border-left: 3px solid ${p => {
    if (p.$isWindow) return p.$windowVariant === 'freeze' ? PALETTE.red[500] : PALETTE.green[500];
    if (p.$hasConflict) return PALETTE.red[600];
    switch (p.$type) {
      case 'Emergency': return PALETTE.red[600];
      case 'Standard': return PALETTE.green[600];
      case 'Normal': return PALETTE.blue[600];
      default: return PALETTE.grey[400];
    }
  }};
  background: ${p => {
    if (p.$isWindow) return p.$windowVariant === 'freeze' ? PALETTE.red[100] : PALETTE.green[100];
    if (p.$hasConflict) return PALETTE.red[100];
    switch (p.$type) {
      case 'Emergency': return PALETTE.red[50] ?? PALETTE.red[100];
      case 'Standard': return PALETTE.green[50] ?? PALETTE.green[100];
      case 'Normal': return PALETTE.blue[50] ?? PALETTE.blue[100];
      default: return PALETTE.grey[50] ?? PALETTE.grey[100];
    }
  }};
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  border-radius: 0 6px 6px 0;
  margin: 4px 0;
`;

const ScheduleEventTitle = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  flex: 1;
  line-height: 20px;
`;

const ScheduleEventMeta = styled.span`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  line-height: 20px;
  white-space: nowrap;
`;

const ScheduleEmptyDay = styled.div`
  padding: 12px 0 12px 0;
  font-size: 13px;
  color: ${PALETTE.grey[500]};
  font-style: italic;
`;

const ScheduleWindowTag = styled.span<{ $variant: 'freeze' | 'maintenance' }>`
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 10px;
  letter-spacing: 0.3px;
  background: ${p => p.$variant === 'freeze' ? PALETTE.red[100] : PALETTE.green[100]};
  color: ${p => p.$variant === 'freeze' ? PALETTE.red[700] : PALETTE.green[700]};
  border: 1px solid ${p => p.$variant === 'freeze' ? PALETTE.red[300] : PALETTE.green[300]};
  flex-shrink: 0;
`;

const WeekRow = styled.div`
  display: grid;
  grid-template-columns: 80px repeat(7, minmax(0, 1fr));
  gap: 1px;
  background: ${PALETTE.grey[300]};
`;

const TimeLabel = styled(SM)`
  background: ${PALETTE.grey[100]};
  padding: ${p => p.theme.space.sm};
  color: ${PALETTE.grey[600]};
  text-align: right;
`;

const DayHeader = styled.div`
  background: ${PALETTE.grey[100]};
  padding: 6px;
  text-align: center;
  font-size: 11px;
  line-height: 16px;
  font-weight: ${p => p.theme.fontWeights.semibold};
  color: ${PALETTE.grey[800]};
`;

const DayCell = styled.div<{ $isToday?: boolean; $isOtherMonth?: boolean; $hasBlackout?: boolean; $hasMaintenance?: boolean }>`
  background: ${props => {
    if (props.$hasBlackout || props.$hasMaintenance) return PALETTE.grey[100];
    return PALETTE.white;
  }};
  padding: 0;
  position: relative;
  overflow: visible;
  display: flex;
  flex-direction: column;
  z-index: 1;
`;

const DateHeaderArea = styled.div<{ $isToday?: boolean; $hasBlackout?: boolean; $hasMaintenance?: boolean }>`
  height: 24px;
  min-height: 24px;
  padding: 4px;
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-shrink: 0;
  background: ${props => {
    if (props.$isToday) return PALETTE.blue[100];
    return PALETTE.grey[100];
  }};
  border-bottom: 1px solid ${PALETTE.grey[300]};
  pointer-events: none;
`;

const EventsArea = styled.div`
  flex: 1;
  position: relative;
  min-height: 50px;
  background: transparent;
`;

const WeekDayCell = styled.div<{ $hasBlackout?: boolean; $hasMaintenance?: boolean }>`
  background: ${props => (props.$hasBlackout || props.$hasMaintenance) ? PALETTE.grey[100] : PALETTE.white};
  min-height: 60px;
  padding: ${p => p.theme.space.xs};
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${p => p.theme.space.xxs};
`;

const DayNumber = styled.div<{ $isToday?: boolean }>`
  font-size: 12px;
  line-height: 14px;
  font-weight: ${props => props.$isToday ? props.theme.fontWeights.semibold : props.theme.fontWeights.regular};
  color: ${props => props.$isToday ? PALETTE.blue[700] : PALETTE.grey[800]};
  pointer-events: none;
`;


const EventsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  position: relative;
`;

const SpanningEvent = styled.div<{ $type: string; $hasConflict?: boolean; $span: number; $column: number }>`
  position: absolute;
  left: ${props => `calc((100% / 7) * ${props.$column - 1} + ${(props.$column - 1) * 1}px + 6px)`};
  width: ${props => `calc((100% / 7) * ${props.$span} + ${(props.$span - 1) * 1}px - 12px)`};
  height: 24px;
  background: ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[100];
      case 'Standard': return PALETTE.green[100];
      case 'Normal': return PALETTE.blue[100];
      default: return PALETTE.grey[100];
    }
  }};
  border: 1px solid ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[300];
      case 'Standard': return PALETTE.green[300];
      case 'Normal': return PALETTE.blue[300];
      default: return PALETTE.grey[300];
    }
  }};
  border-left: 3px solid ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[600];
      case 'Standard': return PALETTE.green[600];
      case 'Normal': return PALETTE.blue[600];
      default: return PALETTE.grey[500];
    }
  }};
  padding: 3px 8px;
  border-radius: 6px;
  cursor: pointer;
  z-index: 10;
  transition: box-shadow 0.2s;
  display: flex;
  align-items: center;
  pointer-events: auto;

  &:hover {
    box-shadow: ${p => p.theme.shadows.md('0 2px 6px', '0 0 0')};
    z-index: 20;
  }

`;

// Long spanning bar for freeze / maintenance windows — grey background (disabled state),
// but retain the original red/green pill text + border to signal type.
const WINDOW_BAR_STYLE = {
  freeze: { bg: PALETTE.red[100], fg: PALETTE.red[700], border: PALETTE.red[400] },
  maintenance: { bg: PALETTE.green[100], fg: PALETTE.green[700], border: PALETTE.green[400] },
};

const SpanningWindow = styled.div<{ $variant: 'freeze' | 'maintenance'; $span: number; $column: number }>`
  position: absolute;
  left: ${props => `calc((100% / 7) * ${props.$column - 1} + ${(props.$column - 1) * 1}px + 6px)`};
  width: ${props => `calc((100% / 7) * ${props.$span} + ${(props.$span - 1) * 1}px - 12px)`};
  height: 24px;
  background: ${props => WINDOW_BAR_STYLE[props.$variant].bg};
  color: ${props => WINDOW_BAR_STYLE[props.$variant].fg};
  border: 1px solid ${props => WINDOW_BAR_STYLE[props.$variant].border};
  border-left: 3px solid ${props => WINDOW_BAR_STYLE[props.$variant].border};
  padding: 3px 8px;
  border-radius: 6px;
  cursor: pointer;
  z-index: 10;
  transition: box-shadow 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 9px;
  line-height: 14px;
  font-weight: ${p => p.theme.fontWeights.semibold};
  letter-spacing: 0.3px;
  pointer-events: auto;

  &:hover {
    box-shadow: ${p => p.theme.shadows.md('0 2px 6px', '0 0 0')};
    z-index: 20;
  }
`;

const WindowBarName = styled.span`
  font-weight: ${p => p.theme.fontWeights.regular};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ChangeBlockHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  overflow: hidden;
`;

const ChangeBlockBadge = styled.span<{ $type: string }>`
  font-size: 9px;
  line-height: 12px;
  font-weight: ${p => p.theme.fontWeights.semibold};
  padding: 0 3px;
  border-radius: 2px;
  flex-shrink: 0;
  background: ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[700];
      case 'Standard': return PALETTE.blue[700];
      case 'Normal': return PALETTE.grey[700];
      default: return PALETTE.grey[600];
    }
  }};
  color: ${PALETTE.white};
`;

const ConflictBadge = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${PALETTE.yellow[300]};
  color: ${PALETTE.red[700]};
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
`;

const ChangeBlockTitle = styled.div`
  font-size: 11px;
  line-height: 16px;
  font-weight: ${p => p.theme.fontWeights.medium};
  color: ${PALETTE.grey[800]};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
`;

const ChangeBlockMeta = styled.div`
  font-size: 10px;
  line-height: 12px;
  color: ${PALETTE.grey[600]};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ChangeBlock = styled.div<{ $type: string; $hasConflict?: boolean; $position?: string }>`
  background: ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[100];
      case 'Standard': return PALETTE.green[100];
      case 'Normal': return PALETTE.blue[100];
      default: return PALETTE.grey[100];
    }
  }};
  border-left: 3px solid ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[600];
      case 'Standard': return PALETTE.green[600];
      case 'Normal': return PALETTE.blue[600];
      default: return PALETTE.grey[500];
    }
  }};
  border-radius: 6px;
  padding: 2px 6px;
  cursor: pointer;
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: ${p => p.theme.shadows.md('0 2px 6px', '0 0 0')};
  }
`;

// Status pill colors come from the shared stage palette (single source of truth).
const StatusPill = styled.span<{ $status: string }>`
  flex-shrink: 0;
  margin-left: auto;
  font-size: 10px;
  line-height: 16px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 10px;
  white-space: nowrap;
  background: ${props => getStageTagColors(props.$status).background};
  color: ${props => getStageTagColors(props.$status).color};
`;

const ChangeBlockId = styled.span`
  font-size: 9px;
  line-height: 12px;
  font-weight: ${p => p.theme.fontWeights.semibold};
  color: ${PALETTE.grey[700]};
  flex-shrink: 0;
`;

// ── Overflow / +N more ────────────────────────────────────────────

const MoreChip = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
  line-height: 16px;
  padding: 1px 6px;
  border-radius: 10px;
  border: 1px solid ${PALETTE.blue[300]};
  background: ${PALETTE.blue[50] ?? PALETTE.blue[100]};
  color: ${PALETTE.blue[700]};
  cursor: pointer;
  white-space: nowrap;
  margin-top: 2px;
  width: calc(100% - 12px);
  margin-left: 6px;
  transition: background 0.15s;
  &:hover { background: ${PALETTE.blue[100]}; }
  &:focus-visible { outline: 2px solid ${PALETTE.blue[600]}; outline-offset: 1px; }
`;

const WeekMoreChip = styled.button`
  position: absolute;
  left: 2px;
  right: 2px;
  font-size: 10px;
  font-weight: 600;
  line-height: 16px;
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid ${PALETTE.blue[300]};
  background: ${PALETTE.blue[50] ?? PALETTE.blue[100]};
  color: ${PALETTE.blue[700]};
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
  z-index: 3;
  &:hover { background: ${PALETTE.blue[100]}; }
  &:focus-visible { outline: 2px solid ${PALETTE.blue[600]}; outline-offset: 1px; }
`;

const DayCountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  padding: 0 7px;
  border-radius: 10px;
  background: ${PALETTE.blue[100]};
  color: ${PALETTE.blue[700]};
  border: 1px solid ${PALETTE.blue[200]};
  margin-left: 8px;
  flex-shrink: 0;
`;

// Floating popover panel shown when user clicks "+N more"
const PopoverOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
`;

const PopoverPanel = styled.div`
  position: fixed;
  z-index: 101;
  width: 280px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  overflow: hidden;
`;

const PopoverHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px 8px;
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

const PopoverTitle = styled.span`
  font-size: 13px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
`;

const PopoverClose = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: ${PALETTE.grey[600]};
  font-size: 16px;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  &:hover { background: ${PALETTE.grey[100]}; }
`;

const PopoverList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 6px 0;
  max-height: 320px;
  overflow-y: auto;
`;

const PopoverItem = styled.li<{ $type?: string; $isWindow?: boolean; $windowVariant?: 'freeze' | 'maintenance'; $hasConflict?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  cursor: ${p => p.$isWindow ? 'default' : 'pointer'};
  border-left: 3px solid ${p => {
    if (p.$isWindow) return p.$windowVariant === 'freeze' ? PALETTE.red[500] : PALETTE.green[500];
    if (p.$hasConflict) return PALETTE.red[600];
    switch (p.$type) {
      case 'Emergency': return PALETTE.red[600];
      case 'Standard': return PALETTE.green[600];
      case 'Normal': return PALETTE.blue[600];
      default: return PALETTE.grey[400];
    }
  }};
  margin: 2px 8px;
  border-radius: 0 6px 6px 0;
  background: ${p => {
    if (p.$isWindow) return p.$windowVariant === 'freeze' ? PALETTE.red[100] : PALETTE.green[100];
    if (p.$hasConflict) return PALETTE.red[100];
    switch (p.$type) {
      case 'Emergency': return PALETTE.red[50] ?? PALETTE.red[100];
      case 'Standard': return PALETTE.green[50] ?? PALETTE.green[100];
      case 'Normal': return PALETTE.blue[50] ?? PALETTE.blue[100];
      default: return PALETTE.grey[50] ?? PALETTE.grey[100];
    }
  }};
  &:hover { filter: brightness(0.97); }
`;

const PopoverItemLabel = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const PopoverItemMeta = styled.span`
  font-size: 11px;
  color: ${PALETTE.grey[600]};
  white-space: nowrap;
  flex-shrink: 0;
`;

const PopoverWindowTag = styled.span<{ $variant: 'freeze' | 'maintenance' }>`
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 8px;
  background: ${p => p.$variant === 'freeze' ? PALETTE.red[100] : PALETTE.green[100]};
  color: ${p => p.$variant === 'freeze' ? PALETTE.red[700] : PALETTE.green[700]};
  border: 1px solid ${p => p.$variant === 'freeze' ? PALETTE.red[300] : PALETTE.green[300]};
  flex-shrink: 0;
`;

// Calendar legend (4.2)

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: ${p => p.theme.space.xs} ${p => p.theme.space.md};
  padding: ${p => p.theme.space.xs} 0;
`;

const FieldLabel = styled(MD)`
  color: ${PALETTE.grey[700]};
  padding: ${p => p.theme.space.xs} 0;
`;

const FieldValue = styled(MD)`
  color: ${PALETTE.grey[800]};
  padding: ${p => p.theme.space.xs} 0;
  display: flex;
  align-items: center;
  gap: ${p => p.theme.space.xs};
`;

const Separator = styled.div`
  height: 1px;
  background: ${PALETTE.grey[300]};
  margin: ${p => p.theme.space.sm} 0;
`;

const StyledHeader = styled(Drawer.Header)`
  padding-left: 20px !important;
  padding-right: 20px !important;
`;

const StyledBody = styled(Drawer.Body)`
  padding: 20px !important;
`;

const StyledFooter = styled(Drawer.Footer)`
  border-top: 1px solid ${PALETTE.grey[300]};
  padding: 20px !important;
`;

const DrawerBodyContent = styled.div``;

const ChangeIdLink = styled(Anchor)`
  display: inline-block;
`;

const DrawerTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  font-weight: ${p => p.theme.fontWeights.semibold};
  margin-bottom: ${p => p.theme.space.md};
`;

const WindowTagRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${p => p.theme.space.xs};
  margin-bottom: ${p => p.theme.space.sm};
`;

const PageDescriptionText = styled(MD)`
  color: ${PALETTE.grey[600]};
  margin-bottom: ${p => p.theme.space.md};
`;

const ChangeDescription = styled.div`
  margin-top: ${p => p.theme.space.md};
  margin-bottom: ${p => p.theme.space.md};
`;

const DescriptionLabel = styled(MD)`
  color: ${PALETTE.grey[600]};
  margin-bottom: ${p => p.theme.space.xs};
`;

const DescriptionText = styled(MD)`
  color: ${PALETTE.grey[800]};
  line-height: ${p => p.theme.lineHeights.md};
`;

interface ChangeRequest {
  id: string;
  subject: string;
  type: string;
  status: string;
  risk: number;
  scheduled: string;
  scheduledEnd?: string;
  owner: string;
}

interface BlackoutWindow {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  owner?: string;
  notes?: string;
}

interface ChangeRequestCalendarViewProps {
  data: ChangeRequest[];
  onSelectRequest: (id: string, subject: string) => void;
}

// Policy-derived windows (4.2). In production these are extracted dynamically
// from the active Change Policy; mocked here for the prototype.
const blackoutWindows: BlackoutWindow[] = [
  { id: 'security-audit', name: 'Security Audit Freeze', startDate: '2026-05-28', endDate: '2026-05-30', owner: 'Security team', notes: 'No changes to audited systems during the audit window.' },
  { id: 'month-end-freeze', name: 'Month-End Freeze', startDate: '2026-06-29', endDate: '2026-07-01', owner: 'Change advisory board', notes: 'No non-emergency changes during the month-end close window.' },

  { id: 'holiday-freeze', name: 'Q4 Holiday Freeze', startDate: '2026-12-15', endDate: '2027-01-03', owner: 'Change advisory board', notes: 'No non-emergency changes during Q4 close window.' },
];

const maintenanceWindows: BlackoutWindow[] = [
  { id: 'monthly-maintenance', name: 'Monthly Maintenance', startDate: '2026-05-15', endDate: '2026-05-16', owner: 'IT operations', notes: 'Scheduled infrastructure maintenance window.' },
  { id: 'weekend-patch', name: 'Weekend Patch Window', startDate: '2026-05-23', endDate: '2026-05-24', owner: 'IT operations', notes: 'Routine patching across non-critical systems.' },
];

const getRiskLevel = (risk: number) => {
  if (risk >= 70) return { level: 'High', hue: 'red' as const };
  if (risk >= 40) return { level: 'Medium', hue: 'yellow' as const };
  return { level: 'Low', hue: 'kale' as const };
};

// Format a Date to a local (not UTC) YYYY-MM-DD string, so day cells built in
// local time line up with window date strings (avoids the off-by-one bleed).
const toLocalDateStr = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Format "2026-05-15 02:00 UTC" → "May 15, 2026, 2:00 AM UTC" (consistent app-wide format).
const formatDateTime = (scheduled: string) => {
  const match = scheduled.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})\s+UTC$/);
  if (!match) return scheduled;
  const [, year, month, day, hourStr, minute] = match;
  const monthName = MONTHS_SHORT[parseInt(month, 10) - 1];
  let hour = parseInt(hourStr, 10);
  const period = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${monthName} ${parseInt(day, 10)}, ${year}, ${hour}:${minute} ${period} UTC`;
};

// Format "2026-05-15 02:00 UTC" or "2026-05-15" → "May 15, 2026".
const formatDateOnly = (value: string) => {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return value;
  const [, year, month, day] = match;
  return `${MONTHS_SHORT[parseInt(month, 10) - 1]} ${parseInt(day, 10)}, ${year}`;
};

export default function ChangeRequestCalendarView(props: ChangeRequestCalendarViewProps) {
  return (
    <ThemeProvider>
      <ChangeRequestCalendarViewContent {...props} />
    </ThemeProvider>
  );
}

function ChangeRequestCalendarViewContent({ data: rawData, onSelectRequest }: ChangeRequestCalendarViewProps) {
  // The change calendar only surfaces changes once they've moved past the
  // approval gate — Draft and Pending approval changes aren't shown in any
  // view (month, week, or schedule). Filter once here so every view stays
  // consistent.
  const data = useMemo(
    () => rawData.filter(c => c.status !== 'Draft' && c.status !== 'Pending approval'),
    [rawData],
  );

  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'schedule'>('month');
  const [selectedChange, setSelectedChange] = useState<ChangeRequest | null>(null);
  const [selectedWindow, setSelectedWindow] = useState<(BlackoutWindow & { variant: 'freeze' | 'maintenance' }) | null>(null);
  // The view the user came from before jumping to schedule (for the "back" affordance).
  const [returnToView, setReturnToView] = useState<'month' | 'week' | null>(null);
  // Date string the schedule view should auto-scroll to after a "+N more" jump.
  const [scrollToDate, setScrollToDate] = useState<string | null>(null);
  // Refs to each schedule day group, keyed by YYYY-MM-DD, so we can scroll one into view.
  const scheduleDayRefs = useRef<Record<string, HTMLElement | null>>({});

  // Jump to schedule view for the week containing a given date, remembering where we came from.
  const jumpToSchedule = (e: React.MouseEvent, dateStr: string) => {
    e.stopPropagation();
    setReturnToView(viewMode === 'schedule' ? (returnToView ?? 'month') : (viewMode as 'month' | 'week'));
    setCurrentDate(new Date(dateStr + 'T12:00:00'));
    setScrollToDate(dateStr);
    setViewMode('schedule');
  };

  // After switching to schedule with a target date, scroll that day into view.
  useEffect(() => {
    if (viewMode === 'schedule' && scrollToDate) {
      const el = scheduleDayRefs.current[scrollToDate];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setScrollToDate(null);
    }
  }, [viewMode, scrollToDate]);

  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    setCurrentDate(newDate);
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setCurrentDate(newDate);
  };

  // Returns the 7 days of the current schedule week (same as week view)
  const getScheduleDays = (): Date[] => {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  };

  // All events (change requests + windows) for a single day, sorted by time
  const getScheduleItemsForDay = (date: Date) => {
    const dateStr = toLocalDateStr(date);
    const items: Array<{ kind: 'change'; data: ChangeRequest } | { kind: 'window'; data: BlackoutWindow & { variant: 'freeze' | 'maintenance' } }> = [];

    data.forEach(change => {
      const start = new Date(change.scheduled);
      const duration = getChangeDuration(change);
      const end = new Date(start);
      end.setDate(end.getDate() + duration - 1);
      if (dateStr >= toLocalDateStr(start) && dateStr <= toLocalDateStr(end)) {
        items.push({ kind: 'change', data: change });
      }
    });

    const allWindows = [
      ...blackoutWindows.map(w => ({ ...w, variant: 'freeze' as const })),
      ...maintenanceWindows.map(w => ({ ...w, variant: 'maintenance' as const })),
    ];
    allWindows.forEach(win => {
      if (dateStr >= win.startDate && dateStr <= win.endDate) {
        items.push({ kind: 'window', data: win });
      }
    });

    return items;
  };

  const formatScheduleTime = (scheduled: string) => {
    const match = scheduled.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
    if (!match) return 'All day';
    let hour = parseInt(match[4], 10);
    const min = match[5];
    const period = hour >= 12 ? 'pm' : 'am';
    hour = hour % 12 || 12;
    return `${hour}:${min} ${period}`;
  };


  const getMonthDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days: Date[] = [];
    const currentDay = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }

    return days;
  };

  const getMonthWeeks = (): Date[][] => {
    const days = getMonthDays();
    const weeks: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  };

  const getEventsForWeek = (weekDays: Date[]) => {
    const events: any[] = [];
    const processedEvents = new Set();

    data.forEach(change => {
      if (processedEvents.has(change.id)) return;

      const changeStartDate = new Date(change.scheduled);
      const changeDuration = getChangeDuration(change);
      const changeEndDate = new Date(changeStartDate);
      changeEndDate.setDate(changeEndDate.getDate() + changeDuration - 1);

      // Check if this event intersects with this week
      const weekStart = weekDays[0];
      const weekEnd = weekDays[6];

      if (changeStartDate <= weekEnd && changeEndDate >= weekStart) {
        // Find which column this event starts in this week
        let startColumn = 0;
        let span = 0;

        for (let i = 0; i < weekDays.length; i++) {
          const day = weekDays[i];
          const dayStr = toLocalDateStr(day);
          const startStr = toLocalDateStr(changeStartDate);
          const endStr = toLocalDateStr(changeEndDate);

          if (dayStr >= startStr && dayStr <= endStr) {
            if (startColumn === 0) startColumn = i + 1;
            span++;
          }
        }

        if (span > 0) {
          events.push({
            ...change,
            startColumn,
            endColumn: startColumn + span - 1,
            span,
            duration: changeDuration,
            lane: 0 // Will be assigned later
          });
          processedEvents.add(change.id);
        }
      }
    });

    // Assign lanes to prevent overlaps
    events.sort((a, b) => {
      if (a.startColumn !== b.startColumn) return a.startColumn - b.startColumn;
      return b.span - a.span; // Longer events first
    });

    const lanes: any[][] = [];
    events.forEach(event => {
      // Find the first lane where this event doesn't overlap
      let assignedLane = -1;
      for (let i = 0; i < lanes.length; i++) {
        const lane = lanes[i];
        const overlaps = lane.some(existingEvent => {
          // Check if events overlap
          return !(event.endColumn < existingEvent.startColumn || event.startColumn > existingEvent.endColumn);
        });
        if (!overlaps) {
          assignedLane = i;
          break;
        }
      }

      if (assignedLane === -1) {
        // Create new lane
        assignedLane = lanes.length;
        lanes.push([]);
      }

      event.lane = assignedLane;
      lanes[assignedLane].push(event);
    });

    return events;
  };

  // Compute freeze/maintenance window segments that intersect this week,
  // rendered as long spanning bars (like change events).
  const getWindowsForWeek = (weekDays: Date[]) => {
    const segments: any[] = [];
    const weekStartStr = toLocalDateStr(weekDays[0]);
    const weekEndStr = toLocalDateStr(weekDays[6]);

    const allWindows = [
      ...blackoutWindows.map(w => ({ ...w, variant: 'freeze' as const })),
      ...maintenanceWindows.map(w => ({ ...w, variant: 'maintenance' as const })),
    ];

    allWindows.forEach(win => {
      // win.startDate / endDate are already YYYY-MM-DD strings — compare directly.
      if (win.startDate > weekEndStr || win.endDate < weekStartStr) return;

      let startColumn = 0;
      let span = 0;
      for (let i = 0; i < weekDays.length; i++) {
        const dayStr = toLocalDateStr(weekDays[i]);
        if (dayStr >= win.startDate && dayStr <= win.endDate) {
          if (startColumn === 0) startColumn = i + 1;
          span++;
        }
      }
      if (span > 0) {
        segments.push({ ...win, startColumn, span });
      }
    });

    return segments;
  };

  const getWeekDays = (): Date[] => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isOtherMonth = (date: Date) => {
    return date.getMonth() !== currentDate.getMonth();
  };

  const hasBlackout = (date: Date) => {
    const d = toLocalDateStr(date);
    return blackoutWindows.some(window => d >= window.startDate && d <= window.endDate);
  };

  const hasMaintenance = (date: Date) => {
    const d = toLocalDateStr(date);
    return maintenanceWindows.some(window => d >= window.startDate && d <= window.endDate);
  };

  const getChangeDuration = (change: ChangeRequest) => {
    if (!change.scheduledEnd) return 1;

    const startDate = new Date(change.scheduled);
    const endDate = new Date(change.scheduledEnd);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1; // Include both start and end days
  };

  const getChangesForDate = (date: Date) => {
    const dateStr = toLocalDateStr(date);
    return data.filter(change => {
      const changeStartDate = new Date(change.scheduled);
      const changeDuration = getChangeDuration(change);
      const changeEndDate = new Date(changeStartDate);
      changeEndDate.setDate(changeEndDate.getDate() + changeDuration - 1);
      return dateStr >= toLocalDateStr(changeStartDate) && dateStr <= toLocalDateStr(changeEndDate);
    }).map(change => {
      const changeStartDate = new Date(change.scheduled);
      const changeDuration = getChangeDuration(change);
      const changeEndDate = new Date(changeStartDate);
      changeEndDate.setDate(changeEndDate.getDate() + changeDuration - 1);
      const isStart = dateStr === toLocalDateStr(changeStartDate);
      const isEnd = dateStr === toLocalDateStr(changeEndDate);
      const position = changeDuration === 1 ? 'single' : isStart ? 'start' : isEnd ? 'end' : 'middle';
      return { ...change, position, isStart, isEnd, duration: changeDuration };
    });
  };

  const hasConflict = (change: ChangeRequest) => {
    const changeStart = toLocalDateStr(new Date(change.scheduled));
    const changeEnd = change.scheduledEnd
      ? toLocalDateStr(new Date(change.scheduledEnd))
      : changeStart;
    return blackoutWindows.some(w => changeStart <= w.endDate && changeEnd >= w.startDate);
  };

  const handleChangeClick = (change: ChangeRequest) => {
    setSelectedChange(change);
  };

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // ── Google-Calendar-style week view ──────────────────────────
  const HOUR_H = 60; // px per hour
  const todayStr = toLocalDateStr(new Date());
  const now = new Date();
  const currentMinuteOffset = now.getHours() * HOUR_H + (now.getMinutes() / 60) * HOUR_H;

  const parseScheduledTime = (scheduled: string) => {
    const m = scheduled.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})\s+UTC$/);
    if (!m) return { hour: 9, minute: 0 };
    return { hour: parseInt(m[4], 10), minute: parseInt(m[5], 10) };
  };

  const getEventsForDayCol = (date: Date) => {
    const dateStr = toLocalDateStr(date);
    return data.filter(c => {
      const m = c.scheduled.match(/^(\d{4})-(\d{2})-(\d{2})/);
      return m ? m[0] === dateStr : false;
    });
  };

  const fmtHourLabel = (h: number) =>
    h === 0 ? '' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;

  const fmtShortTime = (hour: number, min: number) => {
    const ampm = hour < 12 ? 'AM' : 'PM';
    const h = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return min === 0 ? `${h} ${ampm}` : `${h}:${String(min).padStart(2, '0')} ${ampm}`;
  };

  const weekViewDays: Date[] = getWeekDays();

  // Build per-day window lists for the all-day banner row
  const weekWindowsPerDay = weekViewDays.map(date => {
    const dateStr = toLocalDateStr(date);
    const allWindows = [
      ...blackoutWindows.map(w => ({ ...w, variant: 'freeze' as const })),
      ...maintenanceWindows.map(w => ({ ...w, variant: 'maintenance' as const })),
    ];
    return allWindows.filter(w => dateStr >= w.startDate && dateStr <= w.endDate);
  });
  const hasAnyAllDay = weekWindowsPerDay.some(ws => ws.length > 0);

  const weekViewNode = (
    <TimeGrid>
      <TimeGridHeader>
        <div style={{ borderRight: `1px solid ${PALETTE.grey[200]}` }} />
        {weekViewDays.map((date, i) => {
          const today = toLocalDateStr(date) === todayStr;
          const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
          const dayNum = date.getDate();
          return (
            <TimeGridHeaderCell key={i} $isToday={today}>
              <TimeGridDayName $isToday={today}>{dayName}</TimeGridDayName>
              <TimeGridDayNum $isToday={today}>{dayNum}</TimeGridDayNum>
            </TimeGridHeaderCell>
          );
        })}
      </TimeGridHeader>

      {/* All-day banner row — only rendered when at least one window spans this week */}
      {hasAnyAllDay && (
        <AllDayRow>
          <AllDayGutter>all-day</AllDayGutter>
          {weekViewDays.map((date, dayIndex) => {
            const wins = weekWindowsPerDay[dayIndex];
            return (
              <AllDayCell key={dayIndex}>
                {wins.map(win => (
                  <AllDayBanner
                    key={win.id}
                    $variant={win.variant}
                    title={win.name}
                    onClick={() => setSelectedWindow(win)}
                  >
                    {win.variant === 'freeze' ? 'FREEZE' : 'MAINT.'} {win.name}
                  </AllDayBanner>
                ))}
              </AllDayCell>
            );
          })}
        </AllDayRow>
      )}

      <div style={{ overflowY: 'auto', maxHeight: 580 }}>
        <TimeGridBody>
          <TimeGutter>
            {Array.from({ length: 24 }, (_, h) => (
              <TimeGutterLabel key={h} style={{ top: h * HOUR_H }}>
                {fmtHourLabel(h)}
              </TimeGutterLabel>
            ))}
          </TimeGutter>

          {weekViewDays.map((date, dayIndex) => {
            const today = toLocalDateStr(date) === todayStr;
            const events = getEventsForDayCol(date);
            const blackout = hasBlackout(date);
            const maintenance = hasMaintenance(date);
            const MAX_WEEK_COLS = 3;

            // Group events by overlapping time slots; assign a column within each group
            type WeekEventLayout = { change: ChangeRequest; col: number; totalCols: number; topPx: number; heightPx: number };
            const laid: WeekEventLayout[] = [];
            const sorted = [...events].sort((a, b) => {
              const { hour: ah, minute: am } = parseScheduledTime(a.scheduled);
              const { hour: bh, minute: bm } = parseScheduledTime(b.scheduled);
              return (ah * 60 + am) - (bh * 60 + bm);
            });

            sorted.forEach(change => {
              const { hour, minute } = parseScheduledTime(change.scheduled);
              const topPx = hour * HOUR_H + (minute / 60) * HOUR_H;
              const durationH = change.scheduledEnd ? Math.max(1, getChangeDuration(change)) : 1;
              const heightPx = Math.max(24, durationH * HOUR_H - 4);
              // Find concurrent events already laid out
              const concurrent = laid.filter(e => topPx < e.topPx + e.heightPx && topPx + heightPx > e.topPx);
              const usedCols = new Set(concurrent.map(e => e.col));
              let col = 0;
              while (usedCols.has(col)) col++;
              // Update totalCols for all concurrent events
              const totalCols = Math.max(col + 1, ...concurrent.map(e => e.totalCols));
              concurrent.forEach(e => { e.totalCols = totalCols; });
              laid.push({ change, col, totalCols, topPx, heightPx });
            });

            // Per hour-slot overflow: find hours that have more than MAX_WEEK_COLS concurrent events
            const overflowHours = new Map<number, { hidden: ChangeRequest[]; top: number }>();
            for (let h = 0; h < 24; h++) {
              const slotTop = h * HOUR_H;
              const inSlot = laid.filter(e => e.topPx < slotTop + HOUR_H && e.topPx + e.heightPx > slotTop);
              if (inSlot.length > MAX_WEEK_COLS) {
                const hidden = inSlot.slice(MAX_WEEK_COLS).map(e => e.change);
                if (!overflowHours.has(h)) overflowHours.set(h, { hidden, top: slotTop + HOUR_H - 20 });
              }
            }

            const dateStr = toLocalDateStr(date);
            const dayAllItems = getScheduleItemsForDay(date);

            return (
              <TimeGridDayCol key={dayIndex} $isToday={today} $hasBlackout={blackout} $hasMaintenance={maintenance}>
                {Array.from({ length: 24 }, (_, h) => (
                  <div key={h}>
                    <HourLine style={{ top: h * HOUR_H }} />
                    <HalfHourLine style={{ top: h * HOUR_H + HOUR_H / 2 }} />
                  </div>
                ))}

                {today && <CurrentTimeLine style={{ top: currentMinuteOffset }} />}

                {laid.filter(e => e.col < MAX_WEEK_COLS).map(({ change, col, totalCols, topPx, heightPx }) => {
                  const visibleCols = Math.min(totalCols, MAX_WEEK_COLS);
                  const colW = 100 / visibleCols;
                  const conflict = hasConflict(change);
                  const { hour, minute } = parseScheduledTime(change.scheduled);
                  return (
                    <TimeGridEvent
                      key={change.id}
                      $type={change.type}
                      $hasConflict={conflict}
                      style={{
                        top: topPx + 1,
                        height: heightPx,
                        left: `calc(${col * colW}% + 2px)`,
                        right: `calc(${100 - (col + 1) * colW}% + 2px)`,
                        width: 'auto',
                      }}
                      onClick={() => handleChangeClick(change)}
                      tabIndex={0}
                      aria-label={`${conflict ? 'Conflict. ' : ''}${change.id}: ${change.subject}, ${change.type}, ${change.status}`}
                      onKeyDown={(e: React.KeyboardEvent) => {
                        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleChangeClick(change); }
                      }}
                    >
                      <TimeGridEventTitle>
                        {conflict && <ConflictBadge title="Conflict: overlaps with a freeze window" style={{ marginRight: 4 }}>!</ConflictBadge>}
                        {change.id} · {change.subject}
                      </TimeGridEventTitle>
                      {heightPx > 32 && (
                        <TimeGridEventTime>{fmtShortTime(hour, minute)} · {change.status}</TimeGridEventTime>
                      )}
                    </TimeGridEvent>
                  );
                })}

                {/* +N more chip — jumps to schedule view for this day */}
                {Array.from(overflowHours.entries()).map(([h, { hidden, top }]) => (
                  <WeekMoreChip
                    key={`more-${h}`}
                    style={{ top }}
                    onClick={e => jumpToSchedule(e, dateStr)}
                    aria-label={`${hidden.length} more events — view in schedule`}
                  >
                    +{hidden.length} more
                  </WeekMoreChip>
                ))}
              </TimeGridDayCol>
            );
          })}
        </TimeGridBody>
      </div>
    </TimeGrid>
  );

  // Stats for the visible month
  const visibleMonth = currentDate.getMonth();
  const visibleYear = currentDate.getFullYear();
  const inVisibleMonth = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.getMonth() === visibleMonth && d.getFullYear() === visibleYear;
  };
  const changesThisMonth = data.filter(c => inVisibleMonth(c.scheduled)).length;
  const maintenanceThisMonth = maintenanceWindows.filter(w => {
    const d = new Date(w.startDate + 'T00:00:00');
    return d.getMonth() === visibleMonth && d.getFullYear() === visibleYear;
  }).length;
  const freezeThisMonth = blackoutWindows.filter(w => {
    const d = new Date(w.startDate + 'T00:00:00');
    return d.getMonth() === visibleMonth && d.getFullYear() === visibleYear;
  }).length;
  const weekRange = (() => {
    const days = getWeekDays();
    const start = days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const end = days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${start} – ${end}`;
  })();

  return (
    <>
      <CalendarContainer>
        <StickyHeader>
        <CalendarHeader>
          <CalendarTitleGroup>
            <CalendarMonthLabel>{viewMode === 'month' ? monthName : weekRange}</CalendarMonthLabel>


            <CalendarNav>
              <IconButton size="small" isBasic onClick={goToPrevious} aria-label="Previous">
                <ChevronLeftIcon />
              </IconButton>
              <IconButton size="small" isBasic onClick={goToNext} aria-label="Next">
                <ChevronRightIcon />
              </IconButton>
            </CalendarNav>
          </CalendarTitleGroup>
          <ViewToggle>
            <ToggleButton
              size="small"
              isBasic={true}
              isPill={false}
              isPressed={viewMode === 'month'}
              onClick={() => setViewMode('month')}
            >
              Month
            </ToggleButton>
            <ToggleButton
              size="small"
              isBasic={true}
              isPill={false}
              isPressed={viewMode === 'week'}
              onClick={() => setViewMode('week')}
            >
              Week
            </ToggleButton>
            <ToggleButton
              size="small"
              isBasic={true}
              isPill={false}
              isPressed={viewMode === 'schedule'}
              onClick={() => setViewMode('schedule')}
              aria-label="Schedule view"
            >
              Schedule
            </ToggleButton>
          </ViewToggle>
        </CalendarHeader>

        {viewMode === 'schedule' && returnToView && (
          <BackToViewLink
            onClick={() => { setViewMode(returnToView); setReturnToView(null); }}
          >
            <ChevronLeftIcon /> Back to {returnToView} view
          </BackToViewLink>
        )}

        <StatsRow>
          {changesThisMonth + maintenanceThisMonth + freezeThisMonth} total changes · {changesThisMonth} upcoming changes · {maintenanceThisMonth} maintenance windows · {freezeThisMonth} freeze periods
        </StatsRow>
        </StickyHeader>

        {viewMode === 'month' ? (
          /* ── Month view ─────────────────────────────────────────── */
          <div>
            {getMonthWeeks().map((weekDays, weekIndex) => {
              const weekWindows = getWindowsForWeek(weekDays);
              const windowLanes = weekWindows.length;
              const weekEvents = getEventsForWeek(weekDays);
              // Max visible lanes before "+N more" kicks in
              const MAX_LANES = 3;
              const totalLanes = Math.max(...weekEvents.map((e: any) => e.lane + 1), 0) + windowLanes;
              const cellHeight = Math.max(120, 32 + 8 + Math.min(totalLanes, MAX_LANES) * 28 + (totalLanes > MAX_LANES ? 22 : 0));

              // Per-day overflow counts for "+N more" chip
              const overflowPerDay = weekDays.map((date: Date) => {
                const dateStr = toLocalDateStr(date);
                const col = weekDays.indexOf(date) + 1;
                const dayWins = weekWindows.filter((w: any) => col >= w.startColumn && col < w.startColumn + w.span);
                const dayEvts = weekEvents.filter((e: any) => col >= e.startColumn && col < e.startColumn + e.span);
                const totalForDay = dayWins.length + dayEvts.length;
                const hiddenCount = Math.max(0, totalForDay - MAX_LANES);
                return { hiddenCount, dateStr };
              });

              return (
                <div key={weekIndex} style={{ position: 'relative', marginTop: weekIndex > 0 ? '-1px' : '0' }}>
                  <CalendarGrid style={{ gridTemplateRows: weekIndex === 0 ? `24px ${cellHeight}px` : `${cellHeight}px` }}>
                    {weekIndex === 0 && ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <DayHeader key={day}>{day}</DayHeader>
                    ))}
                    {weekDays.map((date: Date, dayIndex: number) => {
                      const { hiddenCount, dateStr } = overflowPerDay[dayIndex];
                      return (
                        <DayCell
                          key={dayIndex}
                          $isToday={isToday(date)}
                          $isOtherMonth={isOtherMonth(date)}
                          $hasBlackout={hasBlackout(date)}
                          $hasMaintenance={hasMaintenance(date)}
                        >
                          <DateHeaderArea $isToday={isToday(date)} $hasBlackout={hasBlackout(date)} $hasMaintenance={hasMaintenance(date)}>
                            <DayNumber $isToday={isToday(date)}>{date.getDate()}</DayNumber>
                          </DateHeaderArea>
                          <EventsArea>
                            {hiddenCount > 0 && (
                              <MoreChip
                                style={{ position: 'absolute', bottom: 4 }}
                                onClick={e => jumpToSchedule(e, dateStr)}
                                aria-label={`${hiddenCount} more events — view in schedule`}
                              >
                                +{hiddenCount} more
                              </MoreChip>
                            )}
                          </EventsArea>
                        </DayCell>
                      );
                    })}
                  </CalendarGrid>
                  {weekWindows.slice(0, MAX_LANES).map((win: any, winIndex: number) => (
                    <SpanningWindow
                      key={win.id}
                      $variant={win.variant}
                      $span={win.span}
                      $column={win.startColumn}
                      style={{ top: `${(weekIndex === 0 ? 24 : 1) + 32 + winIndex * 28}px` }}
                      title={win.name}
                      onClick={() => setSelectedWindow(win)}
                    >
                      {win.variant === 'freeze' ? 'FREEZE' : 'MAINT.'}
                      <WindowBarName>{win.name}</WindowBarName>
                    </SpanningWindow>
                  ))}
                  {weekEvents.filter((e: any) => windowLanes + e.lane < MAX_LANES).map((event: any) => (
                    <SpanningEvent
                      key={event.id}
                      $type={event.type}
                      $hasConflict={hasConflict(event)}
                      $span={event.span}
                      $column={event.startColumn}
                      style={{ top: `${(weekIndex === 0 ? 24 : 1) + 32 + (windowLanes + event.lane) * 28}px` }}
                      onClick={() => handleChangeClick(event)}
                    >
                      <ChangeBlockHeader>
                        {hasConflict(event) && <ConflictBadge title="Conflict: overlaps with a freeze window">!</ConflictBadge>}
                        <ChangeBlockId>{event.id}</ChangeBlockId>
                        <ChangeBlockTitle>{event.subject}</ChangeBlockTitle>
                        <Tag
                          size="small"
                          style={{
                            ...getStageTagStyle(event.status),
                            ...(event.status === 'Draft'
                              ? {}
                              : { borderColor: 'transparent' }),
                            marginLeft: 'auto',
                            flexShrink: 0,
                          }}
                        >
                          {event.status}
                        </Tag>
                      </ChangeBlockHeader>
                    </SpanningEvent>
                  ))}
                </div>
              );
            })}
          </div>
        ) : viewMode === 'week' ? weekViewNode : (
          /* ── Schedule view ───────────────────────────────────── */
          <ScheduleContainer role="feed" aria-label="Schedule of change requests for the week">
            {getScheduleDays().map((date: Date) => {
              const items = getScheduleItemsForDay(date);
              const today = isToday(date);
              const dayLabel = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
              const dayNum = date.getDate();
              const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
              const monthShort = date.toLocaleDateString('en-US', { month: 'short' });
              const totalItems = items.length;

              return (
                <ScheduleDayGroup
                  key={toLocalDateStr(date)}
                  ref={(el: HTMLElement | null) => { scheduleDayRefs.current[toLocalDateStr(date)] = el; }}
                  aria-label={dayLabel}
                >
                  <ScheduleDayHeader $isToday={today}>
                    <ScheduleDayBadge $isToday={today} aria-hidden="true">
                      {dayNum}
                    </ScheduleDayBadge>
                    <ScheduleDayLabel>
                      <ScheduleDayName>{dayName}, {monthShort}</ScheduleDayName>
                      <ScheduleDayFull aria-hidden="true">{dayLabel}</ScheduleDayFull>
                    </ScheduleDayLabel>
                    {totalItems > 0 && (
                      <DayCountBadge aria-label={`${totalItems} event${totalItems !== 1 ? 's' : ''}`}>
                        {totalItems}
                      </DayCountBadge>
                    )}
                  </ScheduleDayHeader>

                  {items.length === 0 ? (
                    <ScheduleEmptyDay role="listitem">No changes scheduled</ScheduleEmptyDay>
                  ) : (
                    <ScheduleEventList aria-label={`Events on ${dayLabel}`}>
                      {items.map((item, idx) => {
                        if (item.kind === 'window') {
                          const win = item.data;
                          return (
                            <ScheduleEventRow
                              key={`win-${win.id}`}
                              $isWindow
                              $windowVariant={win.variant}
                              tabIndex={0}
                              aria-label={`${win.variant === 'freeze' ? 'Freeze period' : 'Maintenance window'}: ${win.name}, ${formatDateOnly(win.startDate)} to ${formatDateOnly(win.endDate)}`}
                              onClick={() => setSelectedWindow(win)}
                              onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedWindow(win); }}}
                            >
                              <ScheduleTimeCol>
                                <ScheduleTime>All day</ScheduleTime>
                              </ScheduleTimeCol>
                              <ScheduleEventContent $isWindow $windowVariant={win.variant}>
                                <ScheduleWindowTag $variant={win.variant}>
                                  {win.variant === 'freeze' ? 'FREEZE' : 'MAINT.'}
                                </ScheduleWindowTag>
                                <ScheduleEventTitle>{win.name}</ScheduleEventTitle>
                                <ScheduleEventMeta>{win.owner}</ScheduleEventMeta>
                              </ScheduleEventContent>
                            </ScheduleEventRow>
                          );
                        }

                        const change = item.data;
                        const conflict = hasConflict(change);
                        return (
                          <ScheduleEventRow
                            key={`${change.id}-${idx}`}
                            $type={change.type}
                            tabIndex={0}
                            aria-label={`${conflict ? 'Conflict warning. ' : ''}${change.id}: ${change.subject}, ${change.type}, ${change.status}, scheduled ${formatScheduleTime(change.scheduled)}`}
                            onClick={() => handleChangeClick(change)}
                            onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleChangeClick(change); }}}
                          >
                            <ScheduleTimeCol>
                              <ScheduleTime>{formatScheduleTime(change.scheduled)}</ScheduleTime>
                            </ScheduleTimeCol>
                            <ScheduleEventContent $type={change.type} $hasConflict={conflict}>
                              {conflict && (
                                <ConflictBadge title="Conflict: overlaps with a freeze window" aria-label="Conflict warning">!</ConflictBadge>
                              )}
                              <ScheduleEventTitle>{change.id} — {change.subject}</ScheduleEventTitle>
                              <StatusPill $status={change.status}>{change.status}</StatusPill>
                            </ScheduleEventContent>
                          </ScheduleEventRow>
                        );
                      })}
                    </ScheduleEventList>
                  )}
                </ScheduleDayGroup>
              );
            })}
          </ScheduleContainer>
        )}
      </CalendarContainer>

      {selectedChange && (
        <Drawer isOpen onClose={() => setSelectedChange(null)}>
          <StyledHeader>
            <MD isBold>Preview change request</MD>
            <Drawer.Close aria-label="Close drawer" />
          </StyledHeader>
          <StyledBody>
            <DrawerBodyContent>
              <FieldGrid>
                <FieldLabel>Title</FieldLabel>
                <FieldValue>{selectedChange.subject}</FieldValue>

                <FieldLabel>Change ID</FieldLabel>
                <FieldValue>
                  <ChangeIdLink href="#" onClick={() => onSelectRequest(selectedChange.id, selectedChange.subject)}>
                    {selectedChange.id}
                  </ChangeIdLink>
                </FieldValue>

                <FieldLabel>Type</FieldLabel>
                <FieldValue>
                  <ChangeTypeLabel type={selectedChange.type} />
                </FieldValue>

                <FieldLabel>Status</FieldLabel>
                <FieldValue>
                  <Tag style={getStageTagStyle(selectedChange.status)}>
                    {selectedChange.status}
                  </Tag>
                </FieldValue>

                <FieldLabel>Date and time</FieldLabel>
                <FieldValue>{formatDateTime(selectedChange.scheduled)}</FieldValue>

                <FieldLabel>Owner</FieldLabel>
                <FieldValue>
                  <Anchor href="#">{selectedChange.owner}</Anchor>
                </FieldValue>

                <FieldLabel>Scheduled date</FieldLabel>
                <FieldValue>
                  {formatDateOnly(selectedChange.scheduled)}
                  {selectedChange.scheduledEnd ? ` – ${formatDateOnly(selectedChange.scheduledEnd)}` : ''}
                </FieldValue>

                <FieldLabel>Risk level</FieldLabel>
                <FieldValue>
                  <RiskPill level={getRiskLevel(selectedChange.risk).level} />
                </FieldValue>
              </FieldGrid>

              <ChangeDescription>
                <DescriptionLabel>Summary</DescriptionLabel>
                <DescriptionText>
                  This change request includes updates and modifications to improve system performance and reliability.
                </DescriptionText>
              </ChangeDescription>

              <Separator />

              {hasConflict(selectedChange) && (
                <Alert type="warning">
                  <Alert.Title>Scheduling conflict</Alert.Title>
                  This change overlaps with a blackout window. Select a
                  different time or adjust the planned start and end.
                </Alert>
              )}
            </DrawerBodyContent>
          </StyledBody>
          <StyledFooter>
            <Drawer.FooterItem>
              <Button isBasic onClick={() => setSelectedChange(null)}>
                Close
              </Button>
            </Drawer.FooterItem>
            <Drawer.FooterItem>
              <Button isPrimary onClick={() => onSelectRequest(selectedChange.id, selectedChange.subject)}>
                View
              </Button>
            </Drawer.FooterItem>
          </StyledFooter>
        </Drawer>
      )}

      {selectedWindow && (
        <Drawer isOpen onClose={() => setSelectedWindow(null)}>
          <StyledHeader>
            <MD isBold>Preview {selectedWindow.variant === 'freeze' ? 'freeze period' : 'maintenance window'}</MD>
            <Drawer.Close aria-label="Close drawer" />
          </StyledHeader>
          <StyledBody>
            <DrawerBodyContent>
              <WindowTagRow>
                <Tag hue={selectedWindow.variant === 'freeze' ? 'red' : 'green'}>
                  {selectedWindow.variant === 'freeze' ? 'Freeze period' : 'Maintenance window'}
                </Tag>
              </WindowTagRow>
              <DrawerTitle>{selectedWindow.name}</DrawerTitle>
              <PageDescriptionText>Derived from the active change policy.</PageDescriptionText>

              <FieldGrid>
                <FieldLabel>Scheduled</FieldLabel>
                <FieldValue>
                  {formatDateOnly(selectedWindow.startDate)}
                  {' → '}
                  {formatDateOnly(selectedWindow.endDate)}
                </FieldValue>

                <FieldLabel>Owner</FieldLabel>
                <FieldValue>{selectedWindow.owner || '—'}</FieldValue>

                <FieldLabel>Notes</FieldLabel>
                <FieldValue>{selectedWindow.notes || '—'}</FieldValue>
              </FieldGrid>
            </DrawerBodyContent>
          </StyledBody>
          <StyledFooter>
            <Drawer.FooterItem>
              <Button isBasic onClick={() => setSelectedWindow(null)}>
                Close
              </Button>
            </Drawer.FooterItem>
          </StyledFooter>
        </Drawer>
      )}


    </>
  );
}
