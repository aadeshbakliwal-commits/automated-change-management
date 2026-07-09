import styled from "styled-components";
import {
  Combobox,
  ComboboxField as ComboField,
  DatePicker,
  Field,
  Input,
  Option,
} from "@zendesk-ui/react-components";

const Label = Field.Label;

// Format a Date into a local `YYYY-MM-DDTHH:mm` string (no timezone shift).
export const toLocalInput = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
};

// Whole number of minutes between two `YYYY-MM-DDTHH:mm` values, or null when
// either side is missing/invalid or the end isn't after the start.
export const getDurationMinutes = (start: string, end: string): number | null => {
  if (!start || !end) return null;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return null;
  return Math.round((e - s) / 60000);
};

// Human-friendly duration, e.g. 90 -> "1h 30m", 240 -> "4h", 1500 -> "1d 1h".
export const formatDuration = (minutes: number): string => {
  if (minutes <= 0) return "0m";
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (mins) parts.push(`${mins}m`);
  return parts.join(" ");
};

// Returns `start` shifted forward by `minutes`, as a local `YYYY-MM-DDTHH:mm`.
export const addMinutes = (start: string, minutes: number): string => {
  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return start;
  s.setMinutes(s.getMinutes() + minutes);
  return toLocalInput(s);
};

// 30-minute time options (value in 24h `HH:mm`, label in 12h AM/PM).
export const TIME_OPTIONS = (() => {
  const options: { value: string; label: string }[] = [];
  for (let h = 0; h < 24; h += 1) {
    for (const m of [0, 30]) {
      const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      const meridiem = h < 12 ? "AM" : "PM";
      options.push({
        value,
        label: `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${meridiem}`,
      });
    }
  }
  return options;
})();

const DateTimeRow = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.xs};
  align-items: flex-start;
`;

const DatePickerWrap = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const TimeFieldWrap = styled.div`
  flex: 0 0 132px;
`;

// Date + time field built on the Flora DatePicker. The calendar handles the date
// while a paired time input preserves the time of day (the calendar is date-only).
export default function DateTimeField({
  label,
  value,
  minValue,
  onChange,
}: {
  label: string;
  value: string;
  minValue?: Date;
  onChange: (value: string) => void;
}) {
  const parsed = value ? new Date(value) : undefined;
  const dateValue =
    parsed && !Number.isNaN(parsed.getTime()) ? parsed : undefined;
  const timeValue = value ? value.slice(11, 16) : "";

  return (
    <Field>
      <Label>{label}</Label>
      <DateTimeRow>
        <DatePickerWrap>
          <DatePicker
            value={dateValue}
            minValue={minValue}
            formatDate={(d) =>
              d.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            }
            onChange={(d) => {
              if (!d || Number.isNaN(d.getTime())) return;
              const next = new Date(d);
              // The calendar only changes the date; keep the chosen time of day.
              if (dateValue) {
                next.setHours(dateValue.getHours(), dateValue.getMinutes(), 0, 0);
              }
              onChange(toLocalInput(next));
            }}
          >
            <Input placeholder="Select date" />
          </DatePicker>
        </DatePickerWrap>
        <TimeFieldWrap>
          <ComboField>
            <ComboField.Label hidden>{`${label} time`}</ComboField.Label>
            <Combobox
              key={timeValue || "unset"}
              isEditable={false}
              listboxMaxHeight="240px"
              placeholder="Time"
              onChange={(changes) => {
                if (typeof changes.selectionValue === "string") {
                  const datePart = value
                    ? value.slice(0, 10)
                    : toLocalInput(new Date()).slice(0, 10);
                  onChange(`${datePart}T${changes.selectionValue}`);
                }
              }}
            >
              {TIME_OPTIONS.map((o) => (
                <Option
                  key={o.value}
                  value={o.value}
                  label={o.label}
                  isSelected={o.value === timeValue}
                />
              ))}
            </Combobox>
          </ComboField>
        </TimeFieldWrap>
      </DateTimeRow>
    </Field>
  );
}
