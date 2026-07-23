import { useState } from 'react';
import styled from 'styled-components';
import {
  ThemeProvider,
  Modal,
  Button,
  SplitButton,
  ChevronButton,
  Menu,
  Item,
  Tag,
  XXL,
  MD,
  SM,
  PALETTE,
} from '@zendesk-ui/react-components';
import BotSparkleIcon from '@zendesk-ui/assets/icons/20px/bot-sparkle-fill.svg?react';
import NotePencilIcon from '@zendesk-ui/assets/icons/20px/note-pencil-fill.svg?react';
import CloseIcon from '@zendesk-ui/assets/icons/20px/x-fill.svg?react';

// Standalone preview of the REDESIGNED "Create playbook" method chooser modal.
// This lab exists so the new layout can be reviewed full-screen in its own tab
// (route: /lab/playbook-chooser) before it replaces the live modal in
// ChangeManagementTemplates.tsx. Flora components + Flora icons only.
//
// Layout: each option card is three full-width horizontal bands — a header row
// (icon + title + pill + time clustered left, CTA anchored right), a full-width
// description, and a full-width horizontal stepper strip (numbered circles joined
// edge-to-edge by connector lines, labels centered beneath). This removes the
// middle/lower-right dead space of the earlier vertical-list layout.

// ── "Create playbook" method chooser modal ────────────────────────────────────
const ChooserDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 20px 0;
`;

const ChooserCard = styled.div<{ $variant?: 'ai' | 'manual' }>`
  border: 1px solid
    ${(p) => (p.$variant === 'ai' ? PALETTE.blue[300] : PALETTE.grey[300])};
  border-radius: 12px;
  padding: 24px;
  background: ${PALETTE.white};
  transition: border-color 0.1s ease-in-out, box-shadow 0.1s ease-in-out;

  &:hover {
    border-color: ${(p) =>
      p.$variant === 'ai' ? PALETTE.blue[400] : PALETTE.grey[400]};
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  }
`;

/* Header row: metadata cluster on the left, CTA anchored right. flex-wrap is a
   safety net — on unusually narrow renders the whole ChooserCardAction drops to
   its own line and stays right-aligned via margin-left:auto. */
const ChooserCardHeader = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
`;

/* Groups icon + title + pill + time so they wrap/compress as a single unit and the
   CTA never breaks apart from the metadata. min-width:0 lets it compress cleanly. */
const ChooserCardMeta = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  flex: 1 1 auto;
  min-width: 0;
`;

const ChooserCardIcon = styled.div<{ $variant?: 'ai' | 'manual' }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: ${(p) => (p.$variant === 'ai' ? PALETTE.blue[100] : PALETTE.grey[100])};
  color: ${(p) => (p.$variant === 'ai' ? PALETTE.blue[700] : PALETTE.grey[700])};
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const ChooserCardTitle = styled(MD).attrs({ tag: 'h3' })`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
  min-width: 0;
`;

/* Time lives in the left metadata cluster (no margin-left:auto); a subtle middot
   separates it from the title/pill. */
const ChooserCardTime = styled(SM)`
  display: inline-flex;
  align-items: center;
  color: ${PALETTE.grey[600]};
  white-space: nowrap;

  &::before {
    content: '•';
    margin-right: 8px;
    color: ${PALETTE.grey[400]};
  }
`;

/* CTA anchored to the right edge of the header row. */
const ChooserCardAction = styled.div`
  margin-left: auto;
  flex-shrink: 0;
`;

const ChooserCardDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 20px 0;
`;

/* Full-width horizontal stepper strip. grey[100] plus a grey[200] hairline so the
   band reads as structure, not a flat wash. Equal-width steps let the connector
   span exactly center-to-center. */
const ChooserStepper = styled.ol`
  list-style: none;
  margin: 0;
  padding: 16px 12px 14px;
  display: flex;
  align-items: flex-start;
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 10px;
`;

