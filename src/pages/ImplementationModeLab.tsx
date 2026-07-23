import styled from 'styled-components';
import { PALETTE, ThemeProvider, XXL, MD, SM, Tag, Button } from '@zendesk-ui/react-components';
import SparkleIcon from '@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react';
// Implementation mode glyphs — all Flora icons (@zendesk-ui/assets 20px):
// Manual = person, Automated = gear, Hybrid = half-filled circle (a mix).
import HandIcon from '@zendesk-ui/assets/icons/20px/person-fill.svg?react';
import GearIcon from '@zendesk-ui/assets/icons/20px/gear-fill.svg?react';
import HybridIcon from '@zendesk-ui/assets/icons/20px/circle-half-fill.svg?react';

// Standalone design-exploration lab for placing "Implementation mode" (Manual)
// near the playbook-detail header — beside/below the title, description, and
// "Last updated · Modified by" meta line. Four Flora directions.
// Route: /lab/implementation-mode. The live page is untouched.

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
`;

const Inner = styled.div`
  max-width: 900px;
  margin: 0 auto;
`;

const PageHeading = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px;
`;

const PageSub = styled.p`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[700]};
  margin: 0 0 28px;
  max-width: 720px;
`;

const VariantHeader = styled.div`
  margin: 28px 0 12px;
`;

const VariantName = styled.h2`
  font-size: 15px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0 0 2px;
`;

const VariantNote = styled.p`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin: 0;
  max-width: 720px;
`;

/* ── Header scaffolding mirrored from the live playbook page ─────────────── */

const HeaderCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 28px 32px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const Title = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const Description = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 8px 0;
  line-height: 20px;
  max-width: 720px;
`;

const MetaText = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

// Icon + label content for a Flora Tag (Tag.Avatar isn't exposed, so we lay the
// icon out inline with a small gap).
const TagContent = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;

  svg {
    width: 13px;
    height: 13px;
  }
`;

const EditButton = styled(Button)`
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
`;

const NAME = 'Database Schema Update';
const DESC =
  'Select this playbook to request standard user access provisioning. It includes predefined access details, blast radius tracking, and required lead times.';
const META = 'Last updated at May 20, 2026 · Modified by Vyankatesh P';

function HeaderTitle() {
  return (
    <TitleRow>
      <Title>{NAME}</Title>
      <Tag size="medium">
        <span>Draft</span>
      </Tag>
      <EditButton>
        <SparkleIcon style={{ width: 16, height: 16 }} />
        Edit with AI
      </EditButton>
    </TitleRow>
  );
}

/* ── A · Inline chip in the meta line ───────────────────────────────────── */

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
`;

function VariantA() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaRow>
        <Tag size="small" hue="grey">
          <TagContent>
            <HandIcon />
            Manual
          </TagContent>
        </Tag>
        <MetaText>{META}</MetaText>
      </MetaRow>
    </HeaderCard>
  );
}

/* ── B · Labeled pair below the meta line ───────────────────────────────── */

const ModeBlock = styled.div`
  margin-top: 16px;
`;

const ModeLabel = styled(SM)`
  display: block;
  color: ${PALETTE.grey[700]};
  font-weight: 700;
  font-size: 13px;
  margin: 0 0 4px;
`;

function VariantB() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaText>{META}</MetaText>
      <ModeBlock>
        <ModeLabel>Implementation mode</ModeLabel>
        <Tag size="medium" hue="grey">
          <TagContent>
            <HandIcon />
            Manual
          </TagContent>
        </Tag>
      </ModeBlock>
    </HeaderCard>
  );
}

/* ── C · Right-aligned pill beside title (top-right of header) ──────────── */

const HeaderTopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
`;

const TitleCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ModeCallout = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 6px 12px;
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.grey[600]};
  }
`;

const ModeCalloutLabel = styled(SM)`
  color: ${PALETTE.grey[600]};
  font-size: 12px;
`;

const ModeCalloutValue = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-size: 13px;
  font-weight: 700;
`;

