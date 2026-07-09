import { useState } from "react";
import styled from "styled-components";
import {
  PALETTE,
  Alert,
  Button,
  Field,
  getColor,
  MD,
  SM,
  Select,
  Tag,
  Tiles,
  ThemeProvider,
  ToggleButton,
  Well,
} from "@zendesk-ui/react-components";
import PencilIcon from "@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react";
import TriangleExclamationFillIcon from "@zendesk-ui/assets/icons/20px/triangle-exclamation-fill.svg?react";
import DateTimeField, { toLocalInput } from "../components/DateTimeField";

// Exploration page — five ways to let a requester pick an implementation window:
// each offers a few recommended slots AND a way to set a fully custom time.
// The goal is to compare how "suggested vs. custom" can coexist without one
// hiding the other. Standalone lab page (route: /lab/schedule-select) — the
// prototype's real wizard (ChangeRequestWizard) is unchanged.
//
// Reference patterns: radio Tiles (current wizard), selectable list rows
// (Linear / GitHub), compact Select + reveal (Google Calendar "custom"),
// quick-pick chips over always-editable fields (Notion / Cron), and a
// side-by-side suggestions-vs-custom panel (PagerDuty maintenance windows).

/* --------------------------------------------------------------------------
 * Shared data model
 * ------------------------------------------------------------------------ */

type SlotStatus = "recommended" | "available" | "conflict";

interface Slot {
  id: string;
  label: string;
  start: Date;
  end: Date;
  status: SlotStatus;
  conflictName?: string;
}

// Build a Date relative to "now" so the lab always shows near-future windows.
const now = new Date();
const at = (daysFromNow: number, h: number, m: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(h, m, 0, 0);
  return d;
};

const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const fmtTime = (d: Date) =>
  d
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(":00", ":00");
const fmtRange = (s: Date, e: Date) =>
  `${fmtDate(s)} · ${fmtTime(s)} – ${fmtTime(e)} EST`;

const SLOTS: Slot[] = [
  {
    id: "off-peak",
    label: "Off-peak hours",
    start: at(1, 0, 0),
    end: at(1, 4, 0),
    status: "recommended",
  },
  {
    id: "weekend",
    label: "Weekend",
    start: at(3, 8, 0),
    end: at(3, 12, 0),
    status: "conflict",
    conflictName: "Weekend Patch Window",
  },
  {
    id: "business",
    label: "Business hours",
    start: at(0, 9, 0),
    end: at(0, 13, 0),
    status: "available",
  },
];

const STATUS_TAG: Record<SlotStatus, { hue: string; label: string }> = {
  recommended: { hue: "blue", label: "Recommended" },
  available: { hue: "green", label: "Available" },
  conflict: { hue: "yellow", label: "Conflict" },
};

// Shared default for the "custom" fields — pre-filled with the off-peak window.
const DEFAULT_CUSTOM = {
  start: toLocalInput(SLOTS[0].start),
  end: toLocalInput(SLOTS[0].end),
};

const CUSTOM_ID = "custom";

function StatusTag({ status }: { status: SlotStatus }) {
  const t = STATUS_TAG[status];
  return (
    <Tag hue={t.hue} size="small">
      <span>{t.label}</span>
    </Tag>
  );
}

/* --------------------------------------------------------------------------
 * Page scaffold (mirrors ScheduleTileLab / StatusStepperLab)
 * ------------------------------------------------------------------------ */

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
  font-family: "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
`;

const Inner = styled.div`
  max-width: 760px;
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

// Small "what's selected" read-out shown under each variation so the
// interaction is legible while comparing.
const Selected = styled.div`
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed ${PALETTE.grey[300]};
  font-size: 12px;
  color: ${PALETTE.grey[600]};

  strong {
    color: ${PALETTE.grey[900]};
    font-weight: 600;
  }
`;