const ChooserStep = styled.li`
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  /* Connector from the previous circle's center to this one's. The left:-50% /
     right:50% math RELIES on equal-width (flex:1) steps with NO horizontal padding
     on this element — label padding lives on ChooserStepLabel instead, so the line
     touches both circles exactly. top:13px = center of the 28px circle (14px) minus
     half the 2px line; keep this in sync if the circle size ever changes. */
  &:not(:first-child)::before {
    content: '';
    position: absolute;
    top: 13px;
    right: 50%;
    left: -50%;
    height: 2px;
    background: ${PALETTE.grey[300]};
    z-index: 0;
  }
`;

const ChooserStepNumber = styled.span`
  position: relative;
  z-index: 1; /* sits above the connector line */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  color: ${PALETTE.grey[800]};
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
`;

/* Horizontal padding lives here (not on ChooserStep) so it never affects the
   connector math; line-height tolerance keeps circles aligned if a long label
   wraps to two lines on narrow renders. */
const ChooserStepLabel = styled(SM)`
  color: ${PALETTE.grey[800]};
  line-height: 1.3;
  padding: 0 6px;
`;

const ChooserDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 24px 0;
  color: ${PALETTE.grey[600]};

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${PALETTE.grey[300]};
  }
`;

const ChooserDividerLabel = styled(SM)`
  font-weight: 600;
  color: ${PALETTE.grey[600]};
`;

// ── Variant B: AI promo banner + split-button CTA + steps info ────────────────
// Inspired by Admin Center's "Build custom objects with AI" banner: a full-width
// callout strip above the page header, with an illustration tile, copy, a
// "Find out more" link, and an outlined "Set up with Copilot" action + dismiss X.

// Gradient AI promo banner that sits above the page header — modelled on Admin
// Center's "Turn your ideas into powerful Zendesk apps" promo. Uses the Copilot
// brand gradient (purple #8D59B1 → blue #406CC4) at low opacity so it reads as a
// soft AI wash, with a hairline border and a dismiss X. It carries the heading,
// description, the how-it-works stepper, and a secondary "Set up with Copilot".
const PromoBanner = styled.div`
  position: relative;
  padding: 24px 28px;
  border: 1px solid ${PALETTE.purple[200]};
  border-radius: 12px;
  margin-bottom: 28px;
  background:
    linear-gradient(
      135deg,
      rgba(141, 89, 177, 0.1) 0%,
      rgba(64, 108, 196, 0.1) 55%,
      rgba(246, 245, 244, 0.15) 100%
    ),
    ${PALETTE.white};
`;

const PromoHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

// Icon tile with the Copilot brand gradient fill so the AI cue reads immediately.
const PromoIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: linear-gradient(135deg, #8d59b1 0%, #406cc4 100%);
  color: ${PALETTE.white};
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const PromoTitle = styled(MD).attrs({ tag: 'h3' })`
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const PromoTime = styled(SM)`
  display: inline-flex;
  align-items: center;
  margin-left: auto;
  color: ${PALETTE.grey[700]};
  white-space: nowrap;
`;

const PromoDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 20px 0;
  max-width: 680px;
`;

// Stepper + action sit on one row: the horizontal stepper flexes to fill the
// width, the secondary CTA is pinned to the right.
const PromoBody = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
`;

const PromoStepper = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: flex-start;
  flex: 1 1 auto;
  min-width: 0;
`;

const PromoStep = styled.li`
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  &:not(:first-child)::before {
    content: '';
    position: absolute;
    top: 13px;
    right: 50%;
    left: -50%;
    height: 2px;
    background: ${PALETTE.purple[300]};
    z-index: 0;
  }
`;

const PromoStepNumber = styled.span`
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.purple[400]};
  color: ${PALETTE.purple[700]};
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
`;

const PromoStepLabel = styled(SM)`
  color: ${PALETTE.grey[800]};
  line-height: 1.3;
  padding: 0 6px;
`;

const PromoAction = styled.div`
  flex-shrink: 0;
