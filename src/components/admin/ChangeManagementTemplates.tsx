import { useState, Fragment } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  ThemeProvider,
  DEFAULT_THEME,
  XXL,
  MD,
  SM,
  Span,
  PALETTE,
  getColor,
  Button,
  Anchor,
  IconButton,
  Breadcrumb,
  Table,
  Tag,
  Menu,
  Item,
  Tabs,
  Tiles,
  Field,
  MediaInput,
  Modal,
  Well,
  FileUpload,
  File as FileComponent,
} from '@zendesk-ui/react-components';
import OverflowIcon from '@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react';
import SearchIcon from '@zendeskgarden/svg-icons/src/16/search-stroke.svg?react';
import DocumentSearchIcon from '@zendeskgarden/svg-icons/src/16/document-search-stroke.svg?react';
import DownloadIcon from '@zendeskgarden/svg-icons/src/16/download-stroke.svg?react';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react';
import BotSparkleIcon from '@zendesk-ui/assets/icons/20px/bot-sparkle-fill.svg?react';
import NotePencilIcon from '@zendesk-ui/assets/icons/20px/note-pencil-fill.svg?react';
import CloseIcon from '@zendesk-ui/assets/icons/20px/x-fill.svg?react';
import ChangeTypeLabel from '../ChangeTypeLabel';
import RiskPill from '../RiskPill';
import PlaybookStatusTag, { type PlaybookStatus } from './PlaybookStatusTag';
import { usePlaybookDraft, resetPlaybookDraft } from './playbookDraftStore';
import { getAdminBasePath } from './adminRoutes';
import { useVisionMode } from '../VisionModeContext';

// Playbook creation copy. v8 keeps the shipped wording; Vision carries the
// content-design pass. Both sets stay side by side so the versions can be
// compared without digging through history.
const PLAYBOOK_CREATION_COPY = {
  v8: {
    promoTitle: 'Create playbooks with AI',
    aiTime: '2–5 mins',
    promoDescription:
      'Share a few details — even rough notes — and Admin Copilot drafts the playbook for you to review, edit, and publish.',
    step1: 'Add quick details',
    step2: 'Copilot drafts it',
    step3: 'Review & publish',
    promoAction: 'Set up with Copilot',
    chooserDescription: 'Choose how you want to create this playbook.',
    aiCardTitle: 'Admin Copilot',
    aiCardDescription:
      'Share a few details — even rough notes — and Copilot drafts the playbook for you.',
    aiCardAction: 'Create with Copilot',
    divider: 'OR',
    manualTime: '5–10 mins',
    manualDescription:
      'Full control — set it up yourself using the playbook template.',
    manualModalHeader: 'Create new playbook manually',
    createMessage: 'Create new playbook',
  },
  vision: {
    promoTitle: 'Create playbooks with admin copilot',
    aiTime: '2–5 minutes',
    promoDescription:
      'Share details or rough notes, and admin copilot drafts the playbook for you to review, edit, and publish.',
    step1: 'Describe the change',
    step2: 'Admin copilot drafts the playbook',
    step3: 'Review and publish',
    promoAction: 'Create with copilot',
    chooserDescription: 'Select how to create this playbook.',
    aiCardTitle: 'Admin copilot',
    aiCardDescription:
      'Share details or rough notes, and admin copilot drafts the playbook for you to review, edit, and publish.',
    aiCardAction: 'Create playbook with admin copilot',
    divider: 'or',
    manualTime: '5–10 minutes',
    manualDescription: 'Download, complete, and upload the playbook template.',
    manualModalHeader: 'Create playbook manually',
    createMessage: 'Create playbook',
  },
} as const;

const { TabList, Tab } = Tabs;

// Vision hangs a full-bleed banner above the padded content, so the page
// background and the content inset live on separate elements.
const PageShell = styled.div`
  background-color: ${PALETTE.white};
  min-height: 100%;
`;

const PageWrapper = styled.div`
  padding: 32px 40px;
  background-color: ${PALETTE.white};
  min-height: 100%;
`;

const VisionPageWrapper = styled.div`
  padding: 32px 40px;
`;

const ContentInner = styled.div`
  width: 100%;
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PageHeaderWithActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 32px;
`;

const PageTitleSection = styled.div``;

const NewPlaybookButton = styled(Button)`
  flex-shrink: 0;
  white-space: nowrap;
`;

// ── Gradient AI promo banner (above the page header) ──────────────────────────
// Copilot brand gradient (purple #8D59B1 → blue #406CC4) at low opacity: heading,
// description, how-it-works stepper, and a secondary "Set up with Copilot".
const PromoBanner = styled.div`
  position: relative;
  padding: 24px 28px;
  border: 1px solid ${(p) => getColor({ theme: p.theme, variable: 'border.default' })};
  border-radius: 12px;
  margin-bottom: 24px;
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
  color: ${PALETTE.grey[600]};
  white-space: nowrap;

  &::before {
    content: '•';
    margin-right: 8px;
    color: ${PALETTE.grey[400]};
  }
`;

const PromoDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 20px 0;
  max-width: 680px;
`;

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

// Flora IconButton for the dismiss affordance — inherits Garden's focus ring,
// hover state, and sizing tokens rather than a hand-rolled <button>.
const PromoDismiss = styled(IconButton)`
  position: absolute;
  top: 12px;
  right: 12px;

  svg {
    width: 16px;
    height: 16px;
  }
