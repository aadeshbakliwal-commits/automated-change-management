// Shared schedule-conflict detection, used by both the creation wizard and the
// change request detail view so a change flagged as conflicting at creation
// time is shown as conflicting everywhere it's displayed afterward.

export type BlackoutWindow = { name: string; label: string; start: Date; end: Date };

// Mock freeze / maintenance / scheduled-change windows used to detect schedule
// conflicts. Computed relative to "now" so the demo always has a live example.
export const getBlackoutWindows = (): BlackoutWindow[] => {
  const now = new Date();

  // Upcoming weekend — change freeze (Sat 00:00 through Sun 23:59).
  const freezeStart = new Date(now);
  const daysUntilSat = (6 - freezeStart.getDay() + 7) % 7 || 7;
  freezeStart.setDate(freezeStart.getDate() + daysUntilSat);
  freezeStart.setHours(0, 0, 0, 0);
  const freezeEnd = new Date(freezeStart);
  freezeEnd.setDate(freezeEnd.getDate() + 1);
  freezeEnd.setHours(23, 59, 59, 0);

  // Datacenter maintenance window — five days out, overnight.
  const maintStart = new Date(now);
  maintStart.setDate(maintStart.getDate() + 5);
  maintStart.setHours(1, 0, 0, 0);
  const maintEnd = new Date(maintStart);
  maintEnd.setHours(5, 0, 0, 0);

  // An already-scheduled change — four days out, evening.
  const schedStart = new Date(now);
  schedStart.setDate(schedStart.getDate() + 4);
  schedStart.setHours(22, 0, 0, 0);
  const schedEnd = new Date(schedStart);
  schedEnd.setHours(23, 30, 0, 0);

  return [
    { name: 'the quarterly change freeze window', label: 'Quarterly change freeze', start: freezeStart, end: freezeEnd },
    { name: 'a data center maintenance window', label: 'Data center maintenance', start: maintStart, end: maintEnd },
    { name: 'scheduled change CHG-2087 (database upgrade)', label: 'Scheduled change CHG-2087', start: schedStart, end: schedEnd },
  ];
};

// Formats a `YYYY-MM-DDTHH:mm` datetime-local value for display,
// e.g. "2026-05-15T02:00" -> "2026-05-15 02:00 UTC".
export const formatPlanned = (value?: string) =>
  value ? `${value.replace('T', ' ')} UTC` : 'Not set';

export const getScheduleConflict = (
  startStr: string,
  endStr: string,
  windows: BlackoutWindow[] = getBlackoutWindows(),
): BlackoutWindow | null => {
  if (!startStr || !endStr) return null;
  const start = new Date(startStr).getTime();
  const end = new Date(endStr).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return windows.find((w) => start < w.end.getTime() && w.start.getTime() < end) ?? null;
};