`;

const PromoDismiss = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: ${PALETTE.grey[600]};
  cursor: pointer;
  transition: background 0.1s ease-in-out;

  &:hover {
    background: rgba(0, 0, 0, 0.06);
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

// Page header row (title + description on the left, split-button CTA on the right)
// — a faithful stand-in for the real Change playbooks page header.
const HeaderRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
`;

const HeaderTitle = styled(XXL).attrs({ tag: 'h2' })`
  margin: 0 0 8px 0;
  color: ${PALETTE.grey[900]};
`;

const HeaderDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  max-width: 560px;
`;

const NewPlaybookSplit = styled(SplitButton)`
  flex-shrink: 0;
  white-space: nowrap;
`;

const VariantLabel = styled.div`
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${PALETTE.grey[600]};
  margin: 48px 0 12px;
`;

// A white "page" canvas so Variant B reads like an in-product admin page.
const PageCanvas = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 28px 32px;
`;

// ── Lab scaffold ──────────────────────────────────────────────────────────────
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

export default function PlaybookChooserLab() {
  // Open by default so the modal is visible on load; the trigger button lets you
  // reopen it after closing.
  const [open, setOpen] = useState(true);
  // Variant B: the AI promo banner can be dismissed.
  const [bannerVisible, setBannerVisible] = useState(true);

  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Create playbook — method chooser (redesign)</PageTitle>
          <PageSub>
            Standalone preview of the redesigned “Create playbook” chooser modal.
            The step lists are now full-width horizontal steppers and the CTA sits
            on the header row, removing the earlier empty space. Flora components
            and Flora icons only. This lab is not wired into the prototype.
          </PageSub>

          <Button isPrimary onClick={() => setOpen(true)}>
            Open chooser modal
          </Button>

          {open && (
            <Modal onClose={() => setOpen(false)} isLarge>
              <Modal.Header>Create playbook</Modal.Header>
              <Modal.Body>
                <ChooserDescription>
                  Choose how you want to create this playbook.
                </ChooserDescription>

                <ChooserCard $variant="ai">
                  <ChooserCardHeader>
                    <ChooserCardMeta>
                      <ChooserCardIcon $variant="ai" aria-hidden="true">
                        <BotSparkleIcon />
                      </ChooserCardIcon>
                      <ChooserCardTitle>Admin Copilot</ChooserCardTitle>
                      <Tag size="small" hue="blue" isPill>
                        <span>Recommended</span>
                      </Tag>
                      <ChooserCardTime>2–5 mins</ChooserCardTime>
                    </ChooserCardMeta>
                    <ChooserCardAction>
                      <Button isPrimary onClick={() => setOpen(false)}>
                        Create with Copilot
                      </Button>
                    </ChooserCardAction>
                  </ChooserCardHeader>
                  <ChooserCardDescription>
                    Share a few details — even rough notes — and Copilot drafts the playbook for you.
                  </ChooserCardDescription>
                  <ChooserStepper>
                    <ChooserStep>
                      <ChooserStepNumber>1</ChooserStepNumber>
                      <ChooserStepLabel>Add quick details</ChooserStepLabel>
                    </ChooserStep>
                    <ChooserStep>
                      <ChooserStepNumber>2</ChooserStepNumber>
                      <ChooserStepLabel>Copilot drafts it</ChooserStepLabel>
                    </ChooserStep>
                    <ChooserStep>
                      <ChooserStepNumber>3</ChooserStepNumber>
                      <ChooserStepLabel>Review &amp; publish</ChooserStepLabel>
                    </ChooserStep>
                  </ChooserStepper>
                </ChooserCard>

                <ChooserDivider>
                  <ChooserDividerLabel>OR</ChooserDividerLabel>
                </ChooserDivider>

                <ChooserCard $variant="manual">
                  <ChooserCardHeader>
                    <ChooserCardMeta>
                      <ChooserCardIcon $variant="manual" aria-hidden="true">
                        <NotePencilIcon />
                      </ChooserCardIcon>
                      <ChooserCardTitle>Manual creation</ChooserCardTitle>
                      <ChooserCardTime>5–10 mins</ChooserCardTime>
                    </ChooserCardMeta>
                    <ChooserCardAction>
                      <Button onClick={() => setOpen(false)}>
                        Start manual setup
                      </Button>
                    </ChooserCardAction>
                  </ChooserCardHeader>
                  <ChooserCardDescription>
                    Full control — set it up yourself using the playbook template.
                  </ChooserCardDescription>
                  <ChooserStepper>
                    <ChooserStep>
                      <ChooserStepNumber>1</ChooserStepNumber>
                      <ChooserStepLabel>Download template</ChooserStepLabel>
                    </ChooserStep>
                    <ChooserStep>
                      <ChooserStepNumber>2</ChooserStepNumber>
                      <ChooserStepLabel>Fill in details</ChooserStepLabel>
                    </ChooserStep>
                    <ChooserStep>
                      <ChooserStepNumber>3</ChooserStepNumber>
                      <ChooserStepLabel>Upload playbook</ChooserStepLabel>
                    </ChooserStep>
                    <ChooserStep>
                      <ChooserStepNumber>4</ChooserStepNumber>
                      <ChooserStepLabel>Publish</ChooserStepLabel>
                    </ChooserStep>
                  </ChooserStepper>
                </ChooserCard>
              </Modal.Body>
              <Modal.Close aria-label="Close" />
            </Modal>
          )}

          <VariantLabel>Variant B — AI promo banner + split-button CTA</VariantLabel>
          <PageCanvas>
            {bannerVisible && (
              <PromoBanner>
                <PromoDismiss
                  type="button"
                  aria-label="Dismiss"
                  onClick={() => setBannerVisible(false)}
                >
                  <CloseIcon />
                </PromoDismiss>
                <PromoHeader>
                  <PromoIcon aria-hidden="true">
                    <BotSparkleIcon />
                  </PromoIcon>
                  <PromoTitle>Create playbooks with AI</PromoTitle>
                  <PromoTime>2–5 mins</PromoTime>
                </PromoHeader>
                <PromoDescription>
                  Share a few details — even rough notes — and Admin Copilot drafts
                  the playbook for you to review, edit, and publish.
                </PromoDescription>
                <PromoBody>
                  <PromoStepper>
                    <PromoStep>
                      <PromoStepNumber>1</PromoStepNumber>
                      <PromoStepLabel>Add quick details</PromoStepLabel>
                    </PromoStep>
                    <PromoStep>
                      <PromoStepNumber>2</PromoStepNumber>
                      <PromoStepLabel>Copilot drafts it</PromoStepLabel>
                    </PromoStep>
                    <PromoStep>
                      <PromoStepNumber>3</PromoStepNumber>
                      <PromoStepLabel>Review &amp; publish</PromoStepLabel>
                    </PromoStep>
                  </PromoStepper>
                  <PromoAction>
                    <Button onClick={() => setOpen(true)}>
                      Set up with Copilot
                    </Button>
                  </PromoAction>
                </PromoBody>
              </PromoBanner>
            )}

            <HeaderRow>
              <div>
                <HeaderTitle>Change playbooks</HeaderTitle>
                <HeaderDescription>
                  Connect a playbook to a policy to define how a change request is
                  implemented, approved, and verified.
                </HeaderDescription>
              </div>
              <NewPlaybookSplit>
                <Button isPrimary onClick={() => setOpen(true)}>
                  Create playbook with AI
                </Button>
                <Menu
                  button={(props) => (
                    <ChevronButton
                      {...props}
                      isPrimary
                      aria-label="More create options"
                    />
                  )}
                  placement="bottom-end"
                >
                  <Item value="manual">Create playbook manually</Item>
                </Menu>
              </NewPlaybookSplit>
            </HeaderRow>
          </PageCanvas>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