`;

// ── Vision promo banner ───────────────────────────────────────────────────────
// Full-bleed strip pinned above the breadcrumb: icon tile, copy, action, close.
// Horizontal padding matches the page inset so the icon aligns with the title.
const VisionPromoBanner = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.base * 4}px;
  padding: ${DEFAULT_THEME.space.md} ${DEFAULT_THEME.space.xl};
  background: ${PALETTE.grey[100]};
  border-bottom: 1px solid ${PALETTE.grey[300]};
`;

const VisionPromoIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: ${DEFAULT_THEME.space.base * 10}px;
  height: ${DEFAULT_THEME.space.base * 10}px;
  border-radius: ${DEFAULT_THEME.borderRadii.md};
  background: ${PALETTE.white};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  color: ${PALETTE.purple[600]};

  svg {
    width: ${DEFAULT_THEME.space.md};
    height: ${DEFAULT_THEME.space.md};
  }
`;

const VisionPromoCopy = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const VisionPromoTitle = styled(MD).attrs({ tag: 'h3' })`
  margin: 0 0 ${DEFAULT_THEME.space.xxs};
  color: ${PALETTE.grey[900]};
  font-weight: 700;
`;

const VisionPromoDescription = styled(MD)`
  margin: 0;
  max-width: 640px;
  color: ${PALETTE.grey[700]};
  line-height: 20px;
`;

const VisionPromoActions = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: ${DEFAULT_THEME.space.xs};
`;

const VisionPromoDismiss = styled(IconButton)`
  svg {
    width: ${DEFAULT_THEME.iconSizes.md};
    height: ${DEFAULT_THEME.iconSizes.md};
  }
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0 0 8px 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const PageContentSection = styled.div`
  margin-bottom: 64px;
`;

const Card = styled.div`
  background-color: ${PALETTE.white};
  border: none;
  border-radius: 16px;
  overflow: hidden;

  /* Garden's sortable header renders a full-width <button>, which browsers
     default to text-align: center. Force left so labels line up with the
     column values below. */
  thead th button {
    text-align: left;
  }
`;

// Flora Core "table group header": a subtle striped-grey band (bg/*striped
// token), semibold 12px foreground label, and a hairline bottom divider.
const GroupHeaderCell = styled(Table.Cell)`
  && {
    height: 40px;
    padding: 0 16px;
    vertical-align: middle;
    background: #b0b8be14;
    border-bottom: 1px solid ${(p) => getColor({ theme: p.theme, variable: 'border.default' })};
  }
`;

const GroupHeaderLabel = styled(SM).attrs({ tag: 'span' })`
  font-weight: 600;
  font-size: 12px;
  line-height: 16px;
  color: ${(p) => getColor({ theme: p.theme, variable: 'foreground.default' })};
`;

const UnreadDot = styled(Span)`
  display: inline-flex;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${PALETTE.blue[600]};
  flex-shrink: 0;
`;

const NameCell = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;

  /* Flora's Anchor renders on the button base with horizontal padding, which
     pushes the name ~12px right of the column header and the other cells.
     Strip it so the name aligns to the cell's content edge. */
  a {
    padding-inline: 0;
  }
`;


const LearnMoreLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;

  svg {
    width: 12px;
    height: 12px;
  }
`;

const SearchSection = styled.div`
  margin-bottom: 20px;
  width: 400px;

  [data-garden-id='forms.input'] {
    height: 40px;
  }
`;

const SearchLabel = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px 0;
`;

// ── "Create playbook manually" modal ──────────────────────────────────────────
const ManualModalDescription = styled(MD)`
  color: ${PALETTE.grey[800]};
  margin: 0 0 20px 0;
`;

// Step 1: download the template. Mirrors the Admin Center document-row pattern
// (ChangeManagementLanding version-history item): Well row + icon tile + basic
// download button.
const DownloadRow = styled(Well)`
  display: flex;
  align-items: center;
  gap: 16px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 16px;
  margin-top: 8px;
`;

const DownloadRowIcon = styled.div`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.grey[200]};
  border-radius: 4px;
  color: ${PALETTE.grey[600]};
  flex-shrink: 0;
`;

const DownloadRowText = styled.div`
  flex: 1;
  min-width: 0;
`;

const DownloadRowTitle = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const DownloadRowHint = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const ManualFileUpload = styled(FileUpload)`
  cursor: pointer;
  margin-top: 8px;

  input[type='file'] {
    width: 0.1px;
    height: 0.1px;
    opacity: 0;
    overflow: hidden;
    position: absolute;
    z-index: -1;
  }
`;

// ── "Create playbook" method chooser modal ────────────────────────────────────
// Two option cards (Admin Copilot vs. Manual creation) split by an "OR" divider.
const ChooserDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 20px 0;
`;

// Vision swaps the cards for Flora Tiles. Selecting one starts that method, so
// the tiles act as the modal's actions and no separate buttons are needed.
// Content is left-aligned and led by a tinted icon chip, matching the icon
// treatment used on the overview flow cards.
const ChooserTiles = styled(Tiles)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${DEFAULT_THEME.space.base * 4}px;

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }

  [data-garden-id='forms.tile'] {
    text-align: left;
  }

  [data-garden-id='forms.tile_label'],
  [data-garden-id='forms.tile_description'] {
    text-align: left;
  }
`;

// Icon chip and the time estimate share a row, so the estimate sits top-right
// and stays centred against the chip.
const ChooserTileHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${DEFAULT_THEME.space.xs};
  margin-bottom: ${DEFAULT_THEME.space.base * 3}px;
