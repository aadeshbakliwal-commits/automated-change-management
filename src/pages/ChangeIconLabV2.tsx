import type { JSX } from "react";
import styled from "styled-components";
import { PALETTE, ThemeProvider } from "@zendesk-ui/react-components";

// Design exploration v2 — a fresh set of "Change management" nav icons.
//
// The problem with the current icon (two opposing arrows / "swap") is that it
// reads as a generic transfer / sync / refresh glyph — it says "movement," not
// "governed change." This lab proposes six icons that each carry a stronger,
// more specific change-MANAGEMENT meaning: control, approval, and a managed
// transition — not just motion.
//
// Every icon is authored on Flora's 20×20 grid using `currentColor`, in both
// Flora styles: linear (1.5px outline strokes, round caps/joins) and filled
// (solid shapes with transparent cut-outs via mask / even-odd, so they hold on
// light, tinted, and dark surfaces). Standalone lab — nothing in the prototype
// is changed. Route: /lab/change-icon-v2.

type IconProps = { size?: number };

const svgProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 20 20",
  focusable: false as const,
  "aria-hidden": true,
});

/* ── 0 · Current icon (reference — what we're replacing) ──────────────── */

const CurrentFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <path d="M4.9 6.2H10.6V4.3L15.8 7 10.6 9.7V7.8H4.9A.8.8 0 0 1 4.9 6.2Z" />
    <path d="M15.1 12.2H9.4V10.3L4.2 13 9.4 15.7V13.8H15.1A.8.8 0 0 0 15.1 12.2Z" />
  </svg>
);

/* ── 1 · Exchange — bold, rounded two-arrow swap (one out, one in) ─────── */

const GatedLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* top arrow → right */}
      <path d="M3.5 7H13.5" />
      <path d="M11 4.3 14.5 7 11 9.7" />
      {/* bottom arrow → left */}
      <path d="M16.5 13H6.5" />
      <path d="M9 10.3 5.5 13 9 15.7" />
    </g>
  </svg>
);

const GatedFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    {/* top arrow → right: rounded bar + solid head */}
    <rect x="3" y="5.6" width="8.6" height="2.9" rx="1.45" />
    <path d="M10.6 4 16 7 10.6 10Z" />
    {/* bottom arrow → left: solid head + rounded bar */}
    <rect x="8.4" y="11.5" width="8.6" height="2.9" rx="1.45" />
    <path d="M9.4 10 4 13 9.4 16Z" />
  </svg>
);

/* ── 2 · Decision — the change routes through a review/CAB decision ───── */

const DecisionLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 3.6 16.4 10 10 16.4 3.6 10Z" />
      <path d="M7.3 10 9.2 11.9 12.7 8.1" />
    </g>
  </svg>
);

const DecisionFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <mask id="decision-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
      <rect width="20" height="20" fill="white" />
      <path
        d="M7.3 10 9.2 11.9 12.7 8.1"
        stroke="black"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </mask>
    <path d="M10 3.6 16.4 10 10 16.4 3.6 10Z" mask="url(#decision-fill)" />
  </svg>
);

/* ── 3 · Governed change — a change (pencil) inside a control shield ──── */

const ShieldLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 3 15.5 5.1V9.8C15.5 13.4 13.1 15.8 10 17 6.9 15.8 4.5 13.4 4.5 9.8V5.1Z" />
      <path d="M11.7 7.8 12.9 9 9.3 12.6 7.9 12.9 8.2 11.5Z" />
    </g>
  </svg>
);

const ShieldFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <mask id="shield-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
      <rect width="20" height="20" fill="white" />
      <path
        d="M11.7 7.8 12.9 9 9.3 12.6 7.9 12.9 8.2 11.5Z"
        fill="black"
      />
      <path
        d="M11.7 7.8 12.9 9"
        stroke="black"
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </mask>
    <path
      d="M10 3 15.5 5.1V9.8C15.5 13.4 13.1 15.8 10 17 6.9 15.8 4.5 13.4 4.5 9.8V5.1Z"
      mask="url(#shield-fill)"
    />
  </svg>
);

/* ── 4 · Managed request — the change-request record moving forward ───── */

const RequestLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3.5H11L14 6.5V16.5H6Z" />
      <path d="M11 3.5V6.5H14" />
      <path d="M7.8 11.3H11.6" />
      <path d="M10.1 9.8 11.9 11.3 10.1 12.8" />
    </g>
  </svg>
);

const RequestFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <mask id="request-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
      <rect width="20" height="20" fill="white" />
      <path d="M7.6 10.5H11.4" stroke="black" strokeWidth={1.6} strokeLinecap="round" />
      <path
        d="M9.9 9 11.7 10.5 9.9 12"
        stroke="black"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </mask>
    <path d="M6 3.5H10.8L14 6.7V16.5H6Z" mask="url(#request-fill)" />
    <path d="M10.8 3.5 14 6.7H10.8Z" fill={PALETTE.white} fillOpacity={0.001} />
  </svg>
);

/* ── 5 · State step — moving from a current state to a new one (v1→v2) ── */

const StepLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3.5" y="10.5" width="5" height="5" rx="1.2" />
      <rect x="11.5" y="4.5" width="5" height="5" rx="1.2" />
      <path d="M8.9 10.8 11.3 8.4" />
      <path d="M9 8.2 11.5 8.2 11.5 10.7" />
    </g>
  </svg>
);

const StepFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <rect x="3.5" y="10.5" width="5.2" height="5.2" rx="1.3" />
    <rect x="11.3" y="4.3" width="5.2" height="5.2" rx="1.3" />
    <path
      d="M8.9 10.9 11.4 8.4"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M8.6 8 12 8 12 11.4Z" />
  </svg>
);

/* ── 6 · Governed cycle — the change lifecycle, verified (check) ──────── */

const CycleCheckLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <path
      d="M5 7A6 6 0 1 1 4.3 11.4"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M4.6 4.2 5.2 7.3 8.3 6.6Z" fill="currentColor" />
    <path
      d="M7.6 10 9.3 11.7 12.4 8.3"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CycleCheckFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <mask id="cyclecheck-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
      <rect width="20" height="20" fill="white" />
      <path
        d="M7.6 10 9.3 11.7 12.4 8.3"
        stroke="black"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </mask>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3.9 10a6.1 6.1 0 1 0 12.2 0 6.1 6.1 0 1 0-12.2 0ZM6 10a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
      mask="url(#cyclecheck-fill)"
    />
    <path d="M4.5 4 5.2 7.4 8.5 6.5Z" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   KEYWORD-DRIVEN SET — icons derived from the three change-management themes:
   Transition · Human/Alignment · Structure. Each maps a "life keyword" to a
   concrete Flora glyph.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── A · Bridge — Transition: moving from state A to state B (journey) ─── */

const BridgeLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 13.5V9.5" />
      <path d="M17.5 13.5V9.5" />
      <path d="M2.5 10.5C6 10.5 6.5 6.5 10 6.5 13.5 6.5 14 10.5 17.5 10.5" />
      <path d="M6.7 8.4V13.5" />
      <path d="M13.3 8.4V13.5" />
    </g>
  </svg>
);

const BridgeFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    {/* the arch/deck as a solid stroke */}
    <path
      d="M2.5 10.5C6 10.5 6.5 6.3 10 6.3 13.5 6.3 14 10.5 17.5 10.5"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      fill="none"
    />
    {/* suspension posts */}
    <rect x="6" y="8.2" width="1.5" height="5.6" rx="0.75" />
    <rect x="12.5" y="8.2" width="1.5" height="5.6" rx="0.75" />
    {/* end towers */}
    <rect x="1.8" y="9.4" width="1.8" height="4.4" rx="0.9" />
    <rect x="16.4" y="9.4" width="1.8" height="4.4" rx="0.9" />
  </svg>
);

/* ── B · Alignment — Human: people moving together in harmony ─────────── */

const AlignmentLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="6.3" cy="6.5" r="2.1" />
      <circle cx="13.7" cy="6.5" r="2.1" />
      <path d="M3 15.5C3 12.8 4.5 11.2 6.3 11.2 8.1 11.2 9.6 12.8 9.6 15.5" />
      <path d="M10.4 15.5C10.4 12.8 11.9 11.2 13.7 11.2 15.5 11.2 17 12.8 17 15.5" />
    </g>
  </svg>
);

const AlignmentFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <circle cx="6.3" cy="6.3" r="2.4" />
    <circle cx="13.7" cy="6.3" r="2.4" />
    <path d="M2.6 15.8C2.6 12.7 4.2 10.9 6.3 10.9 8.4 10.9 10 12.7 10 15.8Z" />
    <path d="M10 15.8C10 12.7 11.6 10.9 13.7 10.9 15.8 10.9 17.4 12.7 17.4 15.8Z" />
  </svg>
);

/* ── C · Framework — Structure: order/path brought to the change ──────── */

const FrameworkLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="5" cy="5" r="1.8" />
      <circle cx="15" cy="5" r="1.8" />
      <circle cx="10" cy="15" r="1.8" />
      <path d="M6.8 5H13.2" />
      <path d="M5.7 6.6 9.3 13.4" />
      <path d="M14.3 6.6 10.7 13.4" />
    </g>
  </svg>
);

const FrameworkFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <path
      d="M5 5H15M5 5 10 15 15 5"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="5" cy="5" r="2.3" />
    <circle cx="15" cy="5" r="2.3" />
    <circle cx="10" cy="15" r="2.3" />
  </svg>
);

/* ── D · Growth — Transformation: an upward, thriving progression ─────── */

const GrowthLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 16 8 11 11.5 13.5 16 7" />
      <path d="M12.4 7H16V10.6" />
    </g>
  </svg>
);

const GrowthFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <path
      d="M4 16 8 11 11.5 13.5 15.4 7.6"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M11.6 6.4H16.4V11.2Z" />
  </svg>
);

/* ── E · Stepped exchange — Z-shaped swap: top→right, diagonal, bottom→left */

const SteppedLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* top bar → right */}
      <path d="M7 6H12" />
      <path d="M11.8 4.2 14.2 6 11.8 7.8" />
      {/* diagonal connecting the two tails */}
      <path d="M7 6 13 14" />
      {/* bottom bar → left */}
      <path d="M13 14H8" />
      <path d="M8.2 12.2 5.8 14 8.2 15.8" />
    </g>
  </svg>
);

const SteppedFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 6H11.8" />
      <path d="M7 6 13 14" />
      <path d="M13 14H8.2" />
    </g>
    {/* solid arrowheads */}
    <path fill="currentColor" d="M11.3 3.8 14.8 6 11.3 8.2Z" />
    <path fill="currentColor" d="M8.7 11.8 5.2 14 8.7 16.2Z" />
  </svg>
);

/* ── F · Contained exchange — arrows knocked out of a rounded-square tile */

const ContainedLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="miter"
      strokeMiterlimit={10}
    >
      {/* top arrow → LEFT: barb end → sharp tip → shaft (single path, mitered point) */}
      <path d="M8.9 4.6 5.2 7.5H14" />
      {/* bottom arrow → RIGHT: barb end → sharp tip → shaft */}
      <path d="M11.1 15.4 14.8 12.5H6" />
    </g>
  </svg>
);

const ContainedFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    {/* top arrow → LEFT: solid shaft + solid pointed upper half-barb (Flora filled) */}
    <path d="M5 6.8H14.5V8.6H5Z" />
    <path d="M8.4 3.9 9.6 5.2 5.4 8.35 4.2 7.05Z" />
    {/* bottom arrow → RIGHT: solid shaft + solid pointed lower half-barb */}
    <path d="M5.5 11.4H15V13.2H5.5Z" />
    <path d="M11.6 16.1 10.4 14.8 14.6 11.65 15.8 12.95Z" />
  </svg>
);

/* ── G · Shielded exchange — the contained exchange arrows inside a shield */

const ShieldedExchangeLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    {/* control shield */}
    <path
      d="M10 3 15.5 5.1V9.8C15.5 13.4 13.1 15.8 10 17 6.9 15.8 4.5 13.4 4.5 9.8V5.1Z"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* the contained-exchange half-barb arrows, scaled to sit inside the shield */}
    <g transform="translate(10 9.6) scale(0.52) translate(-10 -10)">
      <g
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="miter"
        strokeMiterlimit={10}
      >
        {/* top arrow → LEFT: barb → sharp tip → shaft */}
        <path d="M8.9 4.6 5.2 7.5H14" />
        {/* bottom arrow → RIGHT: barb → sharp tip → shaft */}
        <path d="M11.1 15.4 14.8 12.5H6" />
      </g>
    </g>
  </svg>
);

const ShieldedExchangeFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <mask id="shielded-exchange-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
      <rect width="20" height="20" fill="white" />
      {/* knock the half-barb swap arrows out of the solid shield */}
      <g transform="translate(10 9.6) scale(0.52) translate(-10 -10)">
        <g
          stroke="black"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="miter"
          strokeMiterlimit={10}
          fill="none"
        >
          <path d="M8.9 4.6 5.2 7.5H14" />
          <path d="M11.1 15.4 14.8 12.5H6" />
        </g>
      </g>
    </mask>
    <path
      d="M10 3 15.5 5.1V9.8C15.5 13.4 13.1 15.8 10 17 6.9 15.8 4.5 13.4 4.5 9.8V5.1Z"
      mask="url(#shielded-exchange-fill)"
    />
  </svg>
);

/* ── Data ─────────────────────────────────────────────────────────────── */

type IconSet = {
  id: string;
  name: string;
  metaphor: string;
  readsAs: string;
  distinct: string;
  legibility: string;
  verdict: string;
  recommended?: boolean;
  Linear: (p: IconProps) => JSX.Element;
  Filled: (p: IconProps) => JSX.Element;
};

const ICONS: IconSet[] = [
  {
    id: "exchange",
    name: "1 — Exchange",
    metaphor: "Bold two-arrow swap (one out, one in) with rounded bars and solid heads — replacing a current state with a new one.",
    readsAs: "Change / swap of one thing for another",
    distinct: "Medium — bolder, rounder take on the classic swap",
    legibility: "Strong — chunky bars stay clear at 20px",
    verdict: "Familiar and instantly legible; the friendly, high-contrast default",
    recommended: true,
    Linear: GatedLinear,
    Filled: GatedFilled,
  },
  {
    id: "decision",
    name: "2 — Decision (CAB)",
    metaphor: "A flowchart decision diamond with a check — every change routes through a review / Change Advisory Board.",
    readsAs: "Approved through a review step",
    distinct: "High — diamond is unambiguous process language",
    legibility: "Strong",
    verdict: "Great ITSM signal; leans process over the change itself",
    Linear: DecisionLinear,
    Filled: DecisionFilled,
  },
  {
    id: "shield",
    name: "3 — Governed change",
    metaphor: "A pencil (edit) inside a shield (control) — a modification made under governance.",
    readsAs: "Protected / controlled editing",
    distinct: "High — shield is the clearest 'managed' cue",
    legibility: "Good (pencil is small at 20px)",
    verdict: "Strongest 'management' meaning; edit detail is delicate",
    Linear: ShieldLinear,
    Filled: ShieldFilled,
  },
  {
    id: "request",
    name: "4 — Managed request",
    metaphor: "A document with a forward arrow — the change-request record advancing through the workflow.",
    readsAs: "A request / ticket in motion",
    distinct: "Medium — doc icons are common, arrow adds intent",
    legibility: "Good",
    verdict: "Ties directly to 'change request'; busier at small sizes",
    Linear: RequestLinear,
    Filled: RequestFilled,
  },
  {
    id: "step",
    name: "5 — State step (v1 → v2)",
    metaphor: "Two offset cards with a step-up arrow — moving a system from its current state to a new, approved one.",
    readsAs: "Version / state progression",
    distinct: "Medium — clean, but close to a generic 'move' glyph",
    legibility: "Strong",
    verdict: "Calm and enterprise-safe; least ITSM-specific",
    Linear: StepLinear,
    Filled: StepFilled,
  },
  {
    id: "cycle-check",
    name: "6 — Governed cycle",
    metaphor: "A single lifecycle arrow closing onto a check — the change loop (request→review→implement) that ends in verification.",
    readsAs: "A verified process loop",
    distinct: "Medium — the check rescues it from looking like refresh",
    legibility: "Good (check is small)",
    verdict: "Nice lifecycle story; risks reading as sync without the check",
    Linear: CycleCheckLinear,
    Filled: CycleCheckFilled,
  },
];

/* Keyword-driven concepts — one glyph per change-management theme. */
type KeywordIcon = {
  id: string;
  theme: string;
  keywords: string;
  vibe: string;
  name: string;
  rationale: string;
  Linear: (p: IconProps) => JSX.Element;
  Filled: (p: IconProps) => JSX.Element;
};

