import styled from 'styled-components';
import { XXL, LG, MD, SM, PALETTE } from '@zendesk-ui/react-components';


// ─────────────────────────────────────────────────────────────────────────────
// LOCKED: Status pills — exactly as used in platform today
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  Active:   { bg: PALETTE.green[600],  color: PALETTE.white      }, // green — live, confirmed
  Draft:    { bg: PALETTE.grey[200],   color: PALETTE.grey[800]  }, // light grey — work in progress
  Inactive: { bg: PALETTE.yellow[200], color: PALETTE.yellow[800]}, // amber — paused / needs attention
  Archived: { bg: PALETTE.grey[600],   color: PALETTE.white      }, // dark grey — concluded, read-only
};

const StatusPill = styled.span<{ $status: string }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 6px;
  background: ${p => STATUS_STYLES[p.$status]?.bg ?? PALETTE.grey[300]};
  color: ${p => STATUS_STYLES[p.$status]?.color ?? PALETTE.grey[800]};
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
`;

// ─────────────────────────────────────────────────────────────────────────────
// OPTION A — Risk: outlined pill (Flora red/yellow/green borders)
// Shape encodes meaning: outlined = classification attribute, filled = workflow state
// ─────────────────────────────────────────────────────────────────────────────

const RISK_A: Record<string, { border: string; color: string }> = {
  High:   { border: PALETTE.red[700],    color: PALETTE.red[700]    },
  Medium: { border: PALETTE.yellow[700], color: PALETTE.yellow[700] },
  Low:    { border: PALETTE.green[700],  color: PALETTE.green[700]  },
};

const RiskPillA = styled.span<{ $risk: string }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: 6px;
  background: transparent;
  border: 1.5px solid ${p => RISK_A[p.$risk]?.border ?? PALETTE.grey[400]};
  color: ${p => RISK_A[p.$risk]?.color ?? PALETTE.grey[700]};
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
`;

// ─────────────────────────────────────────────────────────────────────────────
// OPTION B — Risk: tinted background pill (light fill + darker text, Flora tokens)
// Same shape as Status but clearly different hue family — warm tones vs green
// ─────────────────────────────────────────────────────────────────────────────

const RISK_B: Record<string, { bg: string; color: string }> = {
  High:   { bg: PALETTE.red[200],    color: PALETTE.red[800]    },
  Medium: { bg: PALETTE.orange[200], color: PALETTE.orange[800] },
  Low:    { bg: PALETTE.blue[200],   color: PALETTE.blue[800]   },
};

const RiskPillB = styled.span<{ $risk: string }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 6px;
  background: ${p => RISK_B[p.$risk]?.bg ?? PALETTE.grey[200]};
  color: ${p => RISK_B[p.$risk]?.color ?? PALETTE.grey[700]};
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
`;

// ─────────────────────────────────────────────────────────────────────────────
// OPTION C — Risk: coloured dot + text label (no pill shape at all)
// Maximum differentiation — completely different visual form from Status pill
// ─────────────────────────────────────────────────────────────────────────────

const RISK_C: Record<string, { dot: string; color: string }> = {
  High:   { dot: PALETTE.red[700],    color: PALETTE.red[800]    },
  Medium: { dot: PALETTE.yellow[600], color: PALETTE.yellow[800] },
  Low:    { dot: PALETTE.green[600],  color: PALETTE.green[800]  },
};

const RiskDot = styled.span<{ $risk: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: ${p => RISK_C[p.$risk]?.color ?? PALETTE.grey[700]};

  &::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${p => RISK_C[p.$risk]?.dot ?? PALETTE.grey[400]};
    flex-shrink: 0;
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Sample data
// ─────────────────────────────────────────────────────────────────────────────

const sampleRows = [
  { title: 'DB migration v2.3',  risk: 'High',   status: 'Draft'    },
  { title: 'SSL cert renewal',   risk: 'Low',    status: 'Active'   },
  { title: 'API rate limit',     risk: 'Medium', status: 'Active'   },
  { title: 'Cache flush',        risk: 'Low',    status: 'Inactive' },
  { title: 'Firewall rule',      risk: 'High',   status: 'Active'   },
  { title: 'DNS update',         risk: 'Medium', status: 'Draft'    },
  { title: 'Load balancer swap', risk: 'Low',    status: 'Archived' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Layout
// ─────────────────────────────────────────────────────────────────────────────

const Page = styled.div`
  padding: 40px 48px;
  background: ${PALETTE.grey[100]};
  min-height: 100vh;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0 0 6px 0;
  color: ${PALETTE.grey[900]};
