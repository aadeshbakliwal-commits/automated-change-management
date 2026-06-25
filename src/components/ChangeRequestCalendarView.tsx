import { useState } from 'react';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Tag } from '@zendeskgarden/react-tags';
import { Button, IconButton, ToggleButton, Anchor } from '@zendeskgarden/react-buttons';
import { Drawer, Body, Header, Close, Footer, FooterItem } from '@zendeskgarden/react-modals';
import { LG, MD, SM } from '@zendeskgarden/react-typography';
import { Alert, Title as AlertTitle } from '@zendeskgarden/react-notifications';
import ChevronLeftIcon from '@zendeskgarden/svg-icons/src/16/chevron-left-stroke.svg?react';
import ChevronRightIcon from '@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react';
import XStrokeIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';

const CalendarContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: ${PALETTE.white};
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

const StatsRow = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[700]};
  padding: ${p => p.theme.space.xs} ${p => p.theme.space.sm} ${p => p.theme.space.md};
`;

const StatValue = styled.span`
  font-weight: ${p => p.theme.fontWeights.bold};
  color: ${PALETTE.grey[900]};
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
  grid-auto-rows: 90px;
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
    if (props.$hasBlackout) return PALETTE.red[100];
    if (props.$hasMaintenance) return PALETTE.green[100];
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
  background: ${props => props.$hasBlackout ? PALETTE.red[100] : props.$hasMaintenance ? PALETTE.green[100] : PALETTE.white};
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
  height: 20px;
  background: ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[100];
      case 'Standard': return PALETTE.blue[100];
      case 'Major': return PALETTE.purple[100];
      case 'Normal': return PALETTE.grey[200];
      default: return PALETTE.grey[100];
    }
  }};
  border: 1px solid ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[600];
      case 'Standard': return PALETTE.blue[600];
      case 'Major': return PALETTE.purple[600];
      case 'Normal': return PALETTE.grey[600];
      default: return PALETTE.grey[500];
    }
  }};
  border-left-width: 3px;
  padding: 2px 6px;
  border-radius: ${p => p.theme.borderRadii.sm};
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

  ${props => props.$hasConflict && `
    &::after {
      content: '!';
      position: absolute;
      top: 2px;
      right: 4px;
      font-size: 10px;
      font-weight: ${props.theme.fontWeights.bold};
      color: ${PALETTE.red[700]};
      background: ${PALETTE.yellow[300]};
      border-radius: 50%;
      width: 14px;
      height: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }
  `}
`;

// Long spanning bar for freeze / maintenance windows — same shape as SpanningEvent
const WINDOW_BAR_STYLE = {
  freeze: { bg: PALETTE.red[100], fg: PALETTE.red[700], border: PALETTE.red[600] },
  maintenance: { bg: PALETTE.green[100], fg: PALETTE.green[700], border: PALETTE.green[600] },
};

const SpanningWindow = styled.div<{ $variant: 'freeze' | 'maintenance'; $span: number; $column: number }>`
  position: absolute;
  left: ${props => `calc((100% / 7) * ${props.$column - 1} + ${(props.$column - 1) * 1}px + 6px)`};
  width: ${props => `calc((100% / 7) * ${props.$span} + ${(props.$span - 1) * 1}px - 12px)`};
  height: 20px;
  background: ${props => WINDOW_BAR_STYLE[props.$variant].bg};
  color: ${props => WINDOW_BAR_STYLE[props.$variant].fg};
  border: 1px solid ${props => WINDOW_BAR_STYLE[props.$variant].border};
  border-left-width: 3px;
  padding: 2px 8px;
  border-radius: ${p => p.theme.borderRadii.sm};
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
      case 'Standard': return PALETTE.blue[100];
      case 'Major': return PALETTE.purple[100];
      case 'Normal': return PALETTE.grey[200];
      default: return PALETTE.grey[100];
    }
  }};
  border-left: 3px solid ${props => {
    switch (props.$type) {
      case 'Emergency': return PALETTE.red[600];
      case 'Standard': return PALETTE.blue[600];
      case 'Major': return PALETTE.purple[600];
      case 'Normal': return PALETTE.grey[600];
      default: return PALETTE.grey[500];
    }
  }};
  border-radius: ${p => p.theme.borderRadii.sm};
  padding: 2px 6px;
  cursor: pointer;
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: ${p => p.theme.shadows.md('0 2px 6px', '0 0 0')};
  }