const KEYWORD_ICONS: KeywordIcon[] = [
  {
    id: "shielded-exchange",
    theme: "Structure + Transition",
    keywords: "Governed · Exchange · Change",
    vibe: "Two half-barb arrows crossing — a clean give-and-take swap — held inside a protective shield",
    name: "★ Shielded exchange (new)",
    rationale:
      "Combines the two strongest cues: the contained-exchange half-barb arrows (a clean give-and-take swap) nested inside a control shield (governance). Reads as 'change made under control' — governed change, not just motion. Authored on the Flora 20×20 grid; the filled variant knocks the arrows out of the solid shield so it holds on light, tinted, and dark surfaces.",
    Linear: ShieldedExchangeLinear,
    Filled: ShieldedExchangeFilled,
  },
  {
    id: "contained",
    theme: "Transition",
    keywords: "Exchange · Swap · Change",
    vibe: "Two half-barb arrows crossing — a clean give-and-take swap",
    name: "★ Contained exchange (latest)",
    rationale:
      "Matches the reference exactly: top arrow points left with a single upper barb, bottom arrow points right with a single lower barb. Minimal, modern, and unmistakably 'exchange / change'.",
    Linear: ContainedLinear,
    Filled: ContainedFilled,
  },
  {
    id: "bridge",
    theme: "Transition",
    keywords: "Journey · Bridge · Shift",
    vibe: "Moving from Point A to Point B; progress",
    name: "Bridge",
    rationale:
      "A bridge is the purest metaphor for transition — it literally spans a gap, carrying you from a current state to a desired one. Reads as 'safe passage through change,' not just movement.",
    Linear: BridgeLinear,
    Filled: BridgeFilled,
  },
  {
    id: "stepped",
    theme: "Transition",
    keywords: "Shift · Journey · Progress",
    vibe: "A staggered, deliberate move from one lane to another",
    name: "Stepped exchange",
    rationale:
      "A Z-shaped swap — top track flows right, drops down a diagonal, and returns left along the bottom. Reads as a deliberate, staged transition (not just a flat swap), echoing the phased nature of a managed change.",
    Linear: SteppedLinear,
    Filled: SteppedFilled,
  },
  {
    id: "growth",
    theme: "Transformation",
    keywords: "Evolution · Growth · Adaptation",
    vibe: "Progress that trends upward and thrives",
    name: "Growth arc",
    rationale:
      "A rising line ending in an arrow captures evolution and positive outcome — the change delivers improvement. Optimistic and instantly legible, though close to a generic 'trending up' glyph.",
    Linear: GrowthLinear,
    Filled: GrowthFilled,
  },
  {
    id: "alignment",
    theme: "Human & Alignment",
    keywords: "Unity · Collaboration · Culture",
    vibe: "People moving together in harmony",
    name: "Aligned people",
    rationale:
      "Two figures side by side foreground the human side of change — adoption, empathy, teams moving together. The strongest 'people' cue, but less specific to change on its own.",
    Linear: AlignmentLinear,
    Filled: AlignmentFilled,
  },
  {
    id: "framework",
    theme: "Structure",
    keywords: "Framework · Strategy · Process",
    vibe: "Order brought to chaos; a clear path forward",
    name: "Framework",
    rationale:
      "Three linked nodes form a stable structure — the governed framework that brings order to change. Signals strategy and process; leans slightly technical/graph-like.",
    Linear: FrameworkLinear,
    Filled: FrameworkFilled,
  },
];

/* Design-process steps we followed to arrive at the icons. */
const PROCESS_STEPS: { step: string; title: string; detail: string }[] = [
  {
    step: "01",
    title: "Define the meaning",
    detail:
      "Start from what change management actually is — guiding people from a current state to a desired future state. The human side, not just the technical switch.",
  },
  {
    step: "02",
    title: "Extract life keywords",
    detail:
      "Group the vocabulary into three themes: Transition (journey, bridge, growth), Human & Alignment (unity, empathy, collaboration), and Structure (framework, process, order).",
  },
  {
    step: "03",
    title: "Map keyword → metaphor",
    detail:
      "Turn each theme into a concrete, drawable object: a bridge for transition, a rising arc for growth, aligned figures for people, linked nodes for framework.",
  },
  {
    step: "04",
    title: "Draw in the Flora system",
    detail:
      "Author every glyph on Flora's 20×20 grid with currentColor, in linear (1.5px round strokes) and filled (solid shapes, transparent cut-outs) styles — matching @zendesk-ui/assets.",
  },
  {
    step: "05",
    title: "Test & compare",
    detail:
      "Render each at 32px and 20px across light, tinted, and dark surfaces. Score for distinctiveness, legibility, and how clearly it says 'governed change' — then pick.",
  },
];