`;

const PageSubtitle = styled(MD)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 8px 0;
  max-width: 760px;
  line-height: 1.6;
`;

const LockedBanner = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: ${PALETTE.green[100]};
  border: 1px solid ${PALETTE.green[400]};
  border-radius: 8px;
  padding: 10px 16px;
  margin-bottom: 36px;
`;


const StatusExamples = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const OptionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 40px;
`;

const OptionCard = styled.div<{ $recommended?: boolean }>`
  background: ${PALETTE.white};
  border: 2px solid ${p => p.$recommended ? PALETTE.blue[600] : PALETTE.grey[200]};
  border-radius: 12px;
  overflow: hidden;
`;

const CardHeader = styled.div<{ $recommended?: boolean }>`
  padding: 14px 20px 12px;
  background: ${p => p.$recommended ? PALETTE.blue[600] : PALETTE.grey[50]};
  border-bottom: 1px solid ${p => p.$recommended ? PALETTE.blue[700] : PALETTE.grey[200]};
`;

const OptionBadge = styled(SM)<{ $rec?: boolean }>`
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: ${p => p.$rec ? PALETTE.blue[200] : PALETTE.grey[500]};
  margin: 0 0 2px 0;
  font-size: 10px;
`;

const OptionTitle = styled(LG)<{ $rec?: boolean }>`
  font-weight: 600;
  color: ${p => p.$rec ? PALETTE.white : PALETTE.grey[900]};
  margin: 0;
  font-size: 15px;
`;

const CardBody = styled.div`
  padding: 20px;
`;

const TableWrap = styled.div`
  margin-bottom: 16px;
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
  overflow: hidden;
`;

const Th = styled.th`
  padding: 9px 14px;
  text-align: left;
  background: ${PALETTE.grey[50]};
  font-size: 11px;
  font-weight: 700;
  color: ${PALETTE.grey[600]};
  border-bottom: 1px solid ${PALETTE.grey[200]};
  letter-spacing: 0.3px;
  text-transform: uppercase;
`;

const Td = styled.td`
  padding: 9px 14px;
  border-bottom: 1px solid ${PALETTE.grey[100]};
  font-size: 13px;
  color: ${PALETTE.grey[800]};
  &:last-child { border-bottom: none; }
`;

const Tr = styled.tr`
  &:last-child td { border-bottom: none; }
  &:hover td { background: ${PALETTE.grey[100]}; }
`;

const Rationale = styled.div`
  background: ${PALETTE.grey[50]};
  border-radius: 8px;
  padding: 14px 16px;
`;

const RationaleTitle = styled(SM)`
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0 0 5px 0;
`;

const RationaleText = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  line-height: 1.55;
`;

const ProCon = styled.div`
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const Pro = styled(SM)`
  color: ${PALETTE.green[700]};
  margin: 0;
  &::before { content: '✓  '; }
`;

const Con = styled(SM)`
  color: ${PALETTE.red[700]};
  margin: 0;
  &::before { content: '✗  '; }
`;