function VariantC() {
  return (
    <HeaderCard>
      <HeaderTopRow>
        <TitleCluster>
          <Title>{NAME}</Title>
          <Tag size="medium">
            <span>Draft</span>
          </Tag>
        </TitleCluster>
        <ModeCallout>
          <HandIcon />
          <div>
            <ModeCalloutLabel>Implementation mode</ModeCalloutLabel>
            <br />
            <ModeCalloutValue>Manual</ModeCalloutValue>
          </div>
        </ModeCallout>
      </HeaderTopRow>
      <Description>{DESC}</Description>
      <MetaText>{META}</MetaText>
    </HeaderCard>
  );
}

/* ── D · Inline "· Manual" appended to the meta line with an icon chip ──── */

const InlineMode = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${PALETTE.grey[700]};
  font-weight: 600;

  svg {
    width: 14px;
    height: 14px;
    color: ${PALETTE.grey[600]};
  }
`;

function VariantD() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaText>
        {META} ·{' '}
        <InlineMode>
          <HandIcon />
          Manual implementation
        </InlineMode>
      </MetaText>
    </HeaderCard>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   BETTER OPTIONS — grounded in this admin page's own label/value convention
   (the InfoStrip below the header already uses label-over-value columns).
   ═══════════════════════════════════════════════════════════════════════ */

/* ── E · Compact inline label · value (no card, minimal footprint) ──────── */

const InlineAttr = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
`;

const InlineAttrLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-weight: 700;
  font-size: 13px;
  margin: 0;
`;

const InlineAttrValue = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: ${PALETTE.grey[900]};
  font-size: 14px;

  svg {
    width: 14px;
    height: 14px;
    color: ${PALETTE.grey[600]};
  }
`;

function VariantE() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaText>{META}</MetaText>
      <InlineAttr>
        <InlineAttrLabel>Implementation mode:</InlineAttrLabel>
        <InlineAttrValue>
          <HandIcon />
          Manual
        </InlineAttrValue>
      </InlineAttr>
    </HeaderCard>
  );
}

/* ── E2 · Compact inline, but the value sits in an outlined pill ────────── */

const InlineAttrPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 4px 10px;
  color: ${PALETTE.grey[900]};
  font-size: 13px;
  font-weight: 600;
  background: ${PALETTE.white};

  svg {
    width: 14px;
    height: 14px;
    color: ${PALETTE.grey[600]};
  }
`;

function VariantE2() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaText>{META}</MetaText>
      <InlineAttr>
        <InlineAttrLabel>Implementation mode:</InlineAttrLabel>
        <InlineAttrPill>
          <HandIcon />
          Manual
        </InlineAttrPill>
      </InlineAttr>
    </HeaderCard>
  );
}

/* ── F · Icon-led card row — icon tile + label/value + helper text ──────── */

const ModeCard = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 14px 16px;
  margin-top: 16px;
  max-width: 440px;
`;

const ModeIconTile = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[700]};

  svg {
    width: 18px;
    height: 18px;
  }
`;

const ModeCardLabel = styled(SM)`
  display: block;
  color: ${PALETTE.grey[600]};
  font-size: 12px;
  margin: 0 0 1px;
`;

const ModeCardValue = styled(MD)`
  display: block;
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  font-weight: 700;
  margin: 0;
`;

function VariantF() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaText>{META}</MetaText>
      <ModeCard>
        <ModeIconTile>
          <HandIcon />
        </ModeIconTile>
        <div>
          <ModeCardLabel>Implementation mode</ModeCardLabel>
          <ModeCardValue>Manual</ModeCardValue>
        </div>
      </ModeCard>
    </HeaderCard>
  );
}

/* ── G · Label + tag + inline helper (explains what "Manual" means) ─────── */

const ModeBlockG = styled.div`
  margin-top: 16px;
`;

const ModeRowG = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const ModeHelper = styled(SM)`
  color: ${PALETTE.grey[600]};
  font-size: 13px;
  margin: 6px 0 0;
  line-height: 18px;
`;

function VariantG() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaText>{META}</MetaText>
      <ModeBlockG>
        <ModeRowG>
          <ModeLabel style={{ margin: 0 }}>Implementation mode</ModeLabel>
          <Tag size="medium" hue="grey">
            <TagContent>
              <HandIcon />
              Manual
            </TagContent>
          </Tag>
        </ModeRowG>
        <ModeHelper>
          Tasks in this playbook are carried out by a person — not run
          automatically.
        </ModeHelper>
      </ModeBlockG>
    </HeaderCard>
  );
}

/* ── H · Segmented display — Manual vs Automated (current state shown) ──── */

const SegLabel = styled(SM)`
  display: block;
  color: ${PALETTE.grey[700]};
  font-weight: 700;
  font-size: 13px;
  margin: 16px 0 6px;
