import { useState } from 'react';
import styled from 'styled-components';
import {
  ThemeProvider,
  Modal,
  Button,
  IconButton,
  Stepper,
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

// Admin Copilot promo banner — full-width light-grey strip flush to the top and
// left of the canvas: a framed product icon + heading/copy on top, a Flora
// how-it-works Stepper and a secondary pill action below, plus a dismiss.
const PromoBanner = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  /* Break out of the canvas padding so the banner is flush to the top and left
     edges (no inner padding above or to the left of it). */
  margin: -28px -32px 28px -32px;
  padding: 20px 56px 24px 32px;
  background-color: ${PALETTE.grey[100]};
  border-bottom: 1px solid ${PALETTE.grey[200]};
  border-radius: 12px 12px 0 0;
`;

const PromoHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

// Framed white icon tile with a purple glyph — matches the platform promo.
const PromoIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[200]};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
  color: ${PALETTE.purple[600]};
  flex-shrink: 0;

  svg {
    width: 24px;
    height: 24px;
  }
`;

const PromoText = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const PromoTitle = styled(MD).attrs({ tag: 'h3' })`
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0 0 2px 0;
`;

const PromoDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  max-width: 620px;
`;

// Stepper + action share a row: the horizontal Flora Stepper flexes to fill the
// width, the secondary CTA is pinned to the right.
const PromoBody = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
`;

const PromoStepper = styled(Stepper)`
  flex: 1 1 auto;
  min-width: 0;
`;

const PromoAction = styled.div`
  flex-shrink: 0;
`;

const PromoDismiss = styled(IconButton)`
  position: absolute;
  top: 16px;
  right: 16px;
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
                  Select how to create this playbook.
                </ChooserDescription>

                <ChooserCard $variant="ai">
                  <ChooserCardHeader>
                    <ChooserCardMeta>
                      <ChooserCardIcon $variant="ai" aria-hidden="true">
                        <BotSparkleIcon />
                      </ChooserCardIcon>
                      <ChooserCardTitle>Admin copilot</ChooserCardTitle>
                      <Tag size="small" hue="blue" isPill>
                        <span>Recommended</span>
                      </Tag>
                      <ChooserCardTime>2–5 minutes</ChooserCardTime>
                    </ChooserCardMeta>
                    <ChooserCardAction>
                      <Button isPrimary onClick={() => setOpen(false)}>
                        Create playbook with admin copilot
                      </Button>
                    </ChooserCardAction>
                  </ChooserCardHeader>
                  <ChooserCardDescription>
                    Share details or rough notes, and admin copilot drafts the
                    playbook for you to review, edit, and publish.
                  </ChooserCardDescription>
                  <ChooserStepper>
                    <ChooserStep>
                      <ChooserStepNumber>1</ChooserStepNumber>
                      <ChooserStepLabel>Describe the change</ChooserStepLabel>
                    </ChooserStep>
                    <ChooserStep>
                      <ChooserStepNumber>2</ChooserStepNumber>
                      <ChooserStepLabel>
                        Admin copilot drafts the playbook
                      </ChooserStepLabel>
                    </ChooserStep>
                    <ChooserStep>
                      <ChooserStepNumber>3</ChooserStepNumber>
                      <ChooserStepLabel>Review and publish</ChooserStepLabel>
                    </ChooserStep>
                  </ChooserStepper>
                </ChooserCard>

                <ChooserDivider>
                  <ChooserDividerLabel>or</ChooserDividerLabel>
                </ChooserDivider>

                <ChooserCard $variant="manual">
                  <ChooserCardHeader>
                    <ChooserCardMeta>
                      <ChooserCardIcon $variant="manual" aria-hidden="true">
                        <NotePencilIcon />
                      </ChooserCardIcon>
                      <ChooserCardTitle>Manual creation</ChooserCardTitle>
                      <ChooserCardTime>5–10 minutes</ChooserCardTime>
                    </ChooserCardMeta>
                    <ChooserCardAction>
                      <Button onClick={() => setOpen(false)}>
                        Start manual setup
                      </Button>
                    </ChooserCardAction>
                  </ChooserCardHeader>
                  <ChooserCardDescription>
                    Download, complete, and upload the playbook template.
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
                <PromoHeader>
                  <PromoIcon aria-hidden="true">
                    <BotSparkleIcon />
                  </PromoIcon>
                  <PromoText>
                    <PromoTitle>Create playbooks with admin copilot</PromoTitle>
                    <PromoDescription>
                      Share details or rough notes, and admin copilot drafts the
                      playbook for you to review, edit, and publish.
                    </PromoDescription>
                  </PromoText>
                </PromoHeader>
                <PromoBody>
                  <PromoStepper isHorizontal activeIndex={0}>
                    <Stepper.Step>
                      <Stepper.Label>Describe the change</Stepper.Label>
                    </Stepper.Step>
                    <Stepper.Step>
                      <Stepper.Label>
                        Admin copilot drafts the playbook
                      </Stepper.Label>
                    </Stepper.Step>
                    <Stepper.Step>
                      <Stepper.Label>Review and publish</Stepper.Label>
                    </Stepper.Step>
                  </PromoStepper>
                  <PromoAction>
                    <Button isPill onClick={() => setOpen(true)}>
                      Create playbook with admin copilot
                    </Button>
                  </PromoAction>
                </PromoBody>
                <PromoDismiss
                  size="small"
                  isBasic
                  aria-label="Dismiss"
                  onClick={() => setBannerVisible(false)}
                >
                  <CloseIcon />
                </PromoDismiss>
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
