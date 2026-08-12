import { useMemo, useState, type MouseEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styled, { css } from "styled-components";
import {
  ThemeProvider,
  DEFAULT_THEME,
  XXL,
  LG,
  MD,
  SM,
  PALETTE,
  Button,
  Anchor,
  Breadcrumb,
  Tag,
  Alert,
  Modal,
} from "@zendesk-ui/react-components";
import FileDocumentIcon from "@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react";
import InfoIcon from "@zendesk-ui/assets/icons/20px/circle-info-stroke.svg?react";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react";
import ChangeTypeLabel from "../ChangeTypeLabel";
import RiskPill from "../RiskPill";
import { useVisionMode } from "../VisionModeContext";
import type { ApprovalDraft } from "../ticket/ApprovalRequestsList";
import {
  ApprovalRequestWidget,
  type ApprovalRequestWidgetLayout,
} from "../ticket/WorkflowWidgets";
import { DRAFT_TASK_PHASES } from "../ticket/draftTaskPhases";
import { type RequestFormField } from "./RequestFormFieldVariations";
import { RequestFormFieldTableSplit } from "./RequestFormFieldTableSplit";
import SectionCopilotAction, {
  copilotGlowSurface,
  handleCopilotGlowMouseMove,
} from "./SectionCopilotAction";
import CopilotTargetable from "./CopilotTargetable";
import {
  applyFieldEdits,
  useRequestFormEdits,
} from "./requestFormEditStore";
import { applyTaskEdits, useTaskEdits } from "./taskEditStore";
import { applyApprovalEdits, useApprovalEdits } from "./approvalEditStore";
import { PLAYBOOK_APPROVALS } from "./playbookApprovals";
import { usePlaybookMetaEdits } from "./playbookMetaEditStore";
import { defaultPlaybooks } from "./ChangeManagementTemplates";
import { getStageTagColors } from "../stageColors";
import { usePlaybookDraft, publishDraft } from "./playbookDraftStore";
import { getAdminBasePath } from "./adminRoutes";
import PlaybookAutomationTab from "./PlaybookAutomationTab";
import InstructionParserText from "./InstructionParserText";
// No Flora equivalent yet — Garden fallbacks (per flora-check).
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
// Implementation mode glyphs — Flora icons (person = Manual, gear = Automated,
// half-filled circle = Hybrid).
import UserSoloIcon from "@zendesk-ui/assets/icons/20px/person-fill.svg?react";
import GearIcon from "@zendesk-ui/assets/icons/20px/gear-fill.svg?react";
import HybridIcon from "@zendesk-ui/assets/icons/20px/circle-half-fill.svg?react";
// Vision-only implementation mode glyphs. Automated uses Flora's solid single
// star; Hybrid uses the hollow star and Manual the feather, both exported from
// the Central Icon System because Flora ships neither.
import SparkleSingleIcon from "@zendesk-ui/assets/icons/20px/sparkle-single-fill.svg?react";
import SparkleSingleStrokeIcon from "../../icons/central-icon-system/sparkle-single-stroke.svg?react";
import FeatherWritingIcon from "../../icons/central-icon-system/feather-writing-stroke.svg?react";
import LightningBoltIcon from "@zendeskgarden/svg-icons/src/16/lightning-bolt-stroke.svg?react";
import ArrowReverseIcon from "@zendeskgarden/svg-icons/src/16/arrow-reverse-stroke.svg?react";
import ClipboardCheckIcon from "@zendeskgarden/svg-icons/src/16/clipboard-check-stroke.svg?react";

const ContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  height: 100%;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
`;

const ScrollArea = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  max-width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
`;

const PageWrapper = styled.div`
  padding: 32px 40px;
  width: 100%;
  background: ${PALETTE.white};
  box-sizing: border-box;
`;

const ActionFooter = styled.div`
  padding: 20px 40px;
  background-color: ${PALETTE.white};
  border-top: 1px solid ${PALETTE.grey[300]};
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  z-index: 10;
`;

const FooterInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: auto;
  color: ${PALETTE.grey[700]};

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PageTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const PageTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 8px 0;
  line-height: 20px;
  max-width: 720px;
`;

const MetaText = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const DetailTabRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  padding-bottom: 0;
`;

const DetailTab = styled.button<{ $active?: boolean }>`
  padding: 10px 16px;
  border: none;
  background: none;
  font-size: 14px;
  font-weight: ${(p) => (p.$active ? 600 : 400)};
  color: ${(p) => (p.$active ? PALETTE.blue[700] : PALETTE.grey[700])};
  border-bottom: 2px solid ${(p) => (p.$active ? PALETTE.blue[600] : "transparent")};
  margin-bottom: -1px;
  cursor: pointer;

  &:hover {
    color: ${PALETTE.grey[900]};
  }
`;

// Vision keeps a slightly larger meta line than the standard SM MetaText;
// implementation mode itself now leads the info strip rather than sitting here.
const VisionMetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 40px 0;
`;

const VisionMetaText = styled(MD)`
  color: ${PALETTE.grey[700]};
  line-height: 20px;
  margin: 0;
`;

// Icon + label content for a Flora Tag (Tag.Avatar isn't exposed, so the icon
// is laid out inline with a small gap). The glyphs share a 13px box; the
// feather is taller than it is wide, so it scales within that box.
const ImplModeTagContent = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;

  svg {
    width: 13px;
    height: 13px;
  }
`;

/* ── Cards ─────────────────────────────────────────────────── */

const Card = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  position: sticky;
  top: 0;
  background: ${PALETTE.white};
  z-index: 2;
  padding-top: 4px;
  padding-bottom: 4px;
`;

const HUE_TINTS: Record<string, { bg: string; fg: string }> = {
  blue: { bg: PALETTE.blue[100], fg: PALETTE.blue[600] },
  green: { bg: PALETTE.green[100], fg: PALETTE.green[700] },
  red: { bg: PALETTE.red[100], fg: PALETTE.red[600] },
  yellow: { bg: PALETTE.yellow[100], fg: PALETTE.yellow[700] },
  purple: { bg: PALETTE.purple[100], fg: PALETTE.purple[600] },
};

// Implementation-mode accents (Option D, v8/non-vision info-strip lead cell).
// Each mode owns a hue: Manual = blue (human control), Automated = copilot
// purple (the automation story), Hybrid = kale (a blend of the two).
const MODE_ACCENTS: Record<string, { accent: string; soft: string }> = {
  Manual: { accent: PALETTE.blue[600], soft: PALETTE.blue[100] },
  Automated: { accent: PALETTE.purple[600], soft: PALETTE.purple[100] },
  Hybrid: { accent: PALETTE.kale[600], soft: PALETTE.kale[100] },
};

// Vision reads the implementation mode as a question of how much AI is in play,
// so the two modes that hand work to the copilot carry the AI violet and Manual
// stays neutral. The tag takes the full hue; the cell behind it takes a tint of
// the same. purple[700] on white clears AA at 5.0:1.
const VISION_MODE_TINTS: Record<string, { surface: string; tag: string }> = {
  Manual: { surface: PALETTE.grey[100], tag: "grey" },
  Automated: { surface: PALETTE.purple[200], tag: PALETTE.purple[700] },
  Hybrid: { surface: PALETTE.purple[200], tag: PALETTE.purple[700] },
};

const IconChip = styled.div<{ $hue?: keyof typeof HUE_TINTS }>`
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(props) => HUE_TINTS[props.$hue || "blue"].bg};

  svg {
    width: 20px;
    height: 20px;
    color: ${(props) => HUE_TINTS[props.$hue || "blue"].fg};
  }