const FieldLabel = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin-bottom: 10px;
`;

const CustomFields = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 4px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

function selectionSummary(
  slotId: string,
  custom: { start: string; end: string },
) {
  if (slotId === CUSTOM_ID) {
    if (!custom.start || !custom.end) return "Custom time — not set yet";
    return `Custom · ${fmtRange(new Date(custom.start), new Date(custom.end))}`;
  }
  const slot = SLOTS.find((s) => s.id === slotId);
  if (!slot) return "Nothing selected yet";
  return `${slot.label} · ${fmtRange(slot.start, slot.end)}`;
}

/* --------------------------------------------------------------------------
 * Variation 1 — Radio tiles, with "Custom time" as its own tile
 * The current wizard pattern, extended so custom is a first-class choice that
 * reveals date/time pickers inline when picked.
 * ------------------------------------------------------------------------ */

const V1Tiles = styled(Tiles)`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const SlotTags = styled.div`
  display: flex;
  gap: 6px;
  margin-top: 8px;
`;

function VariationTiles() {
  const [sel, setSel] = useState("off-peak");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);

  return (
    <>
      <V1Tiles
        isCentered={false}
        name="v1-window"
        value={sel}
        onChange={(e) => setSel(e.target.value)}
      >
        {SLOTS.map((slot) => (
          <Tiles.Tile value={slot.id} key={slot.id}>
            <Tiles.Label>{slot.label}</Tiles.Label>
            <Tiles.Description>{fmtRange(slot.start, slot.end)}</Tiles.Description>
            <SlotTags>
              <StatusTag status={slot.status} />
            </SlotTags>
          </Tiles.Tile>
        ))}
        <Tiles.Tile value={CUSTOM_ID}>
          <Tiles.Label>Custom time</Tiles.Label>
          <Tiles.Description>Set your own start and end</Tiles.Description>
        </Tiles.Tile>
      </V1Tiles>

      {sel === CUSTOM_ID && (
        <CustomFields>
          <DateTimeField
            label="Planned start"
            value={custom.start}
            onChange={(v) => setCustom((c) => ({ ...c, start: v }))}
          />
          <DateTimeField
            label="Planned end"
            value={custom.end}
            onChange={(v) => setCustom((c) => ({ ...c, end: v }))}
          />
        </CustomFields>
      )}

      <Selected>
        Selected: <strong>{selectionSummary(sel, custom)}</strong>
      </Selected>
    </>
  );
}

/* --------------------------------------------------------------------------
 * Variation 2 — Selectable list rows + expandable custom row
 * A denser, scannable list. Each suggestion is a full-width row with a check
 * on the left when active and the status tag on the right. A final row toggles
 * open the custom pickers.
 * ------------------------------------------------------------------------ */

const List = styled.div`
  display: flex;
  flex-direction: column;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  overflow: hidden;
`;

const Row = styled.button<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  text-align: left;
  padding: 14px 16px;
  background: ${(p) => (p.$selected ? PALETTE.blue[100] : PALETTE.white)};
  border: none;
  border-bottom: 1px solid ${PALETTE.grey[200]};
  cursor: pointer;
  transition: background 0.12s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: ${(p) => (p.$selected ? PALETTE.blue[100] : PALETTE.grey[100])};
  }
`;

const RowRadio = styled.span<{ $selected: boolean }>`
  width: 18px;
  height: 18px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 2px solid
    ${(p) => (p.$selected ? PALETTE.blue[600] : PALETTE.grey[400])};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.white};

  &::after {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${(p) => (p.$selected ? PALETTE.blue[600] : "transparent")};
  }
`;

const RowBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const RowTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const RowMeta = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  margin-top: 2px;
`;