const SummaryBox = styled.div`
  background: ${PALETTE.white};
  border-radius: 12px;
  padding: 24px 28px;
  border: 2px solid ${PALETTE.blue[300]};
`;

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function StatusRiskExplore() {
  return (
    <Page>
      <PageTitle>Risk Level — Visual Treatment Options</PageTitle>
      <PageSubtitle>
        Status pills are locked (established platform convention). The challenge: design Risk Level
        so it's instantly distinguishable from Status without changing Status at all.
      </PageSubtitle>

      {/* Locked Status reminder */}
      <LockedBanner>
        <SM style={{ color: PALETTE.green[800], fontWeight: 700, margin: 0 }}>🔒 Status — locked as-is:</SM>
        <StatusExamples>
          <StatusPill $status="Active">Active</StatusPill>
          <StatusPill $status="Draft">Draft</StatusPill>
          <StatusPill $status="Inactive">Inactive</StatusPill>
          <StatusPill $status="Archived">Archived</StatusPill>
        </StatusExamples>
      </LockedBanner>

      <OptionsGrid>

        {/* ── Option A: Recommended ── */}
        <OptionCard $recommended>
          <CardHeader $recommended>
            <OptionBadge $rec>Option A · Recommended</OptionBadge>
            <OptionTitle $rec>Risk: outlined pill</OptionTitle>
          </CardHeader>
          <CardBody>
            <TableWrap>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <Th>Change</Th>
                    <Th>Risk level</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {sampleRows.map(r => (
                    <Tr key={r.title + r.risk}>
                      <Td>{r.title}</Td>
                      <Td><RiskPillA $risk={r.risk}>{r.risk}</RiskPillA></Td>
                      <Td><StatusPill $status={r.status}>{r.status}</StatusPill></Td>
                    </Tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Rationale>
              <RationaleTitle>Why this works</RationaleTitle>
              <RationaleText>
                Outlined = permanent classification attribute. Filled = transient workflow state. Same colours (red/green) but the fill vs outline immediately signals which dimension you're reading. Universal UX rule used by GitHub, Jira, Linear.
              </RationaleText>
              <ProCon>
                <Pro>Immediately tells you filled ≠ outlined at a glance</Pro>
                <Pro>Red/yellow/green semantics intact for risk severity</Pro>
                <Pro>No new colour palette needed — reuses existing Flora tokens</Pro>
                <Pro>Status stays 100% unchanged</Pro>
                <Con>Low risk outlined green is close to Active filled green — needs care</Con>
              </ProCon>
            </Rationale>
          </CardBody>
        </OptionCard>

        {/* ── Option B ── */}
        <OptionCard>
          <CardHeader>
            <OptionBadge>Option B</OptionBadge>
            <OptionTitle>Risk: tinted background pill</OptionTitle>
          </CardHeader>
          <CardBody>
            <TableWrap>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <Th>Change</Th>
                    <Th>Risk level</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {sampleRows.map(r => (
                    <Tr key={r.title + r.risk}>
                      <Td>{r.title}</Td>
                      <Td><RiskPillB $risk={r.risk}>{r.risk}</RiskPillB></Td>
                      <Td><StatusPill $status={r.status}>{r.status}</StatusPill></Td>
                    </Tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Rationale>
              <RationaleTitle>Why this works</RationaleTitle>
              <RationaleText>
                Light tint fill (pastel) vs strong solid fill (Status) = clearly different visual weight. High = red tint, Medium = orange tint, Low = blue tint — avoids any green overlap with Active status entirely.
              </RationaleText>
              <ProCon>
                <Pro>Zero colour overlap with Status (no green for Low risk)</Pro>
                <Pro>Same pill shape as Status — consistent visual vocabulary</Pro>
                <Pro>Light vs bold fill weight is instantly distinguishable</Pro>
                <Con>Low = blue may feel unintuitive (blue doesn't signal "low risk")</Con>
                <Con>Still same shape — relies on colour weight alone to differentiate</Con>
              </ProCon>
            </Rationale>
          </CardBody>
        </OptionCard>

        {/* ── Option C ── */}
        <OptionCard>
          <CardHeader>
            <OptionBadge>Option C</OptionBadge>
            <OptionTitle>Risk: coloured dot + text</OptionTitle>
          </CardHeader>
          <CardBody>
            <TableWrap>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <Th>Change</Th>
                    <Th>Risk level</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {sampleRows.map(r => (
                    <Tr key={r.title + r.risk}>
                      <Td>{r.title}</Td>
                      <Td><RiskDot $risk={r.risk}>{r.risk}</RiskDot></Td>
                      <Td><StatusPill $status={r.status}>{r.status}</StatusPill></Td>
                    </Tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <Rationale>
              <RationaleTitle>Why this works</RationaleTitle>
              <RationaleText>
                Completely different visual form — no pill shape for Risk at all. The dot conveys severity colour while the text label carries the word. Status pill stays prominent; Risk is deliberately quieter.
              </RationaleText>
              <ProCon>
                <Pro>Maximum visual separation — different shape AND weight</Pro>
                <Pro>Risk feels secondary/contextual, Status feels actionable — correct hierarchy</Pro>
                <Pro>Used by Notion, Asana, Linear for priority levels</Pro>
                <Con>Biggest departure from current admin-side image 2</Con>
                <Con>Dot is small — may be missed in dense tables</Con>
              </ProCon>
            </Rationale>
          </CardBody>
        </OptionCard>

      </OptionsGrid>

      {/* Summary */}
      <SummaryBox>
        <LG style={{ fontWeight: 700, marginBottom: 8, color: PALETTE.grey[900] }}>Recommendation</LG>
        <MD style={{ color: PALETTE.grey[700], lineHeight: 1.6, margin: 0 }}>
          <strong>Option A (outlined pill)</strong> is the cleanest solution — it reuses Flora's semantic colours (red = high, yellow = medium, green = low) which users already understand, but the outline vs fill shape encoding instantly separates Risk from Status without changing Status at all. If you want zero colour crossover (avoiding outlined green for Low vs filled green Active), <strong>Option B</strong> is the safest fallback. <strong>Option C</strong> is best if you want Risk to visually recede and let Status dominate the row.
        </MD>
      </SummaryBox>
    </Page>
  );
}