`;

const ChooserTileIcon = styled(Tiles.Icon)<{ $variant: 'ai' | 'manual' }>`
  && {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: ${DEFAULT_THEME.space.base * 9}px;
    height: ${DEFAULT_THEME.space.base * 9}px;
    margin: 0;
    border-radius: ${DEFAULT_THEME.borderRadii.md};
    background: ${(p) =>
      p.$variant === 'ai' ? PALETTE.purple[100] : PALETTE.grey[100]};
    color: ${(p) =>
      p.$variant === 'ai' ? PALETTE.purple[700] : PALETTE.grey[700]};
  }

  && svg {
    width: ${DEFAULT_THEME.space.base * 4.5}px;
    height: ${DEFAULT_THEME.space.base * 4.5}px;
  }
`;

const ChooserTileTime = styled(SM).attrs({ tag: 'span' })`
  flex-shrink: 0;
  margin: 0;
  color: ${PALETTE.grey[600]};
  white-space: nowrap;
`;

const ChooserCard = styled.div`
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 20px;
  transition: border-color 0.1s ease-in-out, box-shadow 0.1s ease-in-out;

  &:hover {
    border-color: ${PALETTE.grey[400]};
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  }
`;

const ChooserCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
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
    width: 18px;
    height: 18px;
  }
`;

const ChooserCardTitle = styled(MD).attrs({ tag: 'h3' })`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const ChooserCardTime = styled(SM)`
  display: inline-flex;
  align-items: center;
  margin-left: auto;
  color: ${PALETTE.grey[600]};
  white-space: nowrap;
`;

const ChooserCardDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

const ChooserCardBody = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
`;

const ChooserSteps = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ChooserStep = styled.li`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ChooserStepNumber = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[700]};
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
`;

const ChooserStepLabel = styled(SM)`
  color: ${PALETTE.grey[800]};
`;

const ChooserDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 0;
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

const ChooserCardAction = styled.div`
  flex-shrink: 0;
`;

const TabsRow = styled.div`
  margin-bottom: 24px;
  width: 605px;

  [data-garden-id='tabs.tablist'] {
    width: 100%;
  }
`;

const TabLabel = styled.span`
  display: inline-flex;
  align-items: center;
`;

// Centered empty state shown in the table body when no playbooks match the
// current search/tab. Icon chip + title + description, with an optional
// "Clear search" affordance when a query is active.
const EmptyStateWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 64px 24px;
`;

const EmptyIconChip = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[600]};

  svg {
    width: 24px;
    height: 24px;
  }
`;

const EmptyTitle = styled(MD).attrs({ tag: 'p' })`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const EmptyDescription = styled(SM).attrs({ tag: 'p' })`
  color: ${PALETTE.grey[700]};
  margin: 0;
  max-width: 360px;
`;

const EmptyStateCell = styled(Table.Cell)`
  && {
    padding: 0;
  }
`;

const CountTag = styled(Tag)<{ $active: boolean }>`
  && {
    margin-left: 8px;
    background-color: ${(p) =>
      p.$active
        ? getColor({ theme: p.theme, variable: 'foreground.primary' })
        : PALETTE.grey[200]};
    color: ${(p) => (p.$active ? PALETTE.white : PALETTE.grey[800])};
  }
