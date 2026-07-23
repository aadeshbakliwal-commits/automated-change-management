import { useState } from 'react';
import styled from 'styled-components';
import { PALETTE, ThemeProvider, MD, SM, LG, Button } from '@zendesk-ui/react-components';
import ApproverTag from '../components/ApproverTag';
import PencilIcon from '@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react';
import CheckCircleIcon from '@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react';
import UnlockIcon from '@zendeskgarden/svg-icons/src/16/lock-unlocked-stroke.svg?react';
import SparkleIcon from '@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react';

// Standalone design-exploration lab for the "Approver editing" row inside the
// Approvals card on the change-playbook detail page. Goal: show that agent
// editing is ALLOWED without the current green "Editable" pill — using a
// highlight/emphasis treatment instead. Route: /lab/approver-editing.
// Nothing in the live prototype is changed.

/* ── Page scaffold ─────────────────────────────────────────────────────── */

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
`;

const Inner = styled.div`
  max-width: 960px;
  margin: 0 auto;
`;

const PageTitle = styled.h1`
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
  margin: 32px 0 12px;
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

/* ── Shared approvals-card scaffolding (mirrors the live component) ─────── */

const Card = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
`;

const ApprovalGrid = styled.div`
  display: grid;
  grid-template-columns: 140px 1fr;
  row-gap: 20px;
  column-gap: 24px;
  align-items: start;
`;

const RowLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  margin: 0;
  padding-top: 2px;
`;

const RowValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  margin: 0;
  line-height: 20px;
`;

const Description = styled(MD)`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
  margin: 0;
`;

const ApproverTagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const WideApproverTag = styled(ApproverTag)`
  padding: 6px 16px 6px 6px;
  min-width: 160px;
  border-radius: 20px;
`;

const APPROVERS = [
  'Line manager 1',
  'System owner 1',
  'Line manager 2',
  'System owner 2',
  'Security reviewer',
  'IT operations',
];

const SUBJECT = 'Approval requested: User Access Provisioning';
const DESCRIPTION =
  'Please review and approve this access request. Your sign-off is required before provisioning can proceed.';
const ACCESS_COPY =
  'When turned off, only admins can edit approvals for this playbook. Agents can request changes through Copilot.';

/* ═══════════════════════════════════════════════════════════════════════
   VARIANT A · Status line — green check + "Editing allowed" heading
   ═══════════════════════════════════════════════════════════════════════ */

const StatusLine = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.green[700]};
  }
`;

const StatusText = styled(MD)`
  color: ${PALETTE.green[700]};
  font-size: 14px;
  font-weight: 700;
  margin: 0;
`;

