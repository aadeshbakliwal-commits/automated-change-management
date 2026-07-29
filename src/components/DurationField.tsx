import { useState } from "react";
import styled from "styled-components";
import { Field, Input, Select } from "@zendesk-ui/react-components";
import { addMinutes } from "./DateTimeField";

const Label = Field.Label;
const Hint = Field.Hint;

export type DurationUnit = "minutes" | "hours" | "days";

type Unit = DurationUnit;

const UNIT_MINUTES: Record<Unit, number> = {
  minutes: 1,
  hours: 60,
  days: 1440,
};

// Number + unit laid out like the paired date/time fields above it: the amount
// grows to fill the row and the unit sits in a fixed column.
const Row = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.xs};
  align-items: flex-start;
`;

const AmountWrap = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const UnitWrap = styled.div`
  flex: 0 0 132px;
`;

// A duration entered as an amount + unit. It starts empty; once a positive
// amount and a unit are set, it keeps the planned window in sync by moving the
// end to `start + duration` via `onChange`. `start` is the source of truth for
// the anchor, so the end always follows the start.
export default function DurationField({
  start,
  onChange,
  label = "Lead time",
  hint,
  // Callers that already know the duration, such as a playbook's own lead time,
  // can open the field on it instead of the sensible 2h default.
  defaultAmount = "2",
  defaultUnit = "hours",
}: {
  start: string;
  onChange: (nextEnd: string) => void;
  label?: string;
  hint?: string;
  defaultAmount?: string;
  defaultUnit?: Unit;
}) {
  const [amount, setAmount] = useState(defaultAmount);
  const [unit, setUnit] = useState<Unit>(defaultUnit);

  const apply = (nextAmount: string, nextUnit: Unit) => {
    const n = Number(nextAmount);
    if (nextAmount.trim() === "" || Number.isNaN(n) || n <= 0 || !start) return;
    onChange(addMinutes(start, n * UNIT_MINUTES[nextUnit]));
  };

  return (
    <Field>
      <Label>{label}</Label>
      {hint && <Hint>{hint}</Hint>}
      <Row>
        <AmountWrap>
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="0"
            value={amount}
            aria-label={`${label} amount`}
            onChange={(e) => {
              setAmount(e.target.value);
              apply(e.target.value, unit);
            }}
          />
        </AmountWrap>
        <UnitWrap>
          <Select
            value={unit}
            aria-label={`${label} unit`}
            onChange={(e) => {
              const next = e.target.value as Unit;
              setUnit(next);
              apply(amount, next);
            }}
          >
            <option value="minutes">Minutes</option>
            <option value="hours">Hours</option>
            <option value="days">Days</option>
          </Select>
        </UnitWrap>
      </Row>
    </Field>
  );
}