/* ── Styles ───────────────────────────────────────────────────────────── */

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
  max-width: 760px;
`;

const SectionLabel = styled.h2`
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${PALETTE.grey[600]};
  margin: 32px 0 12px;
`;

/* Explainer + process blocks */

const IntroCard = styled.section`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 28px 32px;
  margin-bottom: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
`;

const IntroHeading = styled.h3`
  font-size: 17px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px;
`;

const IntroBody = styled.p`
  font-size: 14px;
  line-height: 21px;
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px;
  &:last-child { margin-bottom: 0; }
`;

const ThemeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-top: 4px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const ThemeBox = styled.div`
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 10px;
  padding: 16px;
  background: ${PALETTE.grey[100]};
`;

const ThemeName = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin-bottom: 6px;
`;

const ThemeKeywords = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: ${PALETTE.blue[700]};
  margin-bottom: 6px;
`;

const ThemeVibe = styled.div`
  font-size: 12px;
  line-height: 17px;
  color: ${PALETTE.grey[600]};
  font-style: italic;
`;

const ProcessList = styled.ol`
  list-style: none;
  counter-reset: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const ProcessRow = styled.li`
  display: flex;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};
  &:last-child { border-bottom: none; }
`;

const ProcessNum = styled.div`
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: ${PALETTE.blue[100]};
  color: ${PALETTE.blue[700]};
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ProcessText = styled.div``;

const ProcessTitle = styled.div`
  font-size: 14px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin-bottom: 2px;
`;

const ProcessDetail = styled.div`
  font-size: 13px;
  line-height: 19px;
  color: ${PALETTE.grey[600]};
`;

const KeywordChip = styled.span`
  font-size: 11px;
  font-weight: 600;
  color: ${PALETTE.kale[700]};
  background: ${PALETTE.kale[100]};
  border-radius: 10px;
  padding: 2px 8px;
`;

const Card = styled.section<{ $accent?: boolean }>`
  background: ${PALETTE.white};
  border: 1px solid ${(p) => (p.$accent ? PALETTE.blue[400] : PALETTE.grey[300])};
  border-radius: 12px;
  padding: 24px 28px;
  margin-bottom: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
`;

const CardTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
`;

const CardTitle = styled.h3`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin: 0;
`;

const RecTag = styled.span`
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: ${PALETTE.blue[700]};
  background: ${PALETTE.blue[100]};
  border-radius: 10px;
  padding: 2px 8px;
`;

const CardDesc = styled.p`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin: 0 0 20px;
  max-width: 720px;
`;

const SwatchRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
`;

const Swatch = styled.div<{ $dark?: boolean; $tint?: string }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 132px;
  padding: 16px 12px 12px;
  border-radius: 10px;
  border: 1px solid ${(p) => (p.$dark ? "transparent" : PALETTE.grey[200])};
  background: ${(p) => (p.$dark ? PALETTE.grey[900] : PALETTE.white)};
  color: ${(p) =>
    p.$dark ? PALETTE.white : p.$tint ? p.$tint : PALETTE.grey[800]};
`;

const Glyphs = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  min-height: 32px;
`;

const SwatchLabel = styled.span<{ $dark?: boolean }>`
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: ${(p) => (p.$dark ? PALETTE.grey[400] : PALETTE.grey[600])};
`;

/* Rationale table */

const TableCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
  line-height: 17px;
`;

const Th = styled.th`
  text-align: left;
  font-weight: 700;
  color: ${PALETTE.grey[700]};
  background: ${PALETTE.grey[100]};
  padding: 12px 14px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  white-space: nowrap;
`;

const Td = styled.td`
  color: ${PALETTE.grey[700]};
  padding: 12px 14px;
  border-bottom: 1px solid ${PALETTE.grey[200]};
  vertical-align: top;
`;