function VariantA() {
  return (
    <div>
      <StatusLine>
        <CheckCircleIcon />
        <StatusText>Editing allowed</StatusText>
      </StatusLine>
      <Description>{ACCESS_COPY}</Description>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   VARIANT B · Highlighted keyword — "Allowed" as a text highlight (marker)
   ═══════════════════════════════════════════════════════════════════════ */

const HighlightMark = styled.mark`
  background: ${PALETTE.green[200]};
  color: ${PALETTE.green[800]};
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
`;

const StackedValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 22px;
  margin: 0;
`;

function VariantB() {
  return (
    <div>
      <StackedValue style={{ marginBottom: 6 }}>
        Editing during change request creation is <HighlightMark>Allowed</HighlightMark>
      </StackedValue>
      <Description>{ACCESS_COPY}</Description>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   VARIANT C · Tinted callout — soft green box with left accent + pencil icon
   ═══════════════════════════════════════════════════════════════════════ */

const Callout = styled.div`
  display: flex;
  gap: 12px;
  background: ${PALETTE.green[100]};
  border: 1px solid ${PALETTE.green[300]};
  border-left: 3px solid ${PALETTE.green[600]};
  border-radius: 8px;
  padding: 12px 14px;
`;

const CalloutIcon = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  color: ${PALETTE.green[700]};
  margin-top: 1px;

  svg {
    width: 16px;
    height: 16px;
  }
`;

const CalloutTitle = styled(MD)`
  color: ${PALETTE.green[800]};
  font-size: 14px;
  font-weight: 700;
  margin: 0 0 2px;
`;

const CalloutBody = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-size: 13px;
  line-height: 18px;
  margin: 0;
`;

function VariantC() {
  return (
    <Callout>
      <CalloutIcon>
        <PencilIcon />
      </CalloutIcon>
      <div>
        <CalloutTitle>Agents can edit approvals</CalloutTitle>
        <CalloutBody>{ACCESS_COPY}</CalloutBody>
      </div>
    </Callout>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   VARIANT D · Dot + label — subtle status dot (matches Change type style)
   ═══════════════════════════════════════════════════════════════════════ */

const DotRow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
`;

const StatusDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${PALETTE.green[600]};
  flex-shrink: 0;
`;

const DotLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  font-weight: 600;
  margin: 0;
`;

function VariantD() {
  return (
    <div>
      <DotRow>
        <StatusDot />
        <DotLabel>Editing allowed for agents</DotLabel>
      </DotRow>
      <Description>{ACCESS_COPY}</Description>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   VARIANT E · Unlock chip — outlined pill with unlock icon (no solid fill)
   ═══════════════════════════════════════════════════════════════════════ */

const UnlockChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 10px 0 8px;
  border: 1px solid ${PALETTE.green[400]};
  border-radius: 6px;
  background: ${PALETTE.green[100]};
  color: ${PALETTE.green[800]};
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 6px;

  svg {
    width: 14px;
    height: 14px;
    color: ${PALETTE.green[700]};
  }
`;

function VariantE() {
  return (
    <div>
      <UnlockChip>
        <UnlockIcon />
        Editing unlocked
      </UnlockChip>
      <Description>{ACCESS_COPY}</Description>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   VARIANT F · Edit with AI — heading + Flora "Edit with AI" button that opens
   the admin Copilot, with the access description kept below it.
   ═══════════════════════════════════════════════════════════════════════ */

const AccessHeadingRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  flex-wrap: wrap;
`;

const AccessHeading = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  font-weight: 700;
  margin: 0;
`;

// Flora Button (secondary) with the sparkle icon, matching the "Edit" action
// used elsewhere in the playbook detail page.
const EditWithAiButton = styled(Button)`
  display: inline-flex;
  align-items: center;
  gap: 6px;

  svg {
    width: 16px;
    height: 16px;
  }
`;

const CopilotHint = styled(SM)`
  color: ${PALETTE.blue[700]};
  font-size: 13px;
  margin: 0 0 4px;
`;

function VariantF({ onEditWithAi }: { onEditWithAi: () => void }) {
  const [opened, setOpened] = useState(false);
  return (
    <div>
      <AccessHeadingRow>
        <AccessHeading>Agents can edit approvers</AccessHeading>
        <EditWithAiButton
          size="small"
          onClick={() => {
            setOpened(true);
            onEditWithAi();
          }}
        >
          <SparkleIcon />
          Edit with AI
        </EditWithAiButton>
      </AccessHeadingRow>
      {opened && <CopilotHint>Opening Copilot to edit approvers…</CopilotHint>}
      <Description>{ACCESS_COPY}</Description>
    </div>
  );
}

/* ── Reusable card frame — full approvals card with a slotted access row ── */

function ApprovalsCard({ accessNode }: { accessNode: React.ReactNode }) {
  return (
    <Card>
      <ApprovalGrid>
        <RowLabel>Approvers</RowLabel>
        <ApproverTagsRow>
          {APPROVERS.map((name) => (
            <WideApproverTag key={name} name={name} />
          ))}
        </ApproverTagsRow>

        <RowLabel>Subject</RowLabel>
        <RowValue>{SUBJECT}</RowValue>

        <RowLabel>Description</RowLabel>
        <RowValue>{DESCRIPTION}</RowValue>

        <RowLabel>Approver editing</RowLabel>
        {accessNode}
      </ApprovalGrid>
    </Card>
  );
}

const VARIANTS: { id: string; name: string; note: string; node: React.ReactNode }[] = [
  {
    id: 'a',
    name: 'A — Status line (check + green label)',
    note: 'A green check-circle with an "Editing allowed" label. Quiet, scannable, reads as a confirmed state without a badge.',
    node: <VariantA />,
  },
  {
    id: 'b',
    name: 'B — Highlighted keyword (text marker)',
    note: 'The state lives inline in a sentence, with "Allowed" highlighted like a marker. Feels editorial and lightweight.',
    node: <VariantB />,
  },
  {
    id: 'c',
    name: 'C — Tinted callout (recommended)',
    note: 'A soft green callout with a left accent and pencil icon. Strongest "highlight," clearly groups the state + explanation.',
    node: <VariantC />,
  },
  {
    id: 'd',
    name: 'D — Status dot (matches Change type)',
    note: 'A small colored dot + label, echoing the "Change type · Normal" pattern already used in the info strip. Very subtle.',
    node: <VariantD />,
  },
  {
    id: 'e',
    name: 'E — Unlock chip (outlined)',
    note: 'An outlined chip with an unlock icon — a lighter alternative to the solid pill, leaning on the metaphor rather than color alone.',
    node: <VariantE />,
  },
  {
    id: 'f',
    name: 'F — Edit with AI (opens Copilot)',
    note: 'Heading "Agents can edit approvers" with a Flora "Edit with AI" button. On the real page this calls copilotMessageHandler.openCopilot(); here it shows a demo hint. Description stays below.',
    // onEditWithAi is wired in the render (needs the copilot handler).
    node: null,
  },
];

export default function ApproverEditingLab() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Approver editing — design exploration</PageTitle>
          <PageSub>
            Five directions for the “Approver editing” row that show editing is
            allowed <strong>without the solid “Editable” pill</strong>. Each keeps
            the label → value → description structure and uses Flora palette
            greens + Garden icons. Standalone lab — the live playbook page is
            untouched.
          </PageSub>

          {VARIANTS.map((v) => (
            <div key={v.id}>
              <VariantHeader>
                <VariantName>{v.name}</VariantName>
                <VariantNote>{v.note}</VariantNote>
              </VariantHeader>
              <ApprovalsCard
                accessNode={
                  v.id === 'f' ? (
                    <VariantF
                      onEditWithAi={() =>
                        // On the live page this calls copilotMessageHandler.openCopilot()
                        // + sendMessage(...). The lab route has no handler, so demo only.
                        console.log('Edit with AI → open Copilot (demo)')
                      }
                    />
                  ) : (
                    v.node
                  )
                }
              />
            </div>
          ))}

          <VariantHeader>
            <VariantName style={{ color: PALETTE.grey[600] }}>
              <LG tag="span" style={{ fontSize: 15 }}>For reference — current (solid pill)</LG>
            </VariantName>
          </VariantHeader>
          <ApprovalsCard
            accessNode={
              <div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    height: 24,
                    padding: '0 8px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    background: PALETTE.green[700],
                    color: PALETTE.white,
                    marginBottom: 6,
                  }}
                >
                  Editable
                </span>
                <Description>{ACCESS_COPY}</Description>
              </div>
            }
          />
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