const RowEnd = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  color: ${PALETTE.grey[600]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const CustomPanel = styled.div`
  padding: 16px;
  background: ${PALETTE.grey[100]};
  border-top: 1px solid ${PALETTE.grey[200]};
`;

function VariationList() {
  const [sel, setSel] = useState("off-peak");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);
  const customOpen = sel === CUSTOM_ID;

  return (
    <>
      <List>
        {SLOTS.map((slot) => {
          const selected = sel === slot.id;
          return (
            <Row
              key={slot.id}
              type="button"
              $selected={selected}
              onClick={() => setSel(slot.id)}
              aria-pressed={selected}
            >
              <RowRadio $selected={selected} />
              <RowBody>
                <RowTitle>{slot.label}</RowTitle>
                <RowMeta>{fmtRange(slot.start, slot.end)}</RowMeta>
              </RowBody>
              <RowEnd>
                <StatusTag status={slot.status} />
              </RowEnd>
            </Row>
          );
        })}
        <Row
          type="button"
          $selected={customOpen}
          onClick={() => setSel(CUSTOM_ID)}
          aria-pressed={customOpen}
        >
          <RowRadio $selected={customOpen} />
          <RowBody>
            <RowTitle>Set a custom time</RowTitle>
            <RowMeta>Choose any start and end</RowMeta>
          </RowBody>
          <RowEnd>
            <PencilIcon />
          </RowEnd>
        </Row>
        {customOpen && (
          <CustomPanel>
            <CustomFields>
              <DateTimeField
                label="Planned start"
                value={custom.start}
                onChange={(v) => setCustom((c) => ({ ...c, start: v }))}
              />
              <DateTimeField
                label="Planned end"
                value={custom.end}
                onChange={(v) => setCustom((c) => ({ ...c, end: v }))}
              />
            </CustomFields>
          </CustomPanel>
        )}
      </List>

      <Selected>
        Selected: <strong>{selectionSummary(sel, custom)}</strong>
      </Selected>
    </>
  );
}

/* --------------------------------------------------------------------------
 * Variation 3 — Compact Select dropdown + custom reveal
 * The most space-efficient: a single Flora Select lists the suggestions and a
 * "Custom…" option. Picking Custom reveals the pickers; a status tag echoes the
 * chosen suggestion's availability next to the control.
 * ------------------------------------------------------------------------ */

const SelectRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const SelectWrap = styled.div`
  flex: 1;
  min-width: 0;
`;

function VariationSelect() {
  const [sel, setSel] = useState("off-peak");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);
  const slot = SLOTS.find((s) => s.id === sel);

  return (
    <>
      <Field>
        <Field.Label>Implementation window</Field.Label>
        <SelectRow>
          <SelectWrap>
            <Select value={sel} onChange={(e) => setSel(e.target.value)}>
              {SLOTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} — {fmtRange(s.start, s.end)}
                </option>
              ))}
              <option value={CUSTOM_ID}>Custom time…</option>
            </Select>
          </SelectWrap>
          {slot && <StatusTag status={slot.status} />}
        </SelectRow>
      </Field>

      {sel === CUSTOM_ID && (
        <CustomFields>
          <DateTimeField
            label="Planned start"
            value={custom.start}
            onChange={(v) => setCustom((c) => ({ ...c, start: v }))}
          />
          <DateTimeField
            label="Planned end"
            value={custom.end}
            onChange={(v) => setCustom((c) => ({ ...c, end: v }))}
          />
        </CustomFields>
      )}

      {slot?.status === "conflict" && (
        <Alert type="warning" style={{ marginTop: 16 }}>
          <Alert.Title>Scheduling conflict</Alert.Title>
          This window overlaps with {slot.conflictName}. Pick another slot or set
          a custom time.
        </Alert>
      )}

      <Selected>
        Selected: <strong>{selectionSummary(sel, custom)}</strong>
      </Selected>
    </>
  );
}

/* --------------------------------------------------------------------------
 * Variation 4 — Quick-pick chips over always-editable custom fields
 * Custom-first: the date/time fields are always visible and are the source of
 * truth. Suggestions are shortcut "chips" that fill the fields; editing a field
 * clears the active chip. Good when most users tweak a suggestion.
 * ------------------------------------------------------------------------ */

// Matches the audit-log timeline filter row (FiltersContainer): Flora
// ToggleButtons in a wrapping flex row with 8px gaps.
const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