`;

// Colored status dot used on-calendar (4.1)
const STATUS_DOT_COLOR: Record<string, string> = {
  Review: PALETTE.blue[600],
  Scheduled: PALETTE.purple[600],
  Implementation: PALETTE.yellow[700],
  Complete: PALETTE.green[600],
};

const StatusDot = styled.span<{ $status: string }>`
  flex-shrink: 0;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${props => STATUS_DOT_COLOR[props.$status] || PALETTE.grey[500]};
`;

// Status pill colors (light bg + readable text) per workflow status
const STATUS_PILL_STYLE: Record<string, { bg: string; fg: string }> = {
  Default: { bg: PALETTE.grey[200], fg: PALETTE.grey[700] },
  Review: { bg: PALETTE.blue[100], fg: PALETTE.blue[700] },
  Scheduled: { bg: PALETTE.purple[100], fg: PALETTE.purple[700] },
  Implementation: { bg: PALETTE.yellow[200], fg: PALETTE.yellow[800] },
  Complete: { bg: PALETTE.green[100], fg: PALETTE.green[700] },
};

const StatusPill = styled.span<{ $status: string }>`
  flex-shrink: 0;
  margin-left: auto;
  font-size: 9px;
  line-height: 14px;
  font-weight: ${p => p.theme.fontWeights.semibold};
  padding: 0 6px;
  border-radius: 8px;
  white-space: nowrap;
  background: ${props => (STATUS_PILL_STYLE[props.$status] || STATUS_PILL_STYLE.Default).bg};
  color: ${props => (STATUS_PILL_STYLE[props.$status] || STATUS_PILL_STYLE.Default).fg};
`;

const ChangeBlockId = styled.span`
  font-size: 9px;
  line-height: 12px;
  font-weight: ${p => p.theme.fontWeights.semibold};
  color: ${PALETTE.grey[700]};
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

const StyledHeader = styled(Header)`
  padding-left: 20px !important;
  padding-right: 20px !important;
`;

const StyledBody = styled(Body)`
  padding: 20px !important;
`;