`;

const SectionHeader = styled.div`
  /* Uniform spacing above and below every section header. */
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${DEFAULT_THEME.space.sm};
  margin: ${DEFAULT_THEME.space.xl} 0 ${DEFAULT_THEME.space.base * 4}px;
`;

const SectionHeaderCopy = styled.div`
  min-width: 0;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 ${DEFAULT_THEME.space.xxs};
`;

const SectionDesc = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const CopilotPillButton = styled(Button)`
  ${copilotGlowSurface}

  && {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: ${DEFAULT_THEME.space.xl};
    margin-left: auto;
    padding: ${DEFAULT_THEME.space.xs} ${DEFAULT_THEME.space.base * 4}px;
    gap: ${DEFAULT_THEME.space.xs};
    font-size: ${DEFAULT_THEME.fontSizes.md};
    font-weight: ${DEFAULT_THEME.fontWeights.regular};
    line-height: ${DEFAULT_THEME.lineHeights.md};
    white-space: nowrap;
  }

  && > span,
  && svg {
    position: relative;
    z-index: 1;
  }

  && svg {
    width: ${DEFAULT_THEME.iconSizes.md};
    height: ${DEFAULT_THEME.iconSizes.md};
  }
`;

const CardTitle = styled(MD)`
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0;
  font-size: 16px;
`;

const CardDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

/* ── Info strip ────────────────────────────────────────────── */

const InfoStrip = styled.div<{ $hasLead?: boolean }>`
  display: grid;
  /* 5 items, weighted so short values (ID, Risk) don't hog width and the
     longer text values (Category, Linked policy) get room to breathe. The
     implementation field leads with a column sized to its own content. */
  grid-template-columns: ${(p) =>
    p.$hasLead
      ? "auto 0.8fr 1.4fr 1fr 0.9fr 1.5fr"
      : "0.8fr 1.4fr 1fr 0.9fr 1.5fr"};
  gap: 24px;
  align-items: stretch;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 20px;
  }
`;

const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

// Vision: the implementation field sits on a tint of its own mode's hue.
// Negative margins cancel the strip's own padding so the tint runs flush to its
// top, bottom, and left edges rather than floating inside them.
const ModeTintCell = styled(InfoItem)<{ $surface: string }>`
  margin: -24px 0 -24px -24px;
  padding: 24px;
  border-radius: 12px;
  background: ${(p) => p.$surface};

  @media (max-width: 900px) {
    margin: -24px -24px 0 -24px;
    grid-column: 1 / -1;
  }
`;

// Option D (v8/non-vision): implementation mode is the standout lead column of
// the info strip. Negative margins let its tint bleed to the strip's top,
// bottom, and left edges; an accent bar + soft fill (colored per mode) make it
// read as a first-class property. Vision states the mode plainly instead.
const ModeLeadCell = styled(InfoItem)<{ $accent: string; $soft: string }>`
  position: relative;
  gap: 6px;
  margin: -24px 0 -24px -24px;
  padding: 24px 20px 24px 24px;
  border-left: 4px solid ${(p) => p.$accent};
  border-radius: 12px 0 0 12px;
  background: ${(p) => p.$soft};

  @media (max-width: 900px) {
    margin: -24px -24px 0 -24px;
    border-radius: 12px 12px 0 0;
    border-left: 0;
    border-top: 4px solid ${(p) => p.$accent};
    grid-column: 1 / -1;
  }