// Date-only range shown inside a chip: "start date – end date".
const fmtChipRange = (s: Date, e: Date) => `${fmtDate(s)} – ${fmtDate(e)}`;

// Filled Flora warning icon shown at the end of a conflicting chip, tinted
// with the semantic warning foreground color.
const ChipEndIcon = styled.span`
  display: inline-flex;
  margin-left: 6px;
  vertical-align: middle;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.warning" })};

  svg {
    width: 16px;
    height: 16px;
  }
`;

function VariationChips() {
  const [activeChip, setActiveChip] = useState("off-peak");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);
  const activeSlot = SLOTS.find((s) => s.id === activeChip);

  const pickChip = (slot: Slot) => {
    setActiveChip(slot.id);
    setCustom({ start: toLocalInput(slot.start), end: toLocalInput(slot.end) });
  };

  const editCustom = (patch: Partial<typeof custom>) => {
    setActiveChip(CUSTOM_ID);
    setCustom((c) => ({ ...c, ...patch }));
  };

  return (
    <>
      <Field style={{ marginBottom: 10 }}>
        <Field.Label>Recommended</Field.Label>
      </Field>
      <ChipRow>
        {SLOTS.map((slot) => (
          <ToggleButton
            key={slot.id}
            size="medium"
            isPressed={activeChip === slot.id}
            onClick={() => pickChip(slot)}
          >
            {fmtChipRange(slot.start, slot.end)}
            {slot.status === "conflict" && (
              <ChipEndIcon>
                <TriangleExclamationFillIcon />
              </ChipEndIcon>
            )}
          </ToggleButton>
        ))}
      </ChipRow>

      <CustomFields>
        <DateTimeField
          label="Start"
          value={custom.start}
          onChange={(v) => editCustom({ start: v })}
        />
        <DateTimeField
          label="End"
          value={custom.end}
          onChange={(v) => editCustom({ end: v })}
        />
      </CustomFields>

      {activeSlot?.status === "conflict" && (
        <Alert type="warning" style={{ marginTop: 16 }}>
          <Alert.Title>Scheduling conflict</Alert.Title>
          The {activeSlot.label} window overlaps with {activeSlot.conflictName}.
          Pick another window or set a custom time.
        </Alert>
      )}

      <Selected>
        Selected: <strong>{selectionSummary(activeChip, custom)}</strong>
      </Selected>
    </>
  );
}

/* --------------------------------------------------------------------------
 * Variation 5 — Side-by-side: suggestion cards | custom panel
 * Suggestions and custom sit next to each other so neither is hidden. Left:
 * stacked selectable cards with badges. Right: a Well with the custom pickers,
 * always editable. Selecting on one side deselects the other.
 * ------------------------------------------------------------------------ */

const SplitLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: start;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const CardStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const SlotCard = styled.button<{ $selected: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
  padding: 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.12s ease;
  background: ${PALETTE.white};
  border: 1px solid
    ${(p) => (p.$selected ? PALETTE.blue[600] : PALETTE.grey[300])};
  box-shadow: ${(p) =>
    p.$selected ? `0 0 0 1px ${PALETTE.blue[600]}` : "none"};

  &:hover {
    border-color: ${PALETTE.blue[600]};
  }
`;

const SlotCardTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const SlotCardMeta = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
`;

const CustomWell = styled(Well)`
  padding: 16px;
`;

const CustomWellHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const CustomStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

function VariationSplit() {
  const [sel, setSel] = useState("off-peak");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);
  const customActive = sel === CUSTOM_ID;

  return (
    <>
      <SplitLayout>
        <div>
          <FieldLabel>Recommended</FieldLabel>
          <CardStack>
            {SLOTS.map((slot) => (
              <SlotCard
                key={slot.id}
                type="button"
                $selected={sel === slot.id}
                onClick={() => setSel(slot.id)}
              >
                <SlotCardTitle>{slot.label}</SlotCardTitle>
                <SlotCardMeta>{fmtRange(slot.start, slot.end)}</SlotCardMeta>
                <div>
                  <StatusTag status={slot.status} />
                </div>
              </SlotCard>
            ))}
          </CardStack>
        </div>

        <div>
          <FieldLabel>Or set a custom time</FieldLabel>
          <CustomWell
            style={
              customActive
                ? { boxShadow: `0 0 0 1px ${PALETTE.blue[600]}` }
                : undefined
            }
          >
            <CustomWellHead>
              <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                Custom window
              </SM>
              {customActive && (
                <Tag hue="blue" size="small">
                  <span>Selected</span>
                </Tag>
              )}
            </CustomWellHead>
            <CustomStack>
              <DateTimeField
                label="Planned start"
                value={custom.start}
                onChange={(v) => {
                  setSel(CUSTOM_ID);
                  setCustom((c) => ({ ...c, start: v }));
                }}
              />
              <DateTimeField
                label="Planned end"
                value={custom.end}
                onChange={(v) => {
                  setSel(CUSTOM_ID);
                  setCustom((c) => ({ ...c, end: v }));
                }}
              />
              {!customActive && (
                <Button isBasic isStretched onClick={() => setSel(CUSTOM_ID)}>
                  Use custom time
                </Button>
              )}
            </CustomStack>
          </CustomWell>
        </div>
      </SplitLayout>

      <Selected>
        Selected: <strong>{selectionSummary(sel, custom)}</strong>
      </Selected>
    </>
  );
}

/* --------------------------------------------------------------------------
 * Page
 * ------------------------------------------------------------------------ */

const VARIATIONS: { title: string; desc: string; render: () => React.ReactNode }[] =
  [
    {
      title: "1 — Radio tiles + a Custom tile",
      desc: "Today's wizard pattern, extended so \u201CCustom time\u201D is its own tile. Picking it reveals the date/time pickers inline. Familiar, but tiles get tall with many slots.",
      render: () => <VariationTiles />,
    },
    {
      title: "2 — Selectable list rows + expandable custom",
      desc: "A dense, scannable list. Each suggestion is a row with a radio and a status tag; a final row expands the custom pickers in place. Scales well to many slots.",
      render: () => <VariationList />,
    },
    {
      title: "3 — Compact Select + custom reveal",
      desc: "The most compact: one Flora Select lists suggestions plus a \u201CCustom time\u2026\u201D option that reveals the pickers. Conflict surfaces as an inline alert. Best when vertical space is tight.",
      render: () => <VariationSelect />,
    },
    {
      title: "4 — Quick-pick chips over editable fields",
      desc: "Custom-first: the date/time fields are always visible and authoritative. Suggestions are shortcut chips that fill the fields; editing a field switches to custom. Great when people usually tweak a suggestion.",
      render: () => <VariationChips />,
    },
    {
      title: "5 — Side-by-side suggestions + custom panel",
      desc: "Suggestions and custom live next to each other so neither is buried. Left: selectable cards with badges. Right: an always-editable custom Well. Selecting one side clears the other.",
      render: () => <VariationSplit />,
    },
  ];

export default function ScheduleSelectLab() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Schedule picker — design exploration</PageTitle>
          <PageSub>
            Five ways to let a requester choose an implementation window. Each
            offers a few recommended slots (with Recommended / Available /
            Conflict badges) and a way to set a fully custom start and end, so
            suggestions and custom coexist. Every variation below is interactive.
            Standalone lab page — the real Create change request wizard is
            unchanged.
          </PageSub>

          {VARIATIONS.map((v) => (
            <Card key={v.title}>
              <CardTitle>{v.title}</CardTitle>
              <CardDesc>{v.desc}</CardDesc>
              {v.render()}
            </Card>
          ))}

          <MD style={{ color: PALETTE.grey[600], marginTop: 8 }}>
            Tell me which direction you like (or a mix) and I'll wire it into{" "}
            <strong>ChangeRequestWizard</strong>.
          </MD>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