const StyledFooter = styled(Footer)`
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
  { id: 'month-end-freeze', name: 'Month-End Freeze', startDate: '2026-06-29', endDate: '2026-06-30', owner: 'Change advisory board', notes: 'No non-emergency changes during the month-end close window.' },
  { id: 'holiday-freeze', name: 'Q4 Holiday Freeze', startDate: '2026-12-15', endDate: '2027-01-03', owner: 'Change advisory board', notes: 'No non-emergency changes during Q4 close window.' },
];

const maintenanceWindows: BlackoutWindow[] = [
  { id: 'monthly-maintenance', name: 'Monthly Maintenance', startDate: '2026-05-15', endDate: '2026-05-16', owner: 'IT operations', notes: 'Scheduled infrastructure maintenance window.' },
  { id: 'weekend-patch', name: 'Weekend Patch Window', startDate: '2026-05-23', endDate: '2026-05-24', owner: 'IT operations', notes: 'Routine patching across non-critical systems.' },
];

const getRiskLevel = (risk: number) => {
  if (risk >= 70) return { level: 'High', hue: 'red' as const };
  if (risk >= 40) return { level: 'Medium', hue: 'yellow' as const };
  return { level: 'Low', hue: 'green' as const };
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

const getStatusHue = (status: string) => {
  switch (status) {
    case 'Review': return 'blue';
    case 'Scheduled': return 'purple';
    case 'Implementation': return 'orange';
    case 'Complete': return 'green';
    default: return 'grey';
  }
};

export default function ChangeRequestCalendarView({ data, onSelectRequest }: ChangeRequestCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [selectedChange, setSelectedChange] = useState<ChangeRequest | null>(null);
  const [selectedWindow, setSelectedWindow] = useState<(BlackoutWindow & { variant: 'freeze' | 'maintenance' }) | null>(null);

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


  const getMonthDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const currentDay = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }

    return days;
  };

  const getMonthWeeks = () => {
    const days = getMonthDays();
    const weeks = [];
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
          const dayStr = day.toISOString().split('T')[0];
          const startStr = changeStartDate.toISOString().split('T')[0];
          const endStr = changeEndDate.toISOString().split('T')[0];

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

  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    const days = [];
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
    const dateStr = date.toISOString().split('T')[0];
    return data.filter(change => {
      const changeStartDate = new Date(change.scheduled);
      const changeDuration = getChangeDuration(change);
      const changeEndDate = new Date(changeStartDate);
      changeEndDate.setDate(changeEndDate.getDate() + changeDuration - 1);

      return date >= changeStartDate && date <= changeEndDate;
    }).map(change => {
      const changeStartDate = new Date(change.scheduled);
      const changeDuration = getChangeDuration(change);
      const changeEndDate = new Date(changeStartDate);
      changeEndDate.setDate(changeEndDate.getDate() + changeDuration - 1);

      const isStart = date.toISOString().split('T')[0] === changeStartDate.toISOString().split('T')[0];
      const isEnd = date.toISOString().split('T')[0] === changeEndDate.toISOString().split('T')[0];
      const position = changeDuration === 1 ? 'single' : isStart ? 'start' : isEnd ? 'end' : 'middle';

      return { ...change, position, isStart, isEnd, duration: changeDuration };
    });
  };

  const hasConflict = (change: ChangeRequest) => {
    const changeDate = new Date(change.scheduled);
    // Check if overlaps with blackout window
    const overlapsBlackout = blackoutWindows.some(window => {
      const start = new Date(window.startDate);
      const end = new Date(window.endDate);
      return changeDate >= start && changeDate <= end;
    });

    // For MVP, just flag if Normal change overlaps blackout
    return overlapsBlackout && change.type === 'Normal';
  };

  const handleChangeClick = (change: ChangeRequest) => {
    setSelectedChange(change);
  };

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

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
  const weekRange = viewMode === 'week' ? (() => {
    const days = getWeekDays();
    const start = days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const end = days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${start} - ${end}`;
  })() : '';

  return (
    <>
      <CalendarContainer>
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
          </ViewToggle>
        </CalendarHeader>

        <StatsRow>
          <StatValue>{changesThisMonth + maintenanceThisMonth + freezeThisMonth}</StatValue> Total Changes: {changesThisMonth} upcoming changes, {maintenanceThisMonth} Maintenance windows, {freezeThisMonth} freeze periods
        </StatsRow>

        {viewMode === 'month' ? (
          <div>
            {getMonthWeeks().map((weekDays, weekIndex) => {
              const weekWindows = getWindowsForWeek(weekDays);
              const windowLanes = weekWindows.length;
              const weekEvents = getEventsForWeek(weekDays);
              const maxLanes = Math.max(...weekEvents.map(e => e.lane + 1), 0) + windowLanes;
              const cellHeight = Math.max(90, 30 + 8 + maxLanes * 24);
              return (
                <div key={weekIndex} style={{ position: 'relative', marginTop: weekIndex > 0 ? '-1px' : '0' }}>
                  <CalendarGrid style={{ gridTemplateRows: weekIndex === 0 ? `24px ${cellHeight}px` : `${cellHeight}px` }}>
                    {weekIndex === 0 && ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <DayHeader key={day}>{day}</DayHeader>
                    ))}
                    {weekDays.map((date, dayIndex) => (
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
                        <EventsArea />
                      </DayCell>
                    ))}
                  </CalendarGrid>
                  {weekWindows.map((win: any, winIndex: number) => (
                    <SpanningWindow
                      key={win.id}
                      $variant={win.variant}
                      $span={win.span}
                      $column={win.startColumn}
                      style={{ top: `${(weekIndex === 0 ? 24 : 1) + 30 + winIndex * 24}px` }}
                      title={win.name}
                      onClick={() => setSelectedWindow(win)}
                    >
                      {win.variant === 'freeze' ? 'FREEZE' : 'MAINT.'}
                      <WindowBarName>{win.name}</WindowBarName>
                    </SpanningWindow>
                  ))}
                  {weekEvents.map((event: any) => (
                    <SpanningEvent
                      key={event.id}
                      $type={event.type}
                      $hasConflict={hasConflict(event)}
                      $span={event.span}
                      $column={event.startColumn}
                      style={{ top: `${(weekIndex === 0 ? 24 : 1) + 30 + (windowLanes + event.lane) * 24}px` }}
                      onClick={() => handleChangeClick(event)}
                    >
                      <ChangeBlockHeader>
                        <StatusDot $status={event.status} title={event.status} />
                        <ChangeBlockId>{event.id}</ChangeBlockId>
                        <ChangeBlockTitle>{event.subject}</ChangeBlockTitle>
                        <StatusPill $status={event.status}>{event.status}</StatusPill>
                      </ChangeBlockHeader>
                    </SpanningEvent>
                  ))}
                </div>
              );
            })}
          </div>
        ) : (
          <WeekGrid>
            <WeekRow>
              <TimeLabel></TimeLabel>
              {getWeekDays().map((date, index) => (
                <DayHeader key={index}>
                  {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </DayHeader>
              ))}
            </WeekRow>
            {Array.from({ length: 24 }, (_, hour) => (
              <WeekRow key={hour}>
                <TimeLabel>{hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}</TimeLabel>
                {getWeekDays().map((date, dayIndex) => {
                  const changes = getChangesForDate(date);
                  return (
                    <WeekDayCell key={dayIndex} $hasBlackout={hasBlackout(date)} $hasMaintenance={hasMaintenance(date)}>
                      {changes.map((change: any) => (
                        <ChangeBlock
                          key={`${change.id}-${date.toISOString()}`}
                          $type={change.type}
                          $hasConflict={hasConflict(change)}
                          $position={change.position}
                          onClick={() => handleChangeClick(change)}
                        >
                          {change.isStart && (
                            <ChangeBlockHeader>
                              <StatusDot $status={change.status} title={change.status} />
                              <ChangeBlockId>{change.id}</ChangeBlockId>
                              <ChangeBlockTitle>{change.subject}</ChangeBlockTitle>
                              <StatusPill $status={change.status}>{change.status}</StatusPill>
                            </ChangeBlockHeader>
                          )}
                          {!change.isStart && change.duration > 1 && (
                            <ChangeBlockMeta style={{ fontStyle: 'italic', opacity: 0.7 }}>
                              (continued)
                            </ChangeBlockMeta>
                          )}
                        </ChangeBlock>
                      ))}
                    </WeekDayCell>
                  );
                })}
              </WeekRow>
            ))}
          </WeekGrid>
        )}
      </CalendarContainer>

      {selectedChange && (
        <Drawer isOpen onClose={() => setSelectedChange(null)}>
          <StyledHeader>
            <MD isBold>Preview change request</MD>
            <Close aria-label="Close drawer" />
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
                  <Tag hue={selectedChange.type === 'Emergency' ? 'red' : selectedChange.type === 'Standard' ? 'blue' : selectedChange.type === 'Major' ? 'purple' : 'grey'}>
                    {selectedChange.type}
                  </Tag>
                </FieldValue>

                <FieldLabel>Status</FieldLabel>
                <FieldValue>
                  <Tag hue={getStatusHue(selectedChange.status)}>
                    {selectedChange.status}
                  </Tag>
                </FieldValue>

                <FieldLabel>Date / Time</FieldLabel>
                <FieldValue>{formatDateTime(selectedChange.scheduled)}</FieldValue>

                <FieldLabel>Owner</FieldLabel>
                <FieldValue>
                  <Anchor href="#">{selectedChange.owner}</Anchor>
                </FieldValue>

                <FieldLabel>Scheduled Date</FieldLabel>
                <FieldValue>
                  {formatDateOnly(selectedChange.scheduled)}
                  {selectedChange.scheduledEnd ? ` – ${formatDateOnly(selectedChange.scheduledEnd)}` : ''}
                </FieldValue>

                <FieldLabel>Risk Level</FieldLabel>
                <FieldValue>
                  <Tag hue={getRiskLevel(selectedChange.risk).hue}>
                    {getRiskLevel(selectedChange.risk).level}
                  </Tag>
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
                  <AlertTitle>Conflict Detected</AlertTitle>
                  This change overlaps with a blackout window
                </Alert>
              )}
            </DrawerBodyContent>
          </StyledBody>
          <StyledFooter>
            <FooterItem>
              <Button isBasic onClick={() => setSelectedChange(null)}>
                Close
              </Button>
            </FooterItem>
            <FooterItem>
              <Button isPrimary onClick={() => onSelectRequest(selectedChange.id, selectedChange.subject)}>
                Open ticket
              </Button>
            </FooterItem>
          </StyledFooter>
        </Drawer>
      )}

      {selectedWindow && (
        <Drawer isOpen onClose={() => setSelectedWindow(null)}>
          <StyledHeader>
            <MD isBold>Preview {selectedWindow.variant === 'freeze' ? 'freeze period' : 'maintenance window'}</MD>
            <Close aria-label="Close drawer" />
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
            <FooterItem>
              <Button isBasic onClick={() => setSelectedWindow(null)}>
                Close
              </Button>
            </FooterItem>
          </StyledFooter>
        </Drawer>
      )}

    </>
  );
}
