import { useState, type ComponentType } from "react";
import styled from "styled-components";
import {
  Button,
  Combobox,
  ComboboxField as ComboField,
  DatePicker,
  DEFAULT_THEME,
  Field,
  Input,
  MD,
  Option,
  PALETTE,
  Textarea,
} from "@zendesk-ui/react-components";
import { FitTagContainer } from "../FitTagContainer";
import { AFFECTED_SYSTEMS } from "../affectedSystems";
import DateTimeField from "../DateTimeField";
import DurationField, { type DurationUnit } from "../DurationField";
import type { RequestFormField } from "./requestFormFieldTypes";
import {
  getRequirement,
  getStepLabelForField,
  isAutoFilledValue,
} from "./requestFormSteps";

const Label = Field.Label;

/**
 * Matches the height of the icon buttons in the tile's heading row, so the
 * "Preview" title centres on the same line as the field name opposite it.
 */
const HEADING_ROW = 32;

/* A rule rather than a card, so the control reads as part of the same tile.
   The tile stacks its two halves once it is too narrow to sit them side by
   side, and the rule turns with them. */
const PreviewSide = styled.div`
  height: 100%;
  /* Matches the tile's column gap, so the rule sits evenly between the two
     halves rather than closer to the preview. */
  padding-left: ${DEFAULT_THEME.space.lg};
  border-left: 1px solid ${PALETTE.grey[300]};

  @container (max-width: 700px) {
    padding-top: ${DEFAULT_THEME.space.md};
    padding-left: 0;
    border-top: 1px solid ${PALETTE.grey[300]};
    border-left: 0;
  }
`;

const PreviewHeader = styled.div`
  display: flex;
  align-items: center;
  min-height: ${HEADING_ROW}px;
  margin-bottom: ${DEFAULT_THEME.space.sm};
`;

const ResetRow = styled.div`
  display: flex;
  justify-content: flex-start;
  margin-top: ${DEFAULT_THEME.space.sm};
`;