`;

const InfoLabel = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  font-size: 14px;
  margin: 0;
`;

// Mode value for the Option D lead cell: icon tinted to the mode accent + label.
const ModeValue = styled.span<{ $accent: string }>`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};

  svg {
    width: 16px;
    height: 16px;
    color: ${(p) => p.$accent};
  }
`;

/* Values sit on a shared 28px baseline row so plain-text values (ID, Category)
   line up on the same centerline as the pills (Change type, Risk) and the
   policy link — regardless of whether the text wraps to a second line. */
const InfoValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0;
  min-height: 28px;
  display: flex;
  align-items: center;
`;

const PolicyLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
`;

/* ── Two-column: Request form + Approvals ──────────────────── */

const TwoCol = styled.div<{ $stacked?: boolean }>`
  display: grid;
  grid-template-columns: ${(props) => (props.$stacked ? "1fr" : "1fr 420px")};
  gap: 24px;
  align-items: stretch;
`;

const EqualHeightCard = styled(Card)`
  margin-bottom: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 640px;
`;

const ScrollBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;

  /* room so the scrollbar doesn't overlap content */
  padding-right: 4px;
  margin-right: -4px;
`;

/* ── Post-approval actions ─────────────────────────────────── */

/* Establishes the query container so the grid reflows when the copilot panel
   narrows the page, not just when the window itself gets smaller. */
const PostActionsContainer = styled.div`
  container-type: inline-size;
`;

/* Spacing uses Garden space tokens: xs=8, sm=12, md=20, lg=32, xl=40 */
const PostActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px; /* space.md */
  align-items: stretch;

  @container (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @container (max-width: 460px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

// Each phase now sits in its own bordered card (matching the "Planned tasks"
// workspace design), with a colored phase badge + task count in the header.
const PostCol = styled.div`
  min-width: 0;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 20px; /* space.md */
`;

const PostColHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px; /* space.xs */
  margin: 0 0 16px 0;
`;

const PostColCopilotAction = styled.div`
  flex: 0 0 auto;
  margin-left: auto;
`;

// Colored phase badge. Colors are supplied by the shared getStageTagColors()
// status tokens (Implementation = yellow, Review = kale, Rollback = orange),
// so the badges stay in sync with status tags elsewhere in the app.
const PhaseBadge = styled.span<{ $bg: string; $fg: string }>`
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  background: ${(p) => p.$bg};
  color: ${(p) => p.$fg};
`;

/* Gives the picker one box to attach the approvers by. The page wrapper is a
   plain block, so this adds no layout of its own. */
const ApprovalsRegion = styled.div`
  border-radius: ${DEFAULT_THEME.borderRadii.md};
`;

const PhaseCount = styled(SM).attrs({ tag: "span" })`
  color: ${PALETTE.grey[700]};
`;

const NumberedItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px; /* space.sm */
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

// Solid grey circle with a sequential step number inside.
const TaskCircle = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-top: 1px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[900]};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
`;

function PlaybookTaskNumber({ number }: { number: number }) {
  return <TaskCircle>{number}</TaskCircle>;
}

const TaskBody = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
`;

const ItemText = styled(MD).attrs({ tag: "p" })`
  color: ${PALETTE.grey[900]};
  margin: 0;
  line-height: 20px;
`;

const ItemDescription = styled(SM).attrs({ tag: "p" })`
  color: ${PALETTE.grey[700]};
  margin: 4px 0 0;
  line-height: 18px;
`;

// Per-task "Automated" tag (L1). Hybrid playbooks tag only their automated
// tasks — manual is the unmarked default, so the few automated exceptions stand
// out. The tag stacks on its own line beneath the task title + description, so
// the title always keeps full width and long localized labels never squeeze it
// or truncate. Grey echoes the phase-badge shape as a quieter, secondary
// sibling of the Implementation/Review/Rollback badges.
const AutomatedTaskTag = styled.span`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  max-width: 100%;
  height: 22px;
  margin-top: 8px;
  padding: 0 8px;
  border-radius: 6px;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[700]};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
`;

const templateData = {
  id: "PB-001",
  name: "User Access Provisioning",
  changeType: "Standard",
  status: "Active",
  version: "v1.0",
  category: "Access management",
  riskLevel: "Low",
  policyReference: "Change Management Policy v3.2",
  policyUrl: "#",
  // What the requester sees after picking this template.
  requestForm: [
    { name: "Title", value: "", type: "Textbox", isRequired: true },
    { name: "Description", value: "", type: "Text area", isRequired: true },
    { name: "Business justification", value: "", type: "Text area" },
    { name: "Requester", value: "Auto from logged-in user", type: "Textbox" },
    {
      name: "Request date",
      value: "Auto (submission timestamp)",
      type: "Date picker",
    },
    {
      name: "Change ID",
      value: "Auto-generated (CHG-XXXXXX)",
      type: "Textbox",
    },
    {
      name: "Affected systems",
      value:
        "Production service(s), PagerDuty, Status page, Argo CD / deploy pipeline",
      type: "Multi-select",
      isRequired: true,
    },
    { name: "Severity", value: "High", type: "Dropdown" },
    { name: "Hotfix artifact", value: "", type: "URL" },
    {
      name: "Blast radius",
      value:
        "Affects ~3% of active tenants on the EU-west cluster using the v2 mailer pipeline. Read paths and dashboards remain unaffected. No data loss expected; queued messages will retry automatically. Internal tools (admin console, billing) are not impacted.",
      type: "Text area",
    },
    { name: "Rollback plan", value: "", type: "Text area" },
    {
      name: "Customer comms draft",
      value:
        "We're investigating an issue impacting outbound email delivery for a subset of Gmail and Outlook recipients. A fix is being rolled out and we expect full recovery within the next 15 minutes. No customer action is required. We'll post the next update on status.acme.com within 10 minutes.",
      type: "Text area",
    },
    { name: "Test plan", value: "", type: "Text area" },
    { name: "Lead time", value: "72 hours", type: "Text area" },
    { name: "Planned start date", value: "", type: "Date picker" },
    { name: "Planned end date", value: "", type: "Date picker" },
  ] satisfies RequestFormField[],
  approvals: PLAYBOOK_APPROVALS,
  postActions: {
    implementation: DRAFT_TASK_PHASES.Implementation,
    review: DRAFT_TASK_PHASES.Review,
    rollback: DRAFT_TASK_PHASES["Rolled back"],
  },
  updatedDate: "Jun 10, 2026",
  owner: "Vyankatesh P",
};