const Tr = styled.tr<{ $accent?: boolean }>`
  background: ${(p) => (p.$accent ? PALETTE.blue[100] + "55" : "transparent")};
  &:last-child td {
    border-bottom: none;
  }
`;

const NameCell = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  white-space: nowrap;
`;

export default function ChangeIconLabV2() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Change management icon — exploration v2</PageTitle>
          <PageSub>
            The current nav icon (two opposing arrows) reads as a generic
            transfer / sync glyph — it communicates motion, not{" "}
            <em>governed change</em>. Below are six fresh directions, each
            authored on Flora's 20×20 grid with <code>currentColor</code>, in
            linear and filled styles. Filled variants use transparent cut-outs
            so they hold on light, tinted, and dark surfaces. This is a
            standalone lab — the live prototype is untouched.
          </PageSub>

          {/* What is change management */}
          <SectionLabel>What is change management?</SectionLabel>
          <IntroCard>
            <IntroHeading>Guiding people from a current state to a desired future state</IntroHeading>
            <IntroBody>
              At its core, change management is the structured process and
              framework used to guide individuals, teams, and entire
              organizations from their <strong>current state</strong> to a{" "}
              <strong>desired future state</strong>.
            </IntroBody>
            <IntroBody>
              It's less about the technical shift (like installing new software)
              and more about the <strong>human side of change</strong> — helping
              people adapt, minimize resistance, and embrace new ways of working.
              A good icon should carry that meaning, not just depict motion.
            </IntroBody>
          </IntroCard>

          {/* Core themes / life keywords */}
          <SectionLabel>Core concepts &amp; life keywords</SectionLabel>
          <IntroCard>
            <IntroBody>
              To build a strong visual metaphor we grouped the psychological and
              operational vocabulary of change into three themes. Each theme
              seeds a candidate icon below.
            </IntroBody>
            <ThemeGrid>
              <ThemeBox>
                <ThemeName>The transition phase</ThemeName>
                <ThemeKeywords>Evolution · Shift · Journey · Bridge · Growth</ThemeKeywords>
                <ThemeVibe>Moving from Point A to Point B; progress.</ThemeVibe>
              </ThemeBox>
              <ThemeBox>
                <ThemeName>The human &amp; alignment element</ThemeName>
                <ThemeKeywords>Alignment · Empathy · Unity · Collaboration</ThemeKeywords>
                <ThemeVibe>People moving together in harmony.</ThemeVibe>
              </ThemeBox>
              <ThemeBox>
                <ThemeName>The structural element</ThemeName>
                <ThemeKeywords>Framework · Strategy · Process · Optimization</ThemeKeywords>
                <ThemeVibe>Order brought to chaos; a clear path forward.</ThemeVibe>
              </ThemeBox>
            </ThemeGrid>
          </IntroCard>

          {/* Design process */}
          <SectionLabel>The process we followed</SectionLabel>
          <IntroCard>
            <ProcessList>
              {PROCESS_STEPS.map(({ step, title, detail }) => (
                <ProcessRow key={step}>
                  <ProcessNum>{step}</ProcessNum>
                  <ProcessText>
                    <ProcessTitle>{title}</ProcessTitle>
                    <ProcessDetail>{detail}</ProcessDetail>
                  </ProcessText>
                </ProcessRow>
              ))}
            </ProcessList>
          </IntroCard>

          {/* Keyword-driven icons */}
          <SectionLabel>New icons from the keywords</SectionLabel>
          {KEYWORD_ICONS.map(({ id, theme, keywords, vibe, name, rationale, Linear, Filled }) => (
            <Card key={id}>
              <CardTitleRow>
                <CardTitle>{name}</CardTitle>
                <KeywordChip>{theme}</KeywordChip>
              </CardTitleRow>
              <CardDesc>
                <strong>{keywords}</strong> — <em>{vibe}.</em> {rationale}
              </CardDesc>
              <SwatchRow>
                <Swatch>
                  <SwatchLabel>Linear</SwatchLabel>
                  <Glyphs>
                    <Linear size={32} />
                    <Linear size={20} />
                  </Glyphs>
                </Swatch>
                <Swatch>
                  <SwatchLabel>Filled</SwatchLabel>
                  <Glyphs>
                    <Filled size={32} />
                    <Filled size={20} />
                  </Glyphs>
                </Swatch>
                <Swatch $tint={PALETTE.blue[600]}>
                  <SwatchLabel>Filled · tint</SwatchLabel>
                  <Glyphs>
                    <Filled size={32} />
                    <Filled size={20} />
                  </Glyphs>
                </Swatch>
                <Swatch $dark>
                  <SwatchLabel $dark>Filled · dark</SwatchLabel>
                  <Glyphs>
                    <Filled size={32} />
                    <Filled size={20} />
                  </Glyphs>
                </Swatch>
              </SwatchRow>
            </Card>
          ))}

          {/* Reference */}
          <SectionLabel>Currently in use</SectionLabel>
          <Card>
            <CardTitleRow>
              <CardTitle>0 — Swap arrows (current)</CardTitle>
            </CardTitleRow>
            <CardDesc>
              Two opposing horizontal arrows. Clear as “movement,” but easily
              confused with sync, transfer, or refresh — it doesn't convey
              control, approval, or the managed nature of a change.
            </CardDesc>
            <SwatchRow>
              <Swatch>
                <SwatchLabel>Filled</SwatchLabel>
                <Glyphs>
                  <CurrentFilled size={32} />
                  <CurrentFilled size={20} />
                </Glyphs>
              </Swatch>
              <Swatch $tint={PALETTE.blue[600]}>
                <SwatchLabel>Filled · tint</SwatchLabel>
                <Glyphs>
                  <CurrentFilled size={32} />
                  <CurrentFilled size={20} />
                </Glyphs>
              </Swatch>
              <Swatch $dark>
                <SwatchLabel $dark>Filled · dark</SwatchLabel>
                <Glyphs>
                  <CurrentFilled size={32} />
                  <CurrentFilled size={20} />
                </Glyphs>
              </Swatch>
            </SwatchRow>
          </Card>

          {/* Candidates */}
          <SectionLabel>New directions</SectionLabel>
          {ICONS.map(({ id, name, metaphor, recommended, Linear, Filled }) => (
            <Card key={id} $accent={recommended}>
              <CardTitleRow>
                <CardTitle>{name}</CardTitle>
                {recommended && <RecTag>Recommended</RecTag>}
              </CardTitleRow>
              <CardDesc>{metaphor}</CardDesc>
              <SwatchRow>
                <Swatch>
                  <SwatchLabel>Linear</SwatchLabel>
                  <Glyphs>
                    <Linear size={32} />
                    <Linear size={20} />
                  </Glyphs>
                </Swatch>
                <Swatch>
                  <SwatchLabel>Filled</SwatchLabel>
                  <Glyphs>
                    <Filled size={32} />
                    <Filled size={20} />
                  </Glyphs>
                </Swatch>
                <Swatch $tint={PALETTE.blue[600]}>
                  <SwatchLabel>Filled · tint</SwatchLabel>
                  <Glyphs>
                    <Filled size={32} />
                    <Filled size={20} />
                  </Glyphs>
                </Swatch>
                <Swatch $dark>
                  <SwatchLabel $dark>Filled · dark</SwatchLabel>
                  <Glyphs>
                    <Filled size={32} />
                    <Filled size={20} />
                  </Glyphs>
                </Swatch>
              </SwatchRow>
            </Card>
          ))}

          {/* Rationale table */}
          <SectionLabel>Rationale &amp; comparison</SectionLabel>
          <TableCard>
            <Table>
              <thead>
                <tr>
                  <Th>Icon</Th>
                  <Th>Metaphor</Th>
                  <Th>Reads as</Th>
                  <Th>Distinctiveness</Th>
                  <Th>Legibility @20px</Th>
                  <Th>Verdict</Th>
                </tr>
              </thead>
              <tbody>
                {ICONS.map(({ id, name, metaphor, readsAs, distinct, legibility, verdict, recommended, Filled }) => (
                  <Tr key={id} $accent={recommended}>
                    <Td>
                      <NameCell>
                        <Filled size={20} />
                        {name}
                      </NameCell>
                    </Td>
                    <Td>{metaphor}</Td>
                    <Td>{readsAs}</Td>
                    <Td>{distinct}</Td>
                    <Td>{legibility}</Td>
                    <Td>{verdict}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableCard>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