/* Carries the same weight as the field name on the tile above it. */
const ColumnTitle = styled(MD).attrs({ tag: "h5" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  line-height: 20px;
`;

const SummaryList = styled.dl`
  display: grid;
  grid-template-columns: minmax(0, auto) minmax(0, 1fr);
  gap: ${DEFAULT_THEME.space.xs} ${DEFAULT_THEME.space.sm};
  margin: 0;

  dt {
    color: ${PALETTE.grey[700]};
    font-size: ${DEFAULT_THEME.fontSizes.sm};
  }

  dd {
    margin: 0;
    color: ${PALETTE.grey[900]};
    font-size: ${DEFAULT_THEME.fontSizes.sm};
    overflow-wrap: anywhere;
  }
`;

/** Multi-select defaults arrive as a single comma-separated string. */
function splitValues(value: string) {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/**
 * A single field stands alone here, so it always spells out what the asterisk
 * means rather than relying on an earlier field to explain it.
 */
function LabelText({ field }: { field: RequestFormField }) {
  return (
    <>
      {field.name}
      {/* Matches the label's own weight and colour, as on the tiles. */}
      {getRequirement(field) === "required" && (
        <>
          {" "}
          <span aria-hidden="true">*</span>
          <span> (required)</span>
        </>
      )}
    </>
  );
}

/** The wizard offers a whole catalog, not just what the playbook preselects. */
const FIELD_OPTIONS: Record<string, string[]> = {
  "Affected systems": AFFECTED_SYSTEMS,
};

/** Splits a template default such as "72 hours" across the wizard's two controls. */
function parseDuration(value: string) {
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*(minute|hour|day)s?$/i);

  if (!match) return undefined;

  return {
    amount: match[1],
    unit: `${match[2].toLowerCase()}s` as DurationUnit,
  };
}

/** Reported whenever the requester-facing control is touched. */
type OnEdit = () => void;

type PreviewProps = { field: RequestFormField; onEdit: OnEdit };

/**
 * A duration is entered against a start, and the field reports back the end it
 * would produce. The preview has no window to move, so it anchors to a fixed
 * date and throws the result away -- it only needs to know it was touched.
 */
const PREVIEW_ANCHOR = "2026-01-01T09:00";

/** A lead time is an amount plus a unit, not a line of text. */
function LeadTimePreview({ field, onEdit }: PreviewProps) {
  const duration = parseDuration(field.value);

  return (
    <DurationField
      label={field.name}
      defaultAmount={duration?.amount}
      defaultUnit={duration?.unit}
      start={PREVIEW_ANCHOR}
      onChange={onEdit}
    />
  );
}

/** The wizard always pairs a planned date with a time of day. */
function PlannedDatePreview({ field, onEdit }: PreviewProps) {
  const [value, setValue] = useState("");

  return (
    <DateTimeField
      label={field.name}
      value={value}
      onChange={(next) => {
        setValue(next);
        onEdit();
      }}
    />
  );
}

/**
 * Fields the wizard builds out of more than one control. Going by field type
 * alone would misrepresent them — a lead time would read as a plain text box
 * rather than the amount and unit a requester actually fills in. These render
 * the wizard's own components, so the two cannot drift apart.
 */
const COMPOSITE_PREVIEWS: Record<string, ComponentType<PreviewProps>> = {
  "Lead time": LeadTimePreview,
  "Planned start date": PlannedDatePreview,
  "Planned end date": PlannedDatePreview,
};

/**
 * Renders the field as the control a requester would actually see, seeded with
 * the template's default. The control stays interactive so it behaves like the
 * real form, but nothing here is saved back to the playbook.
 */
function FieldControlPreview({ field, onEdit }: PreviewProps) {
  const Composite = COMPOSITE_PREVIEWS[field.name];

  if (Composite) {
    return <Composite field={field} onEdit={onEdit} />;
  }

  return <SimpleFieldPreview field={field} onEdit={onEdit} />;
}

/** Every field the wizard collects with a single control. */
function SimpleFieldPreview({ field, onEdit }: PreviewProps) {
  const isAuto = isAutoFilledValue(field.value);
  const isRequired = getRequirement(field) === "required";
  const [text, setText] = useState(isAuto ? "" : field.value);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [selected, setSelected] = useState<string[]>(
    isAuto ? [] : splitValues(field.value),
  );

  // An auto-filled value such as "Auto from logged-in user" says where the entry
  // will come from, not what the field is for, so it stands in for the entry
  // itself rather than reading as help text under the label.
  const placeholder = isAuto ? field.value : undefined;

  // Anything the playbook preselects has to stay pickable even when it is not
  // in the catalog, or the control would open without its own default in it.
  const options = [
    ...new Set([...(FIELD_OPTIONS[field.name] ?? []), ...splitValues(field.value)]),
  ];

  switch (field.type) {
    case "Text area":
      return (
        <Field>
          <Label>
            <LabelText field={field} />
          </Label>
          <Textarea
            rows={6}
            placeholder={placeholder}
            disabled={isAuto}
            aria-required={isRequired}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              onEdit();
            }}
          />
        </Field>
      );

    case "Date picker":
      return (
        <Field>
          <Label>
            <LabelText field={field} />
          </Label>
          <DatePicker
            value={date}
            formatDate={(d) =>
              d.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            }
            onChange={(next) => {
              setDate(next);
              onEdit();
            }}
          >
            <Input
              placeholder={placeholder ?? "Select date"}
              disabled={isAuto}
              aria-required={isRequired}
            />
          </DatePicker>
        </Field>
      );

    case "Dropdown":
      return (
        <ComboField>
          <ComboField.Label>
            <LabelText field={field} />
          </ComboField.Label>
          <Combobox
            isEditable={false}
            placeholder={placeholder}
            isDisabled={isAuto}
            aria-required={isRequired}
            selectionValue={selected[0] ?? null}
            inputValue={selected[0] ?? ""}
            onChange={(changes) => {
              if (typeof changes.selectionValue === "string") {
                setSelected([changes.selectionValue]);
                onEdit();
              }
            }}
          >
            {options.map((option) => (
              <Option key={option} value={option} label={option}>
                {option}
              </Option>
            ))}
          </Combobox>
        </ComboField>
      );

    case "Multi-select":
      return (
        <ComboField>
          <ComboField.Label>
            <LabelText field={field} />
          </ComboField.Label>
          {/* Collapses overflowing tags into "+ N more", as the wizard does. */}
          <FitTagContainer labels={selected}>
            {(maxTags) => (
              <Combobox
                isAutocomplete
                isMultiselectable
                placeholder={placeholder}
                isDisabled={isAuto}
                aria-required={isRequired}
                maxTags={maxTags}
                onChange={(changes) => {
                  if (changes.selectionValue === undefined) return;
                  const next = Array.isArray(changes.selectionValue)
                    ? changes.selectionValue.filter(
                        (entry): entry is string => typeof entry === "string",
                      )
                    : typeof changes.selectionValue === "string"
                      ? [changes.selectionValue]
                      : [];
                  setSelected(next);
                  onEdit();
                }}
              >
                {options.map((option) => (
                  <Option
                    key={option}
                    value={option}
                    isSelected={selected.includes(option)}
                  />
                ))}
              </Combobox>
            )}
          </FitTagContainer>
        </ComboField>
      );

    case "URL":
      return (
        <Field>
          <Label>
            <LabelText field={field} />
          </Label>
          <Input
            type="url"
            placeholder={placeholder}
            disabled={isAuto}
            aria-required={isRequired}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              onEdit();
            }}
          />
        </Field>
      );

    default:
      return (
        <Field>
          <Label>
            <LabelText field={field} />
          </Label>
          <Input
            placeholder={placeholder}
            disabled={isAuto}
            aria-required={isRequired}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              onEdit();
            }}
          />
        </Field>
      );
  }
}

/**
 * How the playbook has the field set up. The two halves are separate exports
 * because the open tile lays them out itself: the setup sits under the field
 * name while the control beside it runs the full height of the tile.
 */
export function RequestFieldSetup({ field }: { field: RequestFormField }) {
  const requirement = getRequirement(field);

  return (
    <SummaryList>
      <dt>Type</dt>
      <dd>{field.type}</dd>
      {requirement !== "auto" && (
        <>
          <dt>Requirement</dt>
          <dd>{requirement === "required" ? "Required" : "Optional"}</dd>
        </>
      )}
      {/* The collapsed tile already prints the default in full, so a Default
          row here would say the same thing a second time. */}
      <dt>Collected in</dt>
      <dd>{getStepLabelForField(field)}</dd>
    </SummaryList>
  );
}

/** The field as the requester meets it, beside the setup it was built from. */
export function RequestFieldControl({ field }: { field: RequestFormField }) {
  // Nothing here is saved, so putting the control back to the playbook's own
  // default is a matter of building it again from scratch.
  const [instance, setInstance] = useState(0);
  const [isTouched, setIsTouched] = useState(false);

  return (
    <PreviewSide data-preview-side="">
      <PreviewHeader>
        <ColumnTitle>Preview</ColumnTitle>
      </PreviewHeader>
      <FieldControlPreview
        key={`${field.name}-${instance}`}
        field={field}
        onEdit={() => setIsTouched(true)}
      />
      {/* Only worth offering once there is something to undo. */}
      {isTouched && (
        <ResetRow>
          <Button
            size="small"
            onClick={() => {
              setInstance((count) => count + 1);
              setIsTouched(false);
            }}
          >
            Clear
          </Button>
        </ResetRow>
      )}
    </PreviewSide>
  );
}