// Production Hotfix (CHG-HOTFIX-001) has its own specific content — a fast-track
// manual emergency change. Everything here is scoped to that one playbook; all
// other playbooks continue to use the shared templateData above.
const HOTFIX_DETAIL = {
  title: "Production Hotfix Deployment",
  description:
    "Fast-track manual change process for urgent production bugs and patch updates.",
  requestForm: [
    {
      name: "Title",
      value: "Emergency Fix: Auth Service Memory Leak",
      type: "Textbox",
    },
    {
      name: "Description",
      value:
        "Patching memory leak introduced in build v2.4.1 affecting auth tokens",
      type: "Text area",
    },
    {
      name: "Request date",
      value: "Auto-populated timestamp",
      type: "Date picker",
    },
    { name: "Impacted assets", value: "", type: "Multi-select" },
    { name: "Priority", value: "High", type: "Dropdown" },
    { name: "Risk", value: "High", type: "Dropdown" },
    {
      name: "Planned start date",
      value: "Immediate or selected date and time",
      type: "Date picker",
    },
    {
      name: "Planned end date",
      value: "Selected date and time",
      type: "Date picker",
    },
    {
      name: "Hotfix commit URL",
      value: "https://github.com/org/repo/commit/a1b2c3d",
      type: "URL",
    },
  ] satisfies RequestFormField[],
  approvals: {
    subject: "Approval requested: Production Hotfix Deployment",
    description:
      "Review and approve this urgent hotfix. Your sign-off is required before deployment can proceed.",
    steps: [
      {
        title: "Step 1",
        approvers: [
          {
            role: "On-call Engineering Lead",
            hint: "Required for emergency deployments",
          },
          {
            role: "Incident Manager",
            hint: "Required for production incidents",
          },
        ],
      },
    ],
  },
  postActions: {
    implementation: [
      {
        title: "Deploy Patch Package",
        description:
          "Manually apply the hotfix artifact to production servers via the admin portal.",
      },
      {
        title: "Verify System Health",
        description:
          "Check error logs and application metrics to confirm service stability post-patch.",
      },
    ],
    review: [
      {
        title: "Notify Incident Team",
        description:
          "Send an update in the incident Slack channel confirming the fix is deployed.",
      },
      {
        title: "Update Ticket Status",
        description:
          "Attach deployment logs and mark the related change ticket as resolved.",
      },
    ],
    rollback: [
      {
        title: "Revert to Previous Build",
        description:
          "Redeploy the previous stable application build manually from the artifact repository.",
      },
      {
        title: "Confirm Traffic Recovery",
        description:
          "Verify that error rates drop and normal traffic flows on the reverted version.",
      },
    ],
  },
};

// CI/CD Automated Deployment (CHG-MOBILE-001) has its own specific content — a
// fully automated, GitHub-triggered pipeline with no approvals. Scoped to this
// one playbook only.
const MOBILE_DETAIL = {
  title: "CI/CD Automated Deployment - Github",
  description:
    "Automated deployment pipeline triggered via GitHub Pull Requests, using interactive Slack notifications for quick approval and automated execution tracking.",
  requestForm: [
    { name: "Title", value: "(Auto-filled from GitHub PR)", type: "Textbox" },
    {
      name: "Description",
      value: "Auto-generated release notes from GitHub PR #142 for v3.1.0",
      type: "Text area",
    },
    { name: "Requester", value: "@dev_author", type: "Textbox" },
    {
      name: "Request date",
      value: "Auto-populated timestamp",
      type: "Date picker",
    },
    { name: "Impacted assets", value: "Auto-filled", type: "Multi-select" },
    { name: "Repository", value: "Auto-filled", type: "Dropdown" },
    { name: "Priority", value: "Low", type: "Dropdown" },
    { name: "Risk", value: "Low", type: "Dropdown" },
    {
      name: "Planned start date",
      value: "Immediate upon approval",
      type: "Date picker",
    },
  ] satisfies RequestFormField[],
  // No approvals — CHG-MOBILE-001 already sets approvalsRequired: false, so the
  // detail page renders the "No approvals required" alert. Kept for the shared
  // approvalWidgetDraft shape but not shown.
  approvals: {
    subject: "Approval requested: CI/CD Automated Deployment - Github",
    description: "",
    steps: [] as {
      title: string;
      approvers: { role: string; hint: string }[];
    }[],
  },
  // The section reads "Execution Tasks" for this playbook (see isMobile below).
  // Every task is automated. Note the middle phase is "Closure & Validation".
  postActions: {
    implementation: [
      {
        title: "Trigger GitHub Deployment Workflow",
        description:
          "Dispatch the deployment workflow via GitHub REST API for release tag v3.1.0 immediately following Slack approval.",
        isAutomated: true,
      },
    ],
    review: [
      {
        title: "Post Slack success and close ticket",
        description:
          "Post a deployment success message back to the Slack channel and automatically mark the ITSM change ticket as closed.",
        isAutomated: true,
      },
    ],
    rollback: [
      {
        title: "Trigger GitHub Rollback Workflow",
        description:
          "Dispatch the rollback workflow in GitHub upon deployment failure to revert to the last stable build and notify the Slack channel.",
        isAutomated: true,
      },
    ],
  },
};

interface ChangeManagementTemplateDetailProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    prefillMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementTemplateDetail(
  props: ChangeManagementTemplateDetailProps = {},
) {
  return (
    <ThemeProvider>
      <ChangeManagementTemplateDetailContent {...props} />
    </ThemeProvider>
  );
}

function ChangeManagementTemplateDetailContent({
  copilotMessageHandler,
}: ChangeManagementTemplateDetailProps = {}) {
  const isVisionMode = useVisionMode();
  const navigate = useNavigate();
  const location = useLocation();
  const requestFormEdits = useRequestFormEdits();
  const taskEdits = useTaskEdits();
  const approvalEdits = useApprovalEdits();
  const metaEdits = usePlaybookMetaEdits();

  // Extract template ID from URL and look up the matching playbook.
  const urlParts = location.pathname.split("/");
  const urlTemplateId = urlParts[urlParts.length - 1];
  const matchedPlaybook = defaultPlaybooks.find((p) => p.id === urlTemplateId);

  // Shared draft store (copilot edits + publish status) for the CHG-DB-001 demo flow.
  const draft = usePlaybookDraft();
  const isDemoPlaybook = urlTemplateId === "CHG-DB-001";
  // Production Hotfix and CI/CD Automated Deployment each have their own specific
  // content. Only these playbooks diverge from the shared templateData.
  const isHotfix = urlTemplateId === "CHG-HOTFIX-001";
  const isMobile = urlTemplateId === "CHG-MOBILE-001";
  const detail = isHotfix
    ? HOTFIX_DETAIL
    : isMobile
      ? MOBILE_DETAIL
      : templateData;

  // Whatever the copilot has changed sits on top of the template's own fields.
  const requestFormFields = useMemo(
    () => applyFieldEdits(detail.requestForm, requestFormEdits),
    [detail, requestFormEdits],
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<"playbook" | "automation">("playbook");
  const [approvalLayout, setApprovalLayout] =
    useState<ApprovalRequestWidgetLayout>("single");
  const agentsCanEditApprovals = true;

  const hasCopilotChanges =
    isDemoPlaybook &&
    (draft.copilotEditCount > 0 || draft.extraApprovers.length > 0);

  const displayName = isHotfix
    ? HOTFIX_DETAIL.title
    : isMobile
      ? MOBILE_DETAIL.title
      : matchedPlaybook
        ? matchedPlaybook.name
        : templateData.name;
  // CHG-DB-001 is the playbook created via the "Create playbook" copilot flow.
  // It presents as a Draft (with Publish/Cancel footer) until published via the store.
  const rawStatus = isDemoPlaybook
    ? draft.status // 'draft' until Publish, then 'active'
    : matchedPlaybook
      ? matchedPlaybook.status
      : templateData.status;
  const displayStatus =
    rawStatus === "draft"
      ? "Draft"
      : rawStatus === "inactive"
        ? "Inactive"
        : "Active";
  const statusStyle =
    rawStatus === "draft" || rawStatus === "inactive"
      ? { background: PALETTE.grey[100], color: PALETTE.grey[800] }
      : { background: PALETTE.green[100], color: PALETTE.green[700] };
  // Anything the copilot has set wins over the playbook's own value.
  const displayChangeType =
    metaEdits.changeType ??
    (matchedPlaybook ? matchedPlaybook.changeType : templateData.changeType);
  const displayCategory =
    metaEdits.category ??
    (matchedPlaybook ? matchedPlaybook.category : templateData.category);
  const displayRisk =
    metaEdits.riskLevel ??
    (matchedPlaybook ? matchedPlaybook.riskLevel : templateData.riskLevel);
  const displayLastUpdated = matchedPlaybook
    ? matchedPlaybook.lastUpdated
    : templateData.updatedDate;
  // The copilot can turn sign-off on or off; otherwise the playbook decides.
  const noApprovalsRequired =
    approvalEdits.isRequired !== undefined
      ? !approvalEdits.isRequired
      : matchedPlaybook
        ? !matchedPlaybook.approvalsRequired
        : false;
  // Implementation mode varies per playbook: CI/CD Automated Deployment is fully
  // automated, Database Schema Update is hybrid, Production Hotfix is a manual
  // fast-track, everything else is manual.
  const implementationMode =
    isVisionMode && urlTemplateId === "CHG-ACCESS-001"
      ? "Hybrid"
      : urlTemplateId === "CHG-MOBILE-001"
        ? "Automated"
        : urlTemplateId === "CHG-DB-001"
          ? "Hybrid"
          : "Manual";
  const showTaskAutomation = implementationMode !== "Manual";
  // Accent + glyph for the Option D info-strip lead cell (v8/non-vision). All
  // three modes use Flora icons: Manual = person, Automated = gear, Hybrid =
  // half-filled circle.
  const modeAccent = MODE_ACCENTS[implementationMode] ?? MODE_ACCENTS.Manual;
  const modeTint =
    VISION_MODE_TINTS[implementationMode] ?? VISION_MODE_TINTS.Manual;
  const ModeIcon =
    implementationMode === "Automated"
      ? GearIcon
      : implementationMode === "Hybrid"
        ? HybridIcon
        : UserSoloIcon;
  // Fully automated CI/CD playbook reframes the post-approval section.
  const isExecutionTasks = isMobile;

  // Merge any copilot-added approvers (from the shared draft store) into the steps.
  const draftSteps = detail.approvals.steps.map((step, i) => {
    if (!isDemoPlaybook) return step;
    const added = draft.extraApprovers
      .filter((a) => a.step === i + 1)
      .map((a) => ({ role: a.role, hint: "Added via copilot" }));
    return added.length
      ? { ...step, approvers: [...step.approvers, ...added] }
      : step;
  });
  // Then the copilot's own approver changes, which apply to any playbook.
  const approvalSteps = applyApprovalEdits(draftSteps, approvalEdits);
  const approvalWidgetDraft: ApprovalDraft = {
    approvers: approvalSteps.flatMap((step) =>
      step.approvers.map((approver) => ({
        name: approver.role,
        isGroup: false,
      })),
    ),
    steps: approvalSteps.map((step, index) => ({
      id: `step-${index + 1}`,
      approvers: step.approvers.map((approver) => ({
        name: approver.role,
        isGroup: false,
      })),
    })),
    subject: approvalEdits.subject ?? detail.approvals.subject,
    description: (
      approvalEdits.description ?? detail.approvals.description
    ).replace(/^Description:\s*/, ""),
  };

  const handleBack = () => {
    navigate(`${getAdminBasePath(location.pathname)}/change-process/templates`);
  };

  const handleEdit = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(`Edit the "${displayName}" playbook`);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsSaved(false);
  };

  const handleSaveChanges = () => {
    setIsSaved(true);
  };

  const handlePublishChanges = () => {
    setIsPublishModalOpen(false);
    setIsEditing(false);
    setIsSaved(false);
    if (isDemoPlaybook) {
      // Move the draft into the Active group in the list and navigate there.
      publishDraft();
      navigate(
        `${location.pathname.split("/change-process")[0]}/change-process/templates`,
      );
    }
  };

  const handleClone = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(
        `Create a copy of the "${templateData.name}" playbook`,
      );
    }
  };

  // Sends the prompt straight away, matching the header edit button, so the
  // copilot answers with the section already in scope.
  const handleSectionCopilot = (prompt: string) => {
    if (!copilotMessageHandler) return;

    copilotMessageHandler.openCopilot();
    copilotMessageHandler.sendMessage(prompt);
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case "low":
        return "green";
      case "medium":
        return "yellow";
      case "high":
        return "red";
      default:
        return "grey";
    }
  };

  return (
    <ContentWrapper>
      <ScrollArea>
        <PageWrapper>
          {/* Breadcrumbs */}
          <BreadcrumbSection>
            <Breadcrumb>
              <span>IT Service Management</span>
              <span>Change management</span>
              <Anchor onClick={handleBack}>Change playbooks</Anchor>
              <span>{displayName}</span>
            </Breadcrumb>
          </BreadcrumbSection>

          {/* Title + status */}
          <PageTitleRow>
            <PageTitle>{displayName}</PageTitle>
            <Tag
              size="medium"
              hue={rawStatus === "active" ? "green" : undefined}
            >
              <span>{displayStatus}</span>
            </Tag>
            {rawStatus === "draft" ? (
              isVisionMode ? (
                <CopilotPillButton
                  onClick={handleEdit}
                  onMouseMove={handleCopilotGlowMouseMove}
                >
                  <SparkleIcon aria-hidden="true" />
                  <span>Edit with admin copilot</span>
                </CopilotPillButton>
              ) : (
                <Button
                  onClick={handleEdit}
                  style={{
                    marginLeft: "auto",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <SparkleIcon style={{ width: 16, height: 16 }} />
                  Edit with admin copilot
                </Button>
              )
            ) : (
              <Button onClick={handleClone} style={{ marginLeft: "auto" }}>
                Create copy
              </Button>
            )}
          </PageTitleRow>
          <PageDescription>
            {isHotfix
              ? HOTFIX_DETAIL.description
              : isMobile
                ? MOBILE_DETAIL.description
                : "Select this playbook to request standard user access provisioning. It includes predefined access details, blast radius tracking, and required lead times."}
          </PageDescription>
          {/* Implementation mode leads the info strip below. The meta line
              carries only the last-updated details (both vision and v8). */}
          {isVisionMode ? (
            <VisionMetaRow>
              <VisionMetaText>
                Last updated at {displayLastUpdated} · Modified by{" "}
                {templateData.owner}
              </VisionMetaText>
            </VisionMetaRow>
          ) : (
            <MetaText style={{ marginBottom: 24 }}>
              Last updated at {displayLastUpdated} · Modified by{" "}
              {templateData.owner}
            </MetaText>
          )}

          <DetailTabRow>
            <DetailTab
              type="button"
              $active={detailTab === "playbook"}
              onClick={() => setDetailTab("playbook")}
            >
              Playbook
            </DetailTab>
            <DetailTab
              type="button"
              $active={detailTab === "automation"}
              onClick={() => setDetailTab("automation")}
            >
              Automation
            </DetailTab>
          </DetailTabRow>

          {detailTab === "automation" ? (
            <PlaybookAutomationTab
              phases={[
                {
                  label: "Implementation",
                  tasks: applyTaskEdits(
                    "Implementation",
                    detail.postActions.implementation,
                    taskEdits,
                  ),
                },
                {
                  label: "Review",
                  tasks: applyTaskEdits(
                    "Review",
                    detail.postActions.review,
                    taskEdits,
                  ),
                },
                {
                  label: "Rollback",
                  tasks: applyTaskEdits(
                    "Rollback",
                    detail.postActions.rollback,
                    taskEdits,
                  ),
                },
              ]}
            />
          ) : (
          <>
          {/* Info strip. Vision states the implementation the same way the
              facts beside it are stated, on a tint of its own mode's hue; v8
              leads with the Option D accent-barred mode cell. */}
          <InfoStrip $hasLead>
            {isVisionMode ? (
              <ModeTintCell $surface={modeTint.surface}>
                <InfoLabel>Implementation mode</InfoLabel>
                <div>
                  <Tag size="medium" hue={modeTint.tag}>
                    <ImplModeTagContent>
                      {implementationMode === "Automated" ? (
                        <SparkleSingleIcon aria-hidden="true" />
                      ) : implementationMode === "Hybrid" ? (
                        <SparkleSingleStrokeIcon aria-hidden="true" />
                      ) : (
                        <FeatherWritingIcon aria-hidden="true" />
                      )}
                      {implementationMode}
                    </ImplModeTagContent>
                  </Tag>
                </div>
              </ModeTintCell>
            ) : (
              <ModeLeadCell $accent={modeAccent.accent} $soft={modeAccent.soft}>
                <InfoLabel>Implementation mode</InfoLabel>
                <InfoValue>
                  <ModeValue $accent={modeAccent.accent}>
                    <ModeIcon aria-hidden="true" />
                    {implementationMode}
                  </ModeValue>
                </InfoValue>
              </ModeLeadCell>
            )}
            <InfoItem>
              <InfoLabel>ID</InfoLabel>
              <InfoValue>{templateData.id}</InfoValue>
            </InfoItem>
            <CopilotTargetable
              target={{ id: "meta-category", label: "Category" }}
            >
              <InfoItem>
                <InfoLabel>Category</InfoLabel>
                <InfoValue>{displayCategory}</InfoValue>
              </InfoItem>
            </CopilotTargetable>
            <CopilotTargetable
              target={{ id: "meta-change-type", label: "Change type" }}
            >
              <InfoItem>
                <InfoLabel>Change type</InfoLabel>
                <div>
                  <ChangeTypeLabel type={displayChangeType} />
                </div>
              </InfoItem>
            </CopilotTargetable>
            <CopilotTargetable target={{ id: "meta-risk", label: "Risk" }}>
              <InfoItem>
                <InfoLabel>Risk</InfoLabel>
                <div>
                  <RiskPill level={displayRisk} />
                </div>
              </InfoItem>
            </CopilotTargetable>
            <InfoItem>
              <InfoLabel>Linked policy</InfoLabel>
              <PolicyLink href={templateData.policyUrl} isExternal>
                {templateData.policyReference}
              </PolicyLink>
            </InfoItem>
          </InfoStrip>

          {/* Request form */}
          <CopilotTargetable
            target={{ id: "request-form", label: "Request form" }}
          >
            <SectionHeader>
              <SectionHeaderCopy>
                <SectionTitle>Request form</SectionTitle>
                <SectionDesc>
                  What the requester sees after picking this template.
                </SectionDesc>
              </SectionHeaderCopy>
              {isVisionMode && (
                <SectionCopilotAction
                  label="Edit request form with admin copilot"
                  disabled={!copilotMessageHandler}
                  onClick={() =>
                    handleSectionCopilot(
                      `Edit the request form for the ${displayName} playbook`,
                    )
                  }
                />
              )}
            </SectionHeader>
          </CopilotTargetable>
          {/* Split two-column request form for every playbook. requestFormFields
              resolves per-playbook, so each playbook keeps its own field set
              (e.g. Production Hotfix shows only its fewer fields). */}
          <RequestFormFieldTableSplit fields={requestFormFields} />

          {/* Approvals */}
          <CopilotTargetable
            target={{ id: "approvals", label: "Approvals" }}
          >
            <SectionHeader>
              <SectionHeaderCopy>
                <SectionTitle>Approvals</SectionTitle>
                <SectionDesc>
                  Who must approve before implementation.
                </SectionDesc>
              </SectionHeaderCopy>
              {isVisionMode && (
                <SectionCopilotAction
                  label="Edit approvals with admin copilot"
                  disabled={!copilotMessageHandler}
                  onClick={() =>
                    handleSectionCopilot(
                      `Edit approvals for the ${displayName} playbook`,
                    )
                  }
                />
              )}
            </SectionHeader>
          </CopilotTargetable>
          {/* The approvers themselves are the obvious thing to point at, so
              they carry the same target as the section heading above. */}
          <CopilotTargetable target={{ id: "approvals", label: "Approvals" }}>
            <ApprovalsRegion>
              {noApprovalsRequired ? (
                <Alert type="info">
                  <Alert.Title>No approvals required</Alert.Title>
                  This playbook is pre-approved. Changes submitted using this
                  template do not require sign-off from any approver and will
                  move directly to the implementation stage.
                </Alert>
              ) : (
                <ApprovalRequestWidget
                  approvalDraft={approvalWidgetDraft}
                  layout={approvalLayout}
                  onLayoutChange={setApprovalLayout}
                  hideHeader
                  agentsCanEdit={agentsCanEditApprovals}
                />
              )}
            </ApprovalsRegion>
          </CopilotTargetable>

          {/* Post-approval actions */}
          <SectionHeader>
            <SectionHeaderCopy>
              <SectionTitle>
                {isExecutionTasks
                  ? "Execution tasks"
                  : noApprovalsRequired
                    ? "Implementation"
                    : "Post-approval actions"}
              </SectionTitle>
              <SectionDesc>
                {showTaskAutomation
                  ? implementationMode === "Automated"
                    ? noApprovalsRequired
                      ? "Automated tasks for implementation — happy path, rollback, and wrap-up."
                      : "Automated tasks that trigger after approval — happy path, rollback, and wrap-up."
                    : noApprovalsRequired
                      ? "Manual and automated tasks for implementation — happy path, rollback, and wrap-up."
                      : "Manual and automated tasks that trigger after approval — happy path, rollback, and wrap-up."
                  : noApprovalsRequired
                    ? "Manual tasks for implementation — happy path, rollback, and wrap-up."
                    : "Manual tasks that trigger after approval — happy path, rollback, and wrap-up."}
              </SectionDesc>
            </SectionHeaderCopy>
          </SectionHeader>
          <PostActionsContainer>
            <PostActionsGrid>
              {[
                {
                  label: "Implementation",
                  displayLabel: "Implementation",
                  statusKey: "Implementation",
                  tasks: detail.postActions.implementation,
                },
                {
                  label: "Review",
                  // The fully automated CI/CD playbook reframes this phase.
                  displayLabel: isMobile ? "Closure and validation" : "Review",
                  statusKey: "Review",
                  tasks: detail.postActions.review,
                },
                {
                  label: "Rollback",
                  displayLabel: "Rollback",
                  statusKey: "Rolled back",
                  tasks: detail.postActions.rollback,
                },
              ].map((phase) => {
                const colors = getStageTagColors(phase.statusKey);
                const tasks = applyTaskEdits(
                  phase.label,
                  phase.tasks,
                  taskEdits,
                );
                return (
                  <CopilotTargetable
                    key={phase.label}
                    target={{
                      id: `phase-${phase.label}`,
                      label: `${phase.label} phase`,
                    }}
                  >
                    <PostCol>
                    <PostColHeader>
                      <PhaseBadge $bg={colors.background} $fg={colors.color}>
                        {phase.displayLabel}
                      </PhaseBadge>
                      <PhaseCount>
                        {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
                      </PhaseCount>
                      {isVisionMode && (
                        <PostColCopilotAction>
                          <SectionCopilotAction
                            isCompact
                            label={`Edit ${phase.label} phase with admin copilot`}
                            disabled={!copilotMessageHandler}
                            onClick={() =>
                              handleSectionCopilot(
                                `Edit tasks in the ${phase.label} phase for the ${displayName} playbook`,
                              )
                            }
                          />
                        </PostColCopilotAction>
                      )}
                    </PostColHeader>
                    {tasks.map((task, index) => (
                      <CopilotTargetable
                        key={task.key}
                        target={{
                          id: `task-${phase.label}|${task.key}`,
                          label: `“${task.title}” task`,
                        }}
                      >
                        <NumberedItem>
                          <PlaybookTaskNumber number={index + 1} />
                          <TaskBody>
                            <ItemText>{task.title}</ItemText>
                            <ItemDescription>
                              <InstructionParserText text={task.description} />
                            </ItemDescription>
                            {implementationMode === "Hybrid" &&
                              task.isAutomated === true && (
                                <AutomatedTaskTag>Automated</AutomatedTaskTag>
                              )}
                          </TaskBody>
                        </NumberedItem>
                      </CopilotTargetable>
                    ))}
                    </PostCol>
                  </CopilotTargetable>
                );
              })}
            </PostActionsGrid>
          </PostActionsContainer>
          </>
          )}
        </PageWrapper>
      </ScrollArea>

      {rawStatus === "draft" ? (
        <ActionFooter>
          {hasCopilotChanges && (
            <FooterInfo>
              <InfoIcon aria-hidden="true" />
              <SM style={{ margin: 0 }}>
                Changes saved to this draft. Ask admin copilot to undo them.
              </SM>
            </FooterInfo>
          )}
          <Button isBasic onClick={handleCancel}>
            Cancel
          </Button>
          <Button isPrimary onClick={() => setIsPublishModalOpen(true)}>
            Publish
          </Button>
        </ActionFooter>
      ) : isEditing ? (
        <ActionFooter>
          <Button isBasic onClick={handleCancel}>
            Cancel
          </Button>
          {isSaved ? (
            <Button isPrimary onClick={() => setIsPublishModalOpen(true)}>
              Publish changes
            </Button>
          ) : (
            <Button isPrimary onClick={handleSaveChanges}>
              Save changes
            </Button>
          )}
        </ActionFooter>
      ) : null}

      {isPublishModalOpen && (
        <Modal onClose={() => setIsPublishModalOpen(false)}>
          <Modal.Header>Publish</Modal.Header>
          <Modal.Body>
            Once you publish this playbook, you can't edit it.
          </Modal.Body>
          <Modal.Footer>
            <Modal.FooterItem>
              <Button isBasic onClick={() => setIsPublishModalOpen(false)}>
                Cancel
              </Button>
            </Modal.FooterItem>
            <Modal.FooterItem>
              <Button isPrimary onClick={handlePublishChanges}>
                Publish
              </Button>
            </Modal.FooterItem>
          </Modal.Footer>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}
    </ContentWrapper>
  );
}