`;

function PlaybookTabCount({ count, active }: { count: number; active: boolean }) {
  return (
    <CountTag size="small" hue="grey" isPill $active={active}>
      <span>{count}</span>
    </CountTag>
  );
}

interface Playbook {
  id: string;
  name: string;
  changeType: 'Standard' | 'Normal' | 'Emergency';
  category: string;
  riskLevel: string;
  status: PlaybookStatus;
  lastUpdated: string;
  shortDescription: string;
  serviceImpact: string;
  approvalsRequired: boolean;
  opened?: boolean;
}

export const defaultPlaybooks: Playbook[] = [
  {
    id: 'CHG-ACCESS-001',
    name: 'User Access Provisioning',
    changeType: 'Standard',
    category: 'Identity and Access Management',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 10, 2026',
    shortDescription: 'Grant or modify user access to systems and applications.',
    serviceImpact: 'None – no downtime expected',
    approvalsRequired: false,
  },
  {
    id: 'CHG-PATCH-001',
    name: 'Server Patch Deployment',
    changeType: 'Standard',
    category: 'Infrastructure',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 04, 2026',
    shortDescription: 'Apply routine security and OS patches to servers.',
    serviceImpact: 'Low – brief reboot during maintenance window',
    approvalsRequired: false,
  },
  {
    id: 'CHG-APP-001',
    name: 'Application Deployment',
    changeType: 'Normal',
    category: 'Software Deployment',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'May 28, 2026',
    shortDescription: 'Release a new application version to production.',
    serviceImpact: 'Moderate – possible short service interruption',
    approvalsRequired: true,
  },
  {
    id: 'CHG-DB-001',
    name: 'Database Schema Update',
    changeType: 'Normal',
    category: 'Database & data platform',
    riskLevel: 'High',
    status: 'active',
    lastUpdated: 'May 20, 2026',
    shortDescription: 'Modify database schema or run data migrations.',
    serviceImpact: 'High – database unavailable during migration',
    approvalsRequired: true,
  },
  {
    id: 'CHG-HOTFIX-001',
    name: 'Production Hotfix',
    changeType: 'Emergency',
    category: 'Incident Response',
    riskLevel: 'High',
    status: 'draft',
    lastUpdated: 'May 12, 2026',
    shortDescription: 'Deploy an urgent fix to resolve a production incident.',
    serviceImpact: 'High – affects live production services',
    approvalsRequired: true,
    opened: false,
  },
  {
    id: 'CHG-MOBILE-001',
    name: 'Mobile App Release',
    changeType: 'Normal',
    category: 'Application',
    riskLevel: 'Medium',
    status: 'draft',
    lastUpdated: 'Jun 28, 2026',
    shortDescription: 'Coordinate a structured mobile app release across iOS and Android.',
    serviceImpact: 'Low – rolling deployment with feature flags',
    approvalsRequired: false,
    opened: false,
  },
  {
    id: 'CHG-FIREWALL-001',
    name: 'Firewall Rule Change',
    changeType: 'Normal',
    category: 'Network Security',
    riskLevel: 'Medium',
    status: 'inactive',
    lastUpdated: 'Jun 12, 2026',
    shortDescription: 'Add or modify firewall rules and network policies.',
    serviceImpact: 'Moderate – potential connectivity changes',
    approvalsRequired: true,
  },
  {
    id: 'CHG-CICD-001',
    name: 'CI/CD Automated Change',
    changeType: 'Standard',
    category: 'DevOps',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Apr 30, 2026',
    shortDescription: 'Automated deployment through the CI/CD pipeline.',
    serviceImpact: 'Minimal – automated rollout with rollback',
    approvalsRequired: false,
  },
  {
    id: 'CHG-NET-001',
    name: 'Network Switch Upgrade',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'Jun 08, 2026',
    shortDescription: 'Upgrade firmware or replace network switches.',
    serviceImpact: 'Moderate – brief network interruption',
    approvalsRequired: true,
  },
  {
    id: 'CHG-SSL-001',
    name: 'SSL Certificate Renewal',
    changeType: 'Standard',
    category: 'Security',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 06, 2026',
    shortDescription: 'Renew or rotate TLS/SSL certificates.',
    serviceImpact: 'None – no downtime expected',
    approvalsRequired: false,
  },
  {
    id: 'CHG-LB-001',
    name: 'Load Balancer Reconfiguration',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'Jun 02, 2026',
    shortDescription: 'Adjust load balancer pools, routing, or health checks.',
    serviceImpact: 'Moderate – possible short traffic disruption',
    approvalsRequired: true,
  },
  {
    id: 'CHG-STOR-001',
    name: 'Storage Capacity Expansion',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'May 30, 2026',
    shortDescription: 'Add or expand storage volumes and capacity.',
    serviceImpact: 'Low – performed online where supported',
    approvalsRequired: true,
  },
  {
    id: 'CHG-OS-001',
    name: 'OS Version Upgrade',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'High',
    status: 'active',
    lastUpdated: 'May 24, 2026',
    shortDescription: 'Upgrade the operating system to a new major version.',
    serviceImpact: 'High – reboot and downtime required',
    approvalsRequired: true,
  },
  {
    id: 'CHG-DNS-001',
    name: 'DNS Record Update',
    changeType: 'Standard',
    category: 'Network',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'May 18, 2026',
    shortDescription: 'Create or update DNS records and zones.',
    serviceImpact: 'Low – propagation delay possible',
    approvalsRequired: false,
  },
  {
    id: 'CHG-BACKUP-001',
    name: 'Backup Policy Change',
    changeType: 'Standard',
    category: 'Data Management',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'May 14, 2026',
    shortDescription: 'Modify backup schedules, retention, or targets.',
    serviceImpact: 'None – no downtime expected',
    approvalsRequired: false,
  },
  {
    id: 'CHG-CLOUD-001',
    name: 'Cloud Resource Scaling',
    changeType: 'Standard',
    category: 'Cloud',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'May 08, 2026',
    shortDescription: 'Scale cloud compute or managed service capacity.',
    serviceImpact: 'Minimal – elastic scaling with no downtime',
    approvalsRequired: false,
  },
  {
    id: 'CHG-LEGACY-001',
    name: 'Legacy VPN Configuration',
    changeType: 'Normal',
    category: 'Network',
    riskLevel: 'Low',
    status: 'archived',
    lastUpdated: 'Jan 12, 2026',
    shortDescription: 'Retired VPN configuration process, replaced by Zero Trust.',
    serviceImpact: 'None',
    approvalsRequired: false,
  },
];

interface ChangeManagementTemplatesProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementTemplates(props: ChangeManagementTemplatesProps = {}) {
  return (
    <ThemeProvider>
      <ChangeManagementTemplatesContent {...props} />
    </ThemeProvider>
  );
}

function ChangeManagementTemplatesContent({ copilotMessageHandler }: ChangeManagementTemplatesProps = {}) {
  const location = useLocation();
  const navigate = useNavigate();
  const isVisionMode = useVisionMode();
  const copy = isVisionMode
    ? PLAYBOOK_CREATION_COPY.vision
    : PLAYBOOK_CREATION_COPY.v8;
  const adminBasePath = getAdminBasePath(location.pathname);
  const draft = usePlaybookDraft();
  // CHG-DB-001 is the copilot-created demo playbook: Draft until published, then Active.
  const playbooks = defaultPlaybooks.map(p =>
    p.id === 'CHG-DB-001' ? { ...p, status: draft.status } : p
  );
  const [selectedTab, setSelectedTab] = useState('all');
  const [bannerVisible, setBannerVisible] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const RISK_ORDER: Record<string, number> = { Low: 0, Medium: 1, High: 2 };
  const STATUS_ORDER: Record<string, number> = { draft: 0, active: 1, inactive: 2, archived: 3 };

  // Filter playbooks based on selected tab and search
  const filteredPlaybooks = playbooks.filter((playbook) => {
    const matchesTab =
      selectedTab === 'all' ||
      playbook.changeType.toLowerCase() === selectedTab;
    const matchesSearch =
      playbook.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      playbook.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  }).slice().sort((a, b) => {
    if (!sortColumn) return (STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0);
    const dir = sortDirection === 'asc' ? 1 : -1;
    switch (sortColumn) {
      case 'name':        return a.name.localeCompare(b.name) * dir;
      case 'changeType':  return a.changeType.localeCompare(b.changeType) * dir;
      case 'category':    return a.category.localeCompare(b.category) * dir;
      case 'riskLevel':   return ((RISK_ORDER[a.riskLevel] ?? 0) - (RISK_ORDER[b.riskLevel] ?? 0)) * dir;
      case 'status':      return ((STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0)) * dir;
      case 'lastUpdated': return a.lastUpdated.localeCompare(b.lastUpdated) * dir;
      default: return 0;
    }
  });

  // Count playbooks by type, respecting the current search so the tab badges
  // reflect how many results each tab would show for this query.
  const searchMatched = playbooks.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const counts = {
    all: searchMatched.length,
    standard: searchMatched.filter(p => p.changeType === 'Standard').length,
    normal: searchMatched.filter(p => p.changeType === 'Normal').length,
    emergency: searchMatched.filter(p => p.changeType === 'Emergency').length,
  };

  const handleActivateDeactivate = (playbookId: string, currentStatus: string) => {
    // TODO: Implement activate/deactivate logic
    console.log(`Toggle status for ${playbookId} from ${currentStatus}`);
  };

  // Deactivate / activate confirmation modals
  const [playbookToDeactivate, setPlaybookToDeactivate] = useState<Playbook | null>(null);
  const [playbookToActivate, setPlaybookToActivate] = useState<Playbook | null>(null);

  // Create-method chooser modal (Admin Copilot vs. manual creation).
  const [showChooserModal, setShowChooserModal] = useState(false);

  // Manual creation modal — download template, then upload the filled playbook.
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualFile, setManualFile] = useState<File | null>(null);

  // "Create playbook" opens a chooser modal offering two paths: Admin Copilot
  // (AI-drafted) or manual creation (download template → upload).
  const handleOpenChooser = () => {
    setShowChooserModal(true);
  };

  // Chooser → Admin Copilot: close the chooser and start the describe-then-
  // generate flow in the Admin copilot panel.
  const handleCreateWithAI = () => {
    setShowChooserModal(false);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(copy.createMessage);
    }
  };

  // Chooser → Manual: swap the chooser for the download/upload modal.
  const handleCreateManually = () => {
    setShowChooserModal(false);
    setManualFile(null);
    setShowManualModal(true);
  };

  const handleCloseManualModal = () => {
    setShowManualModal(false);
    setManualFile(null);
  };

  // "Back" returns to the create-method chooser modal that opened this one.
  const handleManualBack = () => {
    setShowManualModal(false);
    setManualFile(null);
    setShowChooserModal(true);
  };

  const handleDownloadTemplate = () => {
    // Prototype: no real file — just acknowledge the download intent.
    console.log('Download playbook template');
  };

  const handleManualFileSelect = (files: File[]) => {
    if (files.length > 0) setManualFile(files[0]);
  };

  const handleManualFileClick = () => {
    // Prototype: seed a mock file so the flow can proceed without a real picker.
    setManualFile(new File(['mock content'], 'Change_Playbook.xlsx', { type: 'application/vnd.ms-excel' }));
  };

  const handleManualUploadConfirm = () => {
    handleCloseManualModal();
    // Open the newly created playbook (CHG-DB-001) in its draft state.
    resetPlaybookDraft();
    navigate(`${adminBasePath}/change-process/templates/CHG-DB-001`);
  };

  const handleMenuSelect = (value: string, playbook: Playbook) => {
    switch (value) {
      case 'view':
        navigate(`${adminBasePath}/change-process/templates/${playbook.id}`);
        break;
      case 'edit':
        navigate(`${adminBasePath}/change-process/templates/${playbook.id}`);
        if (copilotMessageHandler) {
          copilotMessageHandler.openCopilot();
          copilotMessageHandler.sendMessage(`Edit the "${playbook.name}" playbook`);
        }
        break;
      case 'clone':
        navigate(`${adminBasePath}/change-process/templates/${playbook.id}`);
        if (copilotMessageHandler) {
          copilotMessageHandler.openCopilot();
          copilotMessageHandler.sendMessage(`Clone the "${playbook.name}" playbook`);
        }
        break;
      case 'deactivate':
        setPlaybookToDeactivate(playbook);
        break;
      case 'activate':
        setPlaybookToActivate(playbook);
        break;
      default:
        break;
    }
  };

  const handleConfirmDeactivate = () => {
    if (playbookToDeactivate) {
      handleActivateDeactivate(playbookToDeactivate.id, playbookToDeactivate.status);
    }
    setPlaybookToDeactivate(null);
  };

  const handleConfirmActivate = () => {
    if (playbookToActivate) {
      handleActivateDeactivate(playbookToActivate.id, playbookToActivate.status);
    }
    setPlaybookToActivate(null);
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low':
        return 'green';
      case 'medium':
        return 'yellow';
      case 'high':
        return 'red';
      default:
        return 'grey';
    }
  };


  const Shell = isVisionMode ? PageShell : PageWrapper;
  const Inset = isVisionMode ? VisionPageWrapper : Fragment;

  return (
    <Shell>
      {isVisionMode && bannerVisible && (
        <VisionPromoBanner>
          <VisionPromoIcon aria-hidden="true">
            <BotSparkleIcon />
          </VisionPromoIcon>
          <VisionPromoCopy>
            <VisionPromoTitle>{copy.promoTitle}</VisionPromoTitle>
            <VisionPromoDescription>
              {copy.promoDescription}
            </VisionPromoDescription>
          </VisionPromoCopy>
          <VisionPromoActions>
            <Button onClick={handleCreateWithAI}>{copy.promoAction}</Button>
            <VisionPromoDismiss
              aria-label="Dismiss"
              isBasic
              onClick={() => setBannerVisible(false)}
            >
              <CloseIcon />
            </VisionPromoDismiss>
          </VisionPromoActions>
        </VisionPromoBanner>
      )}
      <Inset>
      <ContentInner>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <span>Change Playbooks</span>
        </Breadcrumb>
      </BreadcrumbSection>

      {!isVisionMode && bannerVisible && (
        <PromoBanner>
          <PromoDismiss
            aria-label="Dismiss"
            size="small"
            isBasic
            onClick={() => setBannerVisible(false)}
          >
            <CloseIcon />
          </PromoDismiss>
          <PromoHeader>
            <PromoIcon aria-hidden="true">
              <BotSparkleIcon />
            </PromoIcon>
            <PromoTitle>{copy.promoTitle}</PromoTitle>
            <PromoTime>{copy.aiTime}</PromoTime>
          </PromoHeader>
          <PromoDescription>{copy.promoDescription}</PromoDescription>
          <PromoBody>
            <PromoStepper>
              <PromoStep>
                <PromoStepNumber>1</PromoStepNumber>
                <PromoStepLabel>{copy.step1}</PromoStepLabel>
              </PromoStep>
              <PromoStep>
                <PromoStepNumber>2</PromoStepNumber>
                <PromoStepLabel>{copy.step2}</PromoStepLabel>
              </PromoStep>
              <PromoStep>
                <PromoStepNumber>3</PromoStepNumber>
                <PromoStepLabel>{copy.step3}</PromoStepLabel>
              </PromoStep>
            </PromoStepper>
            <PromoAction>
              <Button onClick={handleCreateWithAI}>{copy.promoAction}</Button>
            </PromoAction>
          </PromoBody>
        </PromoBanner>
      )}

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitle>Change playbooks</PageTitle>
          <PageDescription>
            Connect a playbook to a policy to define how a change request is implemented, approved, and verified.
          </PageDescription>
          <LearnMoreLink href="#" isExternal>
            Learn about Change playbooks
          </LearnMoreLink>
        </PageTitleSection>
        <NewPlaybookButton isPrimary onClick={handleOpenChooser}>
          Create playbook
        </NewPlaybookButton>
      </PageHeaderWithActions>

      <SearchSection>
        <SearchLabel>Search playbooks</SearchLabel>
        <Field>
          <MediaInput
            start={<SearchIcon />}
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
          />
        </Field>
      </SearchSection>

      <TabsRow>
        <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
          <TabList>
            <Tab item="all">
              <TabLabel>
                All
                <PlaybookTabCount count={counts.all} active={selectedTab === 'all'} />
              </TabLabel>
            </Tab>
            <Tab item="standard">
              <TabLabel>
                Standard
                <PlaybookTabCount
                  count={counts.standard}
                  active={selectedTab === 'standard'}
                />
              </TabLabel>
            </Tab>
            <Tab item="normal">
              <TabLabel>
                Normal
                <PlaybookTabCount count={counts.normal} active={selectedTab === 'normal'} />
              </TabLabel>
            </Tab>
            <Tab item="emergency">
              <TabLabel>
                Emergency
                <PlaybookTabCount
                  count={counts.emergency}
                  active={selectedTab === 'emergency'}
                />
              </TabLabel>
            </Tab>
          </TabList>
        </Tabs>
      </TabsRow>

      <PageContentSection>
        <Card>
        <Table>
          <Table.Head>
            <Table.HeaderRow>
              <Table.SortableCell width="20%" sort={sortColumn === 'name' ? sortDirection : undefined} onClick={() => handleSort('name')}>Playbook name</Table.SortableCell>
              <Table.SortableCell width="15%" sort={sortColumn === 'changeType' ? sortDirection : undefined} onClick={() => handleSort('changeType')}>Change type</Table.SortableCell>
              <Table.SortableCell width="20%" sort={sortColumn === 'category' ? sortDirection : undefined} onClick={() => handleSort('category')}>Category</Table.SortableCell>
              <Table.SortableCell width="12%" sort={sortColumn === 'riskLevel' ? sortDirection : undefined} onClick={() => handleSort('riskLevel')}>Risk level</Table.SortableCell>
              <Table.SortableCell width="12%" sort={sortColumn === 'status' ? sortDirection : undefined} onClick={() => handleSort('status')}>Status</Table.SortableCell>
              <Table.SortableCell width="13%" sort={sortColumn === 'lastUpdated' ? sortDirection : undefined} onClick={() => handleSort('lastUpdated')}>Last updated</Table.SortableCell>
              <Table.HeaderCell hasOverflow width="8%"></Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
          <Table.Body>
            {(() => {
              const groups: Array<{ key: string; label: string; items: typeof filteredPlaybooks }> = [
                { key: 'draft',    label: 'Draft',    items: filteredPlaybooks.filter(p => p.status === 'draft') },
                {
                  key: 'active',
                  label: 'Active',
                  // Just-published playbook (CHG-DB-001) floats to the top of Active.
                  items: filteredPlaybooks
                    .filter(p => p.status === 'active')
                    .sort((a, b) => (a.id === 'CHG-DB-001' ? -1 : b.id === 'CHG-DB-001' ? 1 : 0)),
                },
                { key: 'inactive', label: 'Inactive', items: filteredPlaybooks.filter(p => p.status === 'inactive') },
                { key: 'archived', label: 'Archived', items: filteredPlaybooks.filter(p => p.status === 'archived') },
              ].filter(g => g.items.length > 0);

              if (groups.length === 0) {
                const hasSearch = searchQuery.trim().length > 0;
                return (
                  <Table.Row style={{ cursor: 'default' }}>
                    <EmptyStateCell colSpan={7}>
                      <EmptyStateWrapper>
                        <EmptyIconChip>
                          <DocumentSearchIcon />
                        </EmptyIconChip>
                        <EmptyTitle>No playbooks found</EmptyTitle>
                        <EmptyDescription>
                          {hasSearch
                            ? <>No playbooks match “{searchQuery}”. Try a different search{selectedTab !== 'all' ? ' or switch tabs' : ''}.</>
                            : `There are no ${selectedTab === 'all' ? '' : `${selectedTab} `}playbooks yet. Create a new playbook to get started.`}
                        </EmptyDescription>
                        {hasSearch && (
                          <Button isBasic onClick={() => setSearchQuery('')}>
                            Clear search
                          </Button>
                        )}
                      </EmptyStateWrapper>
                    </EmptyStateCell>
                  </Table.Row>
                );
              }

              return groups.map(group => (
                <Fragment key={`group-${group.key}`}>
                  <Table.Row style={{ cursor: 'default' }}>
                    <GroupHeaderCell colSpan={7}>
                      <GroupHeaderLabel>{group.label}</GroupHeaderLabel>
                    </GroupHeaderCell>
                  </Table.Row>
                  {group.items.map(playbook => (
                    <Table.Row key={playbook.id}>
                      <Table.Cell>
                        <NameCell>
                          <Anchor onClick={() => navigate(`${adminBasePath}/change-process/templates/${playbook.id}`)}>
                            <MD>{playbook.name}</MD>
                          </Anchor>
                        </NameCell>
                      </Table.Cell>
                      <Table.Cell>
                        <ChangeTypeLabel type={playbook.changeType} />
                      </Table.Cell>
                      <Table.Cell>
                        <MD>{playbook.category}</MD>
                      </Table.Cell>
                      <Table.Cell>
                        <RiskPill level={playbook.riskLevel} />
                      </Table.Cell>
                      <Table.Cell>
                        <PlaybookStatusTag status={playbook.status} />
                      </Table.Cell>
                      <Table.Cell>
                        <MD>{playbook.lastUpdated}</MD>
                      </Table.Cell>
                      <Table.Cell hasOverflow style={{ verticalAlign: 'middle' }}>
                        {playbook.status !== 'archived' && (
                          <Menu
                            button={props => (
                              <IconButton {...props} size="small" isBasic>
                                <OverflowIcon />
                              </IconButton>
                            )}
                            placement="bottom-end"
                            onChange={(changes: { value?: string }) => {
                              if (changes.value) handleMenuSelect(changes.value, playbook);
                            }}
                          >
                            <Item value="view">View</Item>
                            {playbook.status === 'active' && <Item value="clone">Clone</Item>}
                            {playbook.status === 'draft' && <Item value="edit">Edit</Item>}
                            {playbook.status === 'active' && <Item value="deactivate">Deactivate</Item>}
                            {playbook.status === 'inactive' && <Item value="activate">Activate</Item>}
                          </Menu>
                        )}
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Fragment>
              ));
            })()}
          </Table.Body>
        </Table>
        </Card>
      </PageContentSection>
      </ContentInner>
      </Inset>

      {showChooserModal && isVisionMode && (
        <Modal onClose={() => setShowChooserModal(false)} isLarge>
          <Modal.Header>Create playbook</Modal.Header>
          <Modal.Body>
            <ChooserDescription>{copy.chooserDescription}</ChooserDescription>
            <ChooserTiles
              name="playbook-creation-method"
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                if (event.target.value === "copilot") handleCreateWithAI();
                else handleCreateManually();
              }}
            >
              <Tiles.Tile value="copilot">
                <ChooserTileHeader>
                  <ChooserTileIcon $variant="ai">
                    <BotSparkleIcon />
                  </ChooserTileIcon>
                  <ChooserTileTime>{copy.aiTime}</ChooserTileTime>
                </ChooserTileHeader>
                <Tiles.Label>{copy.aiCardTitle}</Tiles.Label>
                <Tiles.Description>
                  {copy.aiCardDescription}
                </Tiles.Description>
              </Tiles.Tile>
              <Tiles.Tile value="manual">
                <ChooserTileHeader>
                  <ChooserTileIcon $variant="manual">
                    <NotePencilIcon />
                  </ChooserTileIcon>
                  <ChooserTileTime>{copy.manualTime}</ChooserTileTime>
                </ChooserTileHeader>
                <Tiles.Label>Manual creation</Tiles.Label>
                <Tiles.Description>{copy.manualDescription}</Tiles.Description>
              </Tiles.Tile>
            </ChooserTiles>
          </Modal.Body>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}

      {showChooserModal && !isVisionMode && (
        <Modal onClose={() => setShowChooserModal(false)} isLarge>
          <Modal.Header>Create playbook</Modal.Header>
          <Modal.Body>
            <ChooserDescription>{copy.chooserDescription}</ChooserDescription>

            <ChooserCard>
              <ChooserCardHeader>
                <ChooserCardIcon $variant="ai">
                  <BotSparkleIcon />
                </ChooserCardIcon>
                <ChooserCardTitle>{copy.aiCardTitle}</ChooserCardTitle>
                <Tag size="small" hue="blue" isPill>
                  <span>Recommended</span>
                </Tag>
                <ChooserCardTime>{copy.aiTime}</ChooserCardTime>
              </ChooserCardHeader>
              <ChooserCardDescription>
                {copy.aiCardDescription}
              </ChooserCardDescription>
              <ChooserCardBody>
                <ChooserSteps>
                  <ChooserStep>
                    <ChooserStepNumber>1</ChooserStepNumber>
                    <ChooserStepLabel>{copy.step1}</ChooserStepLabel>
                  </ChooserStep>
                  <ChooserStep>
                    <ChooserStepNumber>2</ChooserStepNumber>
                    <ChooserStepLabel>{copy.step2}</ChooserStepLabel>
                  </ChooserStep>
                  <ChooserStep>
                    <ChooserStepNumber>3</ChooserStepNumber>
                    <ChooserStepLabel>{copy.step3}</ChooserStepLabel>
                  </ChooserStep>
                </ChooserSteps>
                <ChooserCardAction>
                  <Button isPrimary onClick={handleCreateWithAI}>
                    {copy.aiCardAction}
                  </Button>
                </ChooserCardAction>
              </ChooserCardBody>
            </ChooserCard>

            <ChooserDivider>
              <ChooserDividerLabel>{copy.divider}</ChooserDividerLabel>
            </ChooserDivider>

            <ChooserCard>
              <ChooserCardHeader>
                <ChooserCardIcon $variant="manual">
                  <NotePencilIcon />
                </ChooserCardIcon>
                <ChooserCardTitle>Manual creation</ChooserCardTitle>
                <ChooserCardTime>{copy.manualTime}</ChooserCardTime>
              </ChooserCardHeader>
              <ChooserCardDescription>
                {copy.manualDescription}
              </ChooserCardDescription>
              <ChooserCardBody>
                <ChooserSteps>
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
                </ChooserSteps>
                <ChooserCardAction>
                  <Button onClick={handleCreateManually}>
                    Start manual setup
                  </Button>
                </ChooserCardAction>
              </ChooserCardBody>
            </ChooserCard>
          </Modal.Body>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}

      {showManualModal && (
        <Modal onClose={handleCloseManualModal}>
          <Modal.Header>{copy.manualModalHeader}</Modal.Header>
          <Modal.Body>
            <ManualModalDescription>
              Download the playbook template, fill in your change details, then upload it to create the playbook.
            </ManualModalDescription>

            <Field style={{ marginBottom: 24 }}>
              <Field.Label>Download playbook</Field.Label>
              <DownloadRow>
                <DownloadRowIcon>
                  <FileDocumentIcon />
                </DownloadRowIcon>
                <DownloadRowText>
                  <DownloadRowTitle>Change playbook template</DownloadRowTitle>
                  <DownloadRowHint>Excel template with all required fields</DownloadRowHint>
                </DownloadRowText>
                <Button isBasic size="small" onClick={handleDownloadTemplate}>
                  <Button.StartIcon><DownloadIcon /></Button.StartIcon>
                  Download
                </Button>
              </DownloadRow>
            </Field>

            <Field>
              <Field.Label>Upload playbook</Field.Label>
              {!manualFile ? (
                <ManualFileUpload onClick={handleManualFileClick}>
                  Select a file or drag and drop here
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(e) => handleManualFileSelect(Array.from(e.target.files || []))}
                  />
                </ManualFileUpload>
              ) : (
                <FileComponent type="document">
                  {manualFile.name}
                  <FileComponent.Delete aria-label="Remove file" onClick={() => setManualFile(null)} />
                </FileComponent>
              )}
            </Field>
          </Modal.Body>
          <Modal.Footer>
            <Modal.FooterItem>
              <Button isBasic onClick={handleManualBack}>
                Back
              </Button>
            </Modal.FooterItem>
            <Modal.FooterItem>
              <Button isPrimary onClick={handleManualUploadConfirm}>
                Create playbook
              </Button>
            </Modal.FooterItem>
          </Modal.Footer>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}

      {playbookToDeactivate && (
        <Modal onClose={() => setPlaybookToDeactivate(null)}>
          <Modal.Header isDanger>Deactivate playbook</Modal.Header>
          <Modal.Body>
            If you deactivate, this playbook won't be available for new change requests.
            This isn't permanent. You can reactivate it later.
          </Modal.Body>
          <Modal.Footer>
            <Modal.FooterItem>
              <Button isBasic onClick={() => setPlaybookToDeactivate(null)}>
                Cancel
              </Button>
            </Modal.FooterItem>
            <Modal.FooterItem>
              <Button isPrimary isDanger onClick={handleConfirmDeactivate}>
                Deactivate
              </Button>
            </Modal.FooterItem>
          </Modal.Footer>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}

      {playbookToActivate && (
        <Modal onClose={() => setPlaybookToActivate(null)}>
          <Modal.Header>Activate playbook</Modal.Header>
          <Modal.Body>
            Once activated, this playbook will be available for new change requests.
          </Modal.Body>
          <Modal.Footer>
            <Modal.FooterItem>
              <Button isBasic onClick={() => setPlaybookToActivate(null)}>
                Cancel
              </Button>
            </Modal.FooterItem>
            <Modal.FooterItem>
              <Button isPrimary onClick={handleConfirmActivate}>
                Activate
              </Button>
            </Modal.FooterItem>
          </Modal.Footer>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}
    </Shell>
  );
}