`;

const SegGroup = styled.div`
  display: inline-flex;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  overflow: hidden;
`;

const Seg = styled.span<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  font-size: 13px;
  font-weight: 600;
  color: ${(p) => (p.$active ? PALETTE.grey[900] : PALETTE.grey[500])};
  background: ${(p) => (p.$active ? PALETTE.grey[100] : PALETTE.white)};

  & + & {
    border-left: 1px solid ${PALETTE.grey[300]};
  }

  svg {
    width: 14px;
    height: 14px;
  }
`;

function VariantH() {
  return (
    <HeaderCard>
      <HeaderTitle />
      <Description>{DESC}</Description>
      <MetaText>{META}</MetaText>
      <SegLabel>Implementation mode</SegLabel>
      <SegGroup>
        <Seg $active>
          <HandIcon />
          Manual
        </Seg>
        <Seg>
          <GearIcon />
          Automated
        </Seg>
        <Seg>
          <HybridIcon />
          Hybrid
        </Seg>
      </SegGroup>
    </HeaderCard>
  );
}

const VARIANTS = [
  {
    id: 'a',
    name: 'A — Chip on the meta line',
    note: 'A grey "Manual" Flora Tag sits at the start of the "Last updated · Modified by" line. Compact and scannable; groups mode with the other metadata.',
    node: <VariantA />,
  },
  {
    id: 'b',
    name: 'B — Labeled pair below meta (recommended)',
    note: 'A bold "Implementation mode" label with a "Manual" tag beneath the meta line. Clearest hierarchy — reads as an explicit, important property.',
    node: <VariantB />,
  },
  {
    id: 'c',
    name: 'C — Callout beside the title (top-right)',
    note: 'A bordered label/value callout pinned to the top-right of the header. High visibility without crowding the description.',
    node: <VariantC />,
  },
  {
    id: 'd',
    name: 'D — Inline in the meta text',
    note: 'Appended to the meta line as "· Manual implementation" with a small icon. Lightest touch; blends with existing metadata.',
    node: <VariantD />,
  },
  {
    id: 'e',
    name: 'E — Compact inline label · value (recommended)',
    note: 'A tight "Implementation mode: Manual" line under the meta — no card, minimal footprint. Reads like the other metadata but stays an explicit labeled property.',
    node: <VariantE />,
  },
  {
    id: 'e2',
    name: 'E2 — Compact inline, outlined value pill (new)',
    note: 'Same tight label · value as E, but the "Manual" value sits in a bordered/outlined pill. Adds a subtle boundary without the weight of a full card.',
    node: <VariantE2 />,
  },
  {
    id: 'f',
    name: 'F — Icon-led card row',
    note: 'A rounded icon tile with label + value in a small card. More visual weight and a clear "property" feel; good if implementation mode is a first-class decision.',
    node: <VariantF />,
  },
  {
    id: 'g',
    name: 'G — Label + tag + helper text',
    note: 'Option B plus a one-line explanation of what "Manual" means. Best when the term needs to be self-explanatory for new admins.',
    node: <VariantG />,
  },
  {
    id: 'h',
    name: 'H — Segmented Manual / Automated',
    note: 'Shows both possible modes with the active one highlighted. Communicates that Automated exists as an alternative — useful if that mode is coming.',
    node: <VariantH />,
  },
];

export default function ImplementationModeLab() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageHeading>Implementation mode — placement options</PageHeading>
          <PageSub>
            Four Flora directions for surfacing <strong>Implementation mode: Manual</strong>{' '}
            near the playbook header (title · description · “Last updated /
            Modified by”). Standalone lab — the live page is untouched.
          </PageSub>

          {VARIANTS.map((v) => (
            <div key={v.id}>
              <VariantHeader>
                <VariantName>{v.name}</VariantName>
                <VariantNote>{v.note}</VariantNote>
              </VariantHeader>
              {v.node}
            </div>
          ))}
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
