import styled from "styled-components";
import { PALETTE, ThemeProvider } from "@zendesk-ui/react-components";

// Design exploration — five candidate "Change management" icons, each drawn in
// Flora's two styles: linear (1.5px outline strokes) and filled (solid shapes,
// with transparent cut-outs via mask/even-odd so they read on any background).
// All are authored on Flora's 20×20 grid using `currentColor`, matching the
// real @zendesk-ui/assets icons. Standalone lab route: /lab/change-icon.

type IconProps = { size?: number };

const svgProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 20 20",
  focusable: false as const,
  "aria-hidden": true,
});

/* ── 1 · Swap (replace one thing for another) ─────────────────────────── */

const SwapLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 7H14.5" />
      <path d="M12 4.5 15 7 12 9.5" />
      <path d="M15.5 13H5.5" />
      <path d="M8 10.5 5 13 8 15.5" />
    </g>
  </svg>
);

const SwapFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <path d="M4.5 6.25H11.5V4.4L15.6 7 11.5 9.6V7.75H4.5A.75.75 0 0 1 4.5 6.25Z" />
    <path d="M15.5 12.25H8.5V10.4L4.4 13 8.5 15.6V13.75H15.5A.75.75 0 0 0 15.5 12.25Z" />
  </svg>
);

/* ── 2 · Cycle (continuous transition / iteration) ────────────────────── */

const CycleLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <path
      d="M4 10A6 6 0 0 1 14.6 6.1"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path
      d="M16 10A6 6 0 0 1 5.4 13.9"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path d="M13.3 4.6 16.6 5.9 14.6 8.7Z" fill="currentColor" />
    <path d="M6.7 15.4 3.4 14.1 5.4 11.3Z" fill="currentColor" />
  </svg>
);

const CycleFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3.9 10a6.1 6.1 0 1 0 12.2 0 6.1 6.1 0 1 0-12.2 0ZM6 10a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
    />
    <path d="M13.2 4.3 16.7 5.7 14.6 8.8Z" />
    <path d="M6.8 15.7 3.3 14.3 5.4 11.2Z" />
  </svg>
);

/* ── 3 · Branch (change workflow / versioning) ────────────────────────── */

const BranchLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 7v6" />
      <path d="M6 8c0 3 2.4 2 6 2" />
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="15" r="2" />
      <circle cx="14" cy="10" r="2" />
    </g>
  </svg>
);

const BranchFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <path
      d="M6 7v6M6 8c0 3 2.4 2 6 2"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="6" cy="5" r="2.4" />
    <circle cx="6" cy="15" r="2.4" />
    <circle cx="14" cy="10" r="2.4" />
  </svg>
);

/* ── 4 · State transition (A → B) ─────────────────────────────────────── */

const TransitionLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2.5" y="7" width="4.5" height="4.5" rx="1" />
      <rect x="13" y="7" width="4.5" height="4.5" rx="1" />
      <path d="M7.8 9.25H12" />
      <path d="M10.3 7.75 12.2 9.25 10.3 10.75" />
    </g>
  </svg>
);

const TransitionFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <rect x="2.5" y="7" width="4.5" height="4.5" rx="1.2" />
    <rect x="13" y="7" width="4.5" height="4.5" rx="1.2" />
    <path d="M7.5 8.5H11V6.9L14.2 9.25 11 11.6V10H7.5A.75.75 0 0 1 7.5 8.5Z" />
  </svg>
);

/* ── 5 · Approval (change request signed off) ─────────────────────────── */

const ApprovalLinear = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="none">
    <g
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7.5 4H6A1.5 1.5 0 0 0 4.5 5.5V15.5A1.5 1.5 0 0 0 6 17H14A1.5 1.5 0 0 0 15.5 15.5V5.5A1.5 1.5 0 0 0 14 4H12.5" />
      <path d="M7.5 4.5V3.6A1.1 1.1 0 0 1 8.6 2.5H11.4A1.1 1.1 0 0 1 12.5 3.6V4.5H7.5Z" />
      <path d="M7.6 10.4 9.3 12.1 12.5 8.6" />
    </g>
  </svg>
);

const ApprovalFilled = ({ size = 20 }: IconProps) => (
  <svg {...svgProps(size)} fill="currentColor">
    <mask id="approval-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
      <rect width="20" height="20" fill="white" />
      <path
        d="M7.6 10.4 9.3 12.1 12.5 8.6"
        stroke="black"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </mask>
    <rect x="4.5" y="4" width="11" height="13" rx="1.6" mask="url(#approval-fill)" />
    <rect x="7" y="2.6" width="6" height="2.5" rx="1.1" />
  </svg>
);

/* ── Page ─────────────────────────────────────────────────────────────── */

type IconSet = {
  id: string;
  name: string;
  desc: string;
  Linear: (p: IconProps) => JSX.Element;
  Filled: (p: IconProps) => JSX.Element;
};

const ICONS: IconSet[] = [
  {
    id: "swap",
    name: "1 — Swap",
    desc: "Two opposing arrows: replacing one thing with another. Reads instantly as \u201Cchange,\u201D though it's close to a generic transfer/sync glyph.",
    Linear: SwapLinear,
    Filled: SwapFilled,
  },
  {
    id: "cycle",
    name: "2 — Cycle",
    desc: "Circular arrows for the change lifecycle \u2014 request, review, implement, review again. Familiar \u201Cprocess\u201D metaphor; risks looking like a plain refresh.",
    Linear: CycleLinear,
    Filled: CycleFilled,
  },
  {
    id: "branch",
    name: "3 — Branch",
    desc: "Nodes and a branch: a change as a controlled deviation from a baseline. Strong ITSM/versioning connotation; a little developer-flavored.",
    Linear: BranchLinear,
    Filled: BranchFilled,
  },
  {
    id: "transition",
    name: "4 — State transition",
    desc: "A \u2192 B: moving a system from a current state to a new one. Clear and calm; the most neutral / enterprise-safe of the set.",
    Linear: TransitionLinear,
    Filled: TransitionFilled,
  },
  {
    id: "approval",
    name: "5 — Approval",
    desc: "A clipboard with a check: the governed, approved change request. Emphasizes control and sign-off over the change itself.",
    Linear: ApprovalLinear,
    Filled: ApprovalFilled,
  },
];

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
  font-family: "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
`;

const Inner = styled.div`
  max-width: 860px;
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
  max-width: 720px;
`;

const Card = styled.section`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px 28px;
  margin-bottom: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
`;

const CardTitle = styled.h2`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin: 0 0 4px;
`;

const CardDesc = styled.p`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin: 0 0 20px;
  max-width: 680px;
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

export default function ChangeIconLab() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Change management icon — design exploration</PageTitle>
          <PageSub>
            Five candidate icons, each in Flora's linear and filled styles, on
            the 20×20 grid using <code>currentColor</code>. Every swatch shows
            the icon at 32px and 20px. The filled style uses transparent
            cut-outs (mask / even-odd), so it holds up on light, tinted, and
            dark surfaces. Standalone lab page — nothing in the prototype is
            changed. Tell me which direction you like and I'll refine it and
            wire it in.
          </PageSub>

          {ICONS.map(({ id, name, desc, Linear, Filled }) => (
            <Card key={id}>
              <CardTitle>{name}</CardTitle>
              <CardDesc>{desc}</CardDesc>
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
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
