import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";

import {
  Accordion,
  Alert,
  Anchor,
  Avatar,
  Breadcrumb,
  Button,
  Field,
  File,
  FileList,
  FileUpload,
  IconButton,
  LG,
  MD,
  PALETTE,
  Progress,
  SM,
  Stepper,
  Tabs,
  Tag,
  Textarea,
  Well,
  XXL,
  getColor,
} from "@zendesk-ui/react-components";

import CircleIcon from "@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react";
// No Flora equivalent yet — Garden fallbacks (per flora-check). Flora only ships
// nav-style 20px fills (cloud-arrow-down-fill, magnifying-glass-fill); these are
// 16px content-area affordances, so Garden stroke icons are correct here.
import DownloadIcon from "@zendeskgarden/svg-icons/src/16/download-stroke.svg?react";
import EyeIcon from "@zendeskgarden/svg-icons/src/16/eye-stroke.svg?react";
import ArrowLeftIcon from "@zendeskgarden/svg-icons/src/16/arrow-left-stroke.svg?react";
import FileDocumentIcon from "@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react";
import ReloadIcon from "@zendeskgarden/svg-icons/src/16/reload-stroke.svg?react";
import CommentBubbleIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-conversation-stroke.svg?react";
import ClipboardListIcon from "@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react";
import CheckCircleIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import NewWindowIcon from "@zendesk-ui/assets/icons/20px/external-link-fill.svg?react";
const AISummaryIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g fill="currentColor">
      <path
        fillRule="evenodd"
        d="M1.334 5.833c0 .276.298.5.667.5h12c.368 0 .666-.224.666-.5s-.298-.5-.666-.5H2c-.369 0-.667.224-.667.5Zm0-4c0 .276.298.5.667.5h12c.368 0 .666-.224.666-.5s-.298-.5-.666-.5H2c-.369 0-.667.224-.667.5Zm0 8c0 .277.298.5.667.5h7.42c.44-.186.786-.548.95-1h-8.37c-.369 0-.667.224-.667.5Zm5.978 3.501c.133.288.335.546.607.74-.113.155-.333.26-.585.26H2.001c-.369 0-.667-.224-.667-.5s.298-.5.667-.5h5.31Zm4.89-4c-.06.354-.173.69-.33 1h1.164a3.492 3.492 0 0 1-.331-1h-.502Z"
        clipRule="evenodd"
      ></path>
      <path d="M12.231 9.09c.026-.262.41-.262.436 0a3.506 3.506 0 0 0 3.14 3.141c.263.026.263.41 0 .436a3.506 3.506 0 0 0-3.14 3.14c-.026.263-.41.263-.436 0a3.506 3.506 0 0 0-3.14-3.14c-.263-.026-.263-.41 0-.436a3.506 3.506 0 0 0 3.14-3.14Z"></path>
    </g>
  </svg>
);

const TicketLinkIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.3069 2.61506C11.4544 2.79082 11.4634 3.04472 11.3286 3.23042C11.2035 3.40306 11.0958 3.72372 11.0993 4.10108C11.1027 4.47071 11.2122 4.83572 11.4434 5.11133C11.6747 5.38695 12.0152 5.55815 12.3786 5.62569C12.7496 5.69459 13.0841 5.64429 13.2758 5.551C13.4821 5.45055 13.7306 5.50348 13.8781 5.67924L15.1636 7.21133C15.3411 7.42287 15.3136 7.73824 15.102 7.91574L6.67553 14.9864C6.46399 15.1639 6.14861 15.1363 5.97111 14.9248L4.68554 13.3927C4.53806 13.2169 4.52908 12.963 4.66382 12.7773C4.78899 12.6047 4.89661 12.284 4.89318 11.9067C4.88978 11.537 4.7803 11.172 4.54903 10.8964C4.31776 10.6208 3.9773 10.4496 3.61388 10.3821C3.24285 10.3132 2.90838 10.3635 2.71662 10.4568C2.51035 10.5572 2.26186 10.5043 2.11439 10.3285L0.828812 8.79643C0.651311 8.58489 0.678903 8.26951 0.89044 8.09201L9.31693 1.02134C9.52847 0.843844 9.84384 0.871436 10.0213 1.08297L11.3069 2.61506ZM4.60264 6.28251L5.2492 7.05304C5.42627 7.26447 5.39869 7.58001 5.18757 7.75746C4.97615 7.93485 4.66071 7.90703 4.48315 7.69583L3.84036 6.92978C3.83921 6.92841 3.83848 6.92606 3.83735 6.92467L1.91625 8.53666L2.6601 9.42315C3.01323 9.3358 3.41283 9.32854 3.79686 9.39991C4.33554 9.50006 4.90361 9.76327 5.31507 10.2536C5.72654 10.744 5.88711 11.3491 5.89219 11.897C5.89579 12.2876 5.81925 12.6799 5.67191 13.0125L6.41576 13.899L8.33611 12.2876L7.69709 11.5261C7.51959 11.3145 7.54718 10.9991 7.75872 10.8216C7.97025 10.6444 8.28572 10.6718 8.46313 10.8833L9.10216 11.6448L14.0762 7.47109L13.3324 6.58461C12.9792 6.67196 12.5796 6.67921 12.1956 6.60785C11.6569 6.5077 11.0888 6.24448 10.6774 5.75412C10.2659 5.26376 10.1054 4.65861 10.1003 4.11072C10.0967 3.72014 10.1732 3.32786 10.3205 2.99527L9.57669 2.10878L4.60264 6.28251ZM7.49895 9.7342C7.67602 9.94563 7.64845 10.2612 7.43732 10.4386C7.22591 10.616 6.91047 10.5882 6.73291 10.377L5.44733 8.8449C5.26983 8.63336 5.29742 8.31798 5.50896 8.14048C5.7205 7.96328 6.03597 7.99068 6.21338 8.20211L7.49895 9.7342ZM10.8229 8.25049C11 8.46191 10.9724 8.77745 10.7613 8.9549C10.5499 9.1323 10.2344 9.10447 10.0569 8.89327L7.4857 5.82909C7.3082 5.61756 7.33579 5.30218 7.54733 5.12468C7.75886 4.94748 8.07433 4.97488 8.25175 5.18631L10.8229 8.25049Z"
      fill="currentColor"
    />
  </svg>
);

import ProgressionTimeline from "./ProgressionTimeline";
import AuditLog from "./AuditLog";
import { DRAFT_TASK_PHASES } from "./draftTaskPhases";
import type { Task, Comment, Stage } from "./TicketView";
import { STAGE_LABELS } from "./TicketView";
import ApprovalSummary from "./ApprovalSummary";
import LinkedResourcesPanel, { LINKED_ITEMS } from "./LinkedResourcesPanel";
import AttachmentTileGrid from "./AttachmentTileGrid";
import { DEFAULT_ATTACHMENT_TILES } from "./attachmentTileData";
import {
  ApprovalRequestWidget,
  ApprovalRequestsWidget,
  ScheduleWidget,
  TasksWidget,
} from "./WorkflowWidgets";
import { DraftTaskPlanWidget } from "./DraftTaskPlanWidget";
import ScheduleWindowTimeline, {
  type ScheduleTimelineVariant,
} from "../ScheduleWindowTimeline";
import { MOCK_APPROVALS } from "./approvalsData";
import type { ApprovalDraft } from "./ApprovalRequestsList";
import ApproverTag from "../ApproverTag";
import { formatPlanned } from "../scheduleConflicts";
// The set of file icons Flora's <File> knows how to render.
type AttachmentType =
  | "image"
  | "pdf"
  | "document"
  | "zip"
  | "spreadsheet"
  | "presentation"
  | "generic";

interface ManagedAttachment {
  name: string;
  type: AttachmentType;
  addedAtStage?: Stage;
}

// Map a filename extension to a Flora file icon type.
const fileTypeFromName = (name: string): AttachmentType => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"].includes(ext))
    return "image";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx", "txt", "rtf", "md"].includes(ext)) return "document";
  if (["zip", "rar", "7z", "gz", "tar"].includes(ext)) return "zip";
  if (["xls", "xlsx", "csv"].includes(ext)) return "spreadsheet";
  if (["ppt", "pptx", "key"].includes(ext)) return "presentation";
  return "generic";
};

// How a given attachment renders inside the preview surface. Text/code and
// documents show the same document viewer we use for policy files; images show
// a rendered thumbnail; everything else (archives, binaries) is download-only.
type PreviewKind = "text" | "image" | "none";

const CODE_TEXT_EXTS = [
  "js",
  "ts",
  "tsx",
  "jsx",
  "json",
  "css",
  "scss",
  "html",
  "xml",
  "yml",
  "yaml",
  "md",
  "txt",
  "log",
  "sh",
  "sql",
  "csv",
];

const attachmentPreviewKind = (name: string): PreviewKind => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"].includes(ext))
    return "image";
  if (ext === "pdf" || ["doc", "docx", "rtf"].includes(ext)) return "text";
  if (CODE_TEXT_EXTS.includes(ext)) return "text";
  return "none";
};

// Grey document surface holding the file's rendered content, shared by the
// full-screen attachment preview.
const PreviewSurface = styled.div`
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
  padding: 32px;
  min-height: 320px;
  max-height: 56vh;
  overflow: auto;
`;

// Faux document lines — a rendered-preview stand-in for the mock file's body.
const PreviewLine = styled.div<{ $w: string }>`
  height: 12px;
  border-radius: 4px;
  background: ${PALETTE.grey[300]};
  width: ${(p) => p.$w};
  margin-bottom: 14px;
`;

const PreviewImageFrame = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 260px;
  color: ${PALETTE.grey[600]};

  svg {
    width: 48px;
    height: 48px;
  }
`;

const PreviewEmpty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 260px;
  text-align: center;
  color: ${PALETTE.grey[700]};
`;

const PREVIEW_LINE_WIDTHS = [
  "60%",
  "92%",
  "84%",
  "96%",
  "72%",
  "88%",
  "40%",
  "90%",
  "80%",
  "94%",
  "66%",
];

// Full-screen attachment preview — mirrors the policy document viewer
// (PolicyDocumentView): a breadcrumb, a titled header with a Download action,
// and a document card holding the rendered file. Rendered as a fixed overlay so
// it takes over the whole view, with a Back affordance to return to the ticket.
const PreviewFullScreen = styled.div`
  position: fixed;
  inset: 0;
  z-index: 400;
  background: ${PALETTE.white};
  overflow-y: auto;
`;

const PreviewPageWrapper = styled.div`
  padding: 32px 40px;
  max-width: 1200px;
  margin: 0 auto;
`;

const PreviewBreadcrumbSection = styled.div`
  margin-bottom: 16px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PreviewPageHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
`;

const PreviewTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

const PreviewTitleIconWrap = styled.div`
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.blue[100]};
  border-radius: 4px;
  flex-shrink: 0;
`;

const PreviewPageTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const PreviewDocumentCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 32px 40px;
`;

const FullHeightTabs = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;

  > div {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
`;

const WorkspaceContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

/* Row that holds the whole workspace (header + tabs + content) and the comments
   column side by side, so opening comments pushes everything, not just the body. */
const WorkspaceBody = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const MainStack = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 0;
`;

/* Comments live in a right-side column (opened from the apps dock) rather than a
   tab — it sits beside the workspace like the other context panels, with its own
   header + close. */
const CommentsColumn = styled.div`
  width: 360px;
  max-width: 100%;
  flex-shrink: 0;
  background: #ffffff;
  border-left: 1px solid #d8dcde;
  display: flex;
  flex-direction: column;
  min-height: 0;
`;

const CommentsDrawerHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 24px 20px;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  background: #ffffff;
  z-index: 5;
`;

const CommentsEmpty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 56px 24px;
`;

const CommentsEmptyIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[600]};
  margin-bottom: 16px;

  svg {
    width: 22px;
    height: 22px;
  }
`;

const CommentsEmptyTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const CommentsEmptyText = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[600]};
  max-width: 320px;
`;

const TabsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const TabListContainer = styled.div`
  padding: 0 20px;
  background: white;
  border-bottom: 1px solid #d8dcde;

  [role="tablist"] {
    margin-bottom: -1px;
  }
`;

const TabLabel = styled.span`
  display: inline-flex;
  align-items: center;
`;

const SummarySection = styled.div`
  padding: 0 20px 16px 20px;
  background: white;
`;

/* AI summary shown on demand — a light callout with just the "AI GENERATED" tag
   on top and the summary text (no title, icon, or divider). */
const SummaryCallout = styled.div`
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
  padding: 16px 20px;
`;

const SummaryParagraph = styled(MD)`
  color: ${PALETTE.grey[800]};
  line-height: 22px;
  margin: 12px 0 0 0;
`;

const SummaryTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SummarySkeletons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`;

// Shimmer skeleton lines for the summary's "generating" state.
const summaryShimmer = keyframes`
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
`;

const SummarySkeletonLine = styled.div<{ $w: string }>`
  height: 12px;
  width: ${(p) => p.$w};
  border-radius: 4px;
  background: linear-gradient(
    90deg,
    ${PALETTE.grey[200]} 25%,
    ${PALETTE.grey[300]} 50%,
    ${PALETTE.grey[200]} 75%
  );
  background-size: 200% 100%;
  animation: ${summaryShimmer} 1.4s ease-in-out infinite;
`;

// AI summary callout: shows skeletons while "generating", then the text. The
// refresh button re-generates (skeletons again). Mounting = the user opened it.
function AiSummary() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  const regenerate = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1200);
  };

  return (
    <SummaryCallout>
      <SummaryTopRow>
        <Tag hue={PALETTE.grey[200]}>
          <span style={{ color: PALETTE.grey[700], fontWeight: 600 }}>
            AI GENERATED
          </span>
        </Tag>
        <IconButton
          aria-label="Regenerate summary"
          size="small"
          isBasic
          isPill={false}
          onClick={regenerate}
        >
          <ReloadIcon />
        </IconButton>
      </SummaryTopRow>
      {loading ? (
        <SummarySkeletons aria-label="Generating summary">
          <SummarySkeletonLine $w="100%" />
          <SummarySkeletonLine $w="96%" />
          <SummarySkeletonLine $w="90%" />
          <SummarySkeletonLine $w="58%" />
        </SummarySkeletons>
      ) : (
        <SummaryParagraph>
          This change upgrades the authentication system from OAuth 1.0 to OAuth
          2.0, affecting the API Gateway, Auth Service, and Load Balancer. The
          deployment is scheduled during an off-peak maintenance window with
          zero downtime using dual-mode operation. Security team approval is
          pending, and all pre-deployment testing has been completed
          successfully in staging.
        </SummaryParagraph>
      )}
    </SummaryCallout>
  );
}

const TabsContainer = styled.div`
  padding: 24px;
  max-width: 900px;
`;

const TabContent = styled.div`
  padding: 20px 0;
  padding-bottom: 40px;
`;

const CardSection = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const DraftOverviewStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  & > * {
    min-width: 0;
  }
`;

// Linked resources (2/3) + Schedule (1/3) share this row, below the full-width
// Tasks card; the flex-basis lets them stack when the row gets too narrow.
const TaskScheduleRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: stretch;
  margin-bottom: 24px;
`;

const TasksCol = styled.div`
  flex: 1 1 320px;
  min-width: 0;
  display: flex;
  flex-direction: column;

  & > * {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  & > * > * {
    flex: 1;
  }
`;

const SectionDivider = styled.div`
  border-top: 1px solid ${PALETTE.grey[300]};
  margin-bottom: 24px;
`;

const SectionHeader = styled.div`
  margin-bottom: 24px;
`;

const ReviewSectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const ReviewSectionSubtitle = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const ContentRow = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const Label = styled(SM)`
  color: ${PALETTE.grey[700]};
  min-width: 140px;
  flex-shrink: 0;
`;

const Value = styled(MD)`
  color: ${PALETTE.grey[900]};
  flex: 1;
`;

const PanelContent = styled.div``;

const InfoRow = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const InfoLabel = styled.div`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
  width: 92px;
  flex-shrink: 0;
`;

const InfoValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  flex: 1;
`;

const StyledWell = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
`;

// Clickable well used for the prototype full/empty preview toggle on the
// Tasks and Linked resources cards.
const ToggleableWell = styled(StyledWell)`
  cursor: pointer;
  display: flex;
  flex-direction: column;
`;

// Header row (title + "View all") shared by the full and empty states of the
// Tasks and Linked resources cards.
const WellHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

// Empty-state layout inside a well — mirrors the side-panel empty states.
const WellEmpty = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 24px;
`;

const WellEmptyIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[600]};
  margin-bottom: 16px;

  svg {
    width: 22px;
    height: 22px;
  }
`;

const WellEmptyTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const WellEmptyText = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[600]};
  max-width: 320px;
`;

// Status "header" area: a full-bleed neutral grey gradient that wraps any
// terminal-state banner plus the stage stepper, with a divider line below. It
// bleeds up to just under the tabs (canceling TabContent's 20px + the
// TabsContainer's 24px top padding) and out to the panel's side edges. Every
// stage uses the same grey gradient, and the stepper keeps Garden's default
// step colors (no per-status tinting).
const StageHeader = styled.div`
  /* Full-width band: the gradient + bottom divider span the whole panel. The
     inner wrapper keeps the stepper aligned to the content column below. Pull up
     by TabContent's 20px top padding so the band tucks under the tabs. */
  margin: -20px 0 0;
  padding: 32px 0 20px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  color: ${PALETTE.grey[900]};
  background: linear-gradient(
    180deg,
    ${PALETTE.grey[100]} 0%,
    ${PALETTE.white} 100%
  );

  /* White glow behind every circle for contrast against the gradient tint. */
  [data-garden-id="accordions.step_icon"] {
    box-shadow: 0 0 16px 8px ${PALETTE.white};
  }
`;

// Constrains the header's banner + stepper to the same column as the content
// below (TabsContainer: max-width 900, 24px side padding), so the steps stay
// aligned even though the gradient band is full width.
const StageHeaderInner = styled.div`
  max-width: 900px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  /* Flora spacing between a terminal-state banner and the stepper. */
  gap: ${(p) => p.theme.space.lg};
`;

const RequiredIndicator = styled.span`
  margin-left: 4px;
`;

const StyledAttachmentUpload = styled(FileUpload)`
  cursor: pointer;
  margin-top: 8px;

  input[type="file"] {
    width: 0.1px;
    height: 0.1px;
    opacity: 0;
    overflow: hidden;
    position: absolute;
    z-index: -1;
  }
`;

const AttachmentUploadControls = styled.div<{ $afterTiles?: boolean }>`
  margin-top: ${(p) => (p.$afterTiles ? p.theme.space.md : 0)};
`;

const PlanField = styled.div`
  margin-bottom: 20px;

  &:last-of-type {
    margin-bottom: 0;
  }
`;

/* Read-only rendering of a plan once the change has left Draft. */
const PlanReadItem = styled.div`
  margin-bottom: 20px;

  &:last-of-type {
    margin-bottom: 0;
  }
`;

const PlanReadLabel = styled.div`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  margin-bottom: 4px;
`;

const PlanReadValue = styled.div`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 20px;
  white-space: pre-wrap;
`;

/* Risk assessment + Schedule date side by side in one row, two equal
   columns. Wraps to a single column if there isn't room for both. */
const TwoColCards = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: stretch;

  & > * {
    min-width: 220px;
  }

  /* First column ~2/3, second column ~1/3. */
  & > *:first-child {
    flex: 2 1 320px;
  }
  & > *:last-child {
    flex: 1 1 200px;
  }
`;

const CommentContainer = styled.div`
  display: flex;
  gap: 12px;
  position: relative;
`;

const CommentsList = styled.div<{
  $visibleCount: number;
  $showUnreadMarker: boolean;
}>`
  display: flex;
  flex-direction: column;
  gap: 24px;

  & > :nth-child(n + ${(p) => p.$visibleCount + 1}) {
    display: none;
  }

  ${(p) =>
    p.$showUnreadMarker &&
    `
      & > :nth-child(${p.$visibleCount})
        > div:nth-child(2)
        > div:first-child
        > [data-garden-id="typography.font"]:last-child {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      & > :nth-child(${p.$visibleCount})
        > div:nth-child(2)
        > div:first-child
        > [data-garden-id="typography.font"]:last-child::after {
        content: "";
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: ${PALETTE.red[600]};
        flex-shrink: 0;
      }
    `}
`;

const COMMENT_COUNT_BY_STAGE: Record<Stage, number> = {
  Draft: 0,
  Approvals: 4,
  Scheduled: 6,
  Implementation: 9,
  Review: 12,
  Closed: 14,
};

const CommentMetaEnd = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const ApproverCommentDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${PALETTE.red[600]};
  flex-shrink: 0;
`;

// "Approver" chip on a comment — opens the related approval thread.
const ApproverBadge = styled(Button).attrs({ isBasic: true, isPill: false })`
  display: inline-flex;
  align-items: center;
  gap: ${(p) => p.theme.space.xs};
  width: auto;
  min-width: 0;
  height: auto;
  border: none;
  padding: 0;
  margin-bottom: ${(p) => p.theme.space.xs};
`;

const ApproverRoleTag = styled(Tag)`
  && {
    background: ${(p) =>
      getColor({ theme: p.theme, variable: "background.subtle" })};
    border-color: ${(p) =>
      getColor({ theme: p.theme, variable: "border.default" })};
    color: ${(p) =>
      getColor({ theme: p.theme, variable: "foreground.default" })};
  }
`;

const ViewApprovalLink = styled(SM)`
  margin: 0;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.primary" })};
  white-space: nowrap;
`;

const ValidationGrid = styled.div`
  display: grid;
  gap: 20px;
`;

const ValidationCard = styled(StyledWell)`
  padding: 20px;
`;

const ValidationRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &:last-child {
    border-bottom: none;
  }
`;

const ValidationLabel = styled(MD)`
  font-weight: 600;
`;

const ValidationValue = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CodeLink = styled.a`
  color: ${PALETTE.blue[600]};
  text-decoration: none;
  font-family: monospace;
  font-size: 13px;

  &:hover {
    text-decoration: underline;
  }
`;

// Risk hues mirror the Admin center Change policy view (Low→green, Medium→yellow,
// High→red).
const riskHue = (level: string): "red" | "yellow" | "kale" | "grey" => {
  if (level.includes("High")) return "red";
  if (level.includes("Medium")) return "yellow";
  if (level.includes("Low")) return "kale";
  return "grey";
};

const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

// Approval roles required before this change can move forward — shown as tags in
// the Draft summary, mirroring the wizard's "Required approvals" step.
const REQUIRED_APPROVALS = [
  "Security Team Review",
  "IT Director Approval",
  "CAB Review",
];

const ApproverList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const LinkedTicketBadge = styled.div`
  display: flex;
  align-items: center;
  padding: 8px 8px 8px 12px;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e9ebed;
  border-radius: 4px;
  margin-top: 8px;
`;

const TaskSummary = styled.div`
  padding: 12px;
  background: ${PALETTE.grey[100]};
  border-radius: 4px;
  margin-top: 12px;
`;

interface OrchestratedWorkspaceProps {
  tasks: Task[];
  comments: Comment[];
  onTaskToggle: (taskId: number) => void;
  // Optional phase preselects the side panel's "View tasks for" dropdown.
  onOpenTasksPanel: (phase?: string) => void;
  onOpenTasksPanelWithAdd?: () => void;
  onSelectApproval: (approvalId: string) => void;
  onViewApprovalFromComment?: (approvalId: string) => void;
  onOpenApprovals?: () => void;
  onOpenRisk?: () => void;
  onOpenSchedule?: () => void;
  onOpenLinkedResources?: () => void;
  onStageSelect?: (stage: Stage) => void;
  approvalDraft?: ApprovalDraft | null;
  plannedStart?: string;
  plannedEnd?: string;
  hasScheduleConflict?: boolean;
  scheduleConflictName?: string;
  // Change identifier (e.g. "CHG-1234"), shown in the attachment preview breadcrumb.
  changeId?: string;
  // Undefined keeps the sample files used by existing list records; an explicit
  // empty array starts a newly created draft without attachments.
  initialAttachments?: { name: string; type: AttachmentType }[];
  riskLevel?: string;
  onRiskLevelChange?: (value: string) => void;
  description?: string;
  onDescriptionChange?: (value: string) => void;
  submitAttempted?: boolean;
  changeReason: string;
  onChangeReasonChange: (value: string) => void;
  changeImpact: string;
  onChangeImpactChange: (value: string) => void;
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  headerContent?: React.ReactNode;
  currentStage: Stage;
  stages: Stage[];
  // When set, the change has been canceled: the stepper appends a "Canceled"
  // step after the current stage and this reason is shown in an error box.
  cancelReason?: string | null;
  // When set, a rollback is in progress: the stepper appends a "Rolled back"
  // step and this reason is shown in a warning box.
  rollbackReason?: string | null;
  // When true (with a rollbackReason), the change was closed after a rollback:
  // the stepper appends a "Closed" step and the banner stays a warning.
  closedAfterRollback?: boolean;
  showSummary?: boolean;
  onToggleSummary?: () => void;
  isCommentsOpen?: boolean;
  showUnreadCommentMarker?: boolean;
}

export default function OrchestratedWorkspace({
  tasks,
  comments,
  onTaskToggle,
  onOpenTasksPanel,
  onOpenTasksPanelWithAdd,
  onSelectApproval,
  onViewApprovalFromComment,
  onOpenApprovals,
  onOpenRisk,
  onOpenSchedule,
  onOpenLinkedResources,
  onStageSelect,
  approvalDraft,
  plannedStart,
  plannedEnd,
  hasScheduleConflict = false,
  scheduleConflictName,
  changeId,
  initialAttachments,
  riskLevel = "",
  description = "",
  onDescriptionChange,
  submitAttempted = false,
  changeReason,
  onChangeReasonChange,
  changeImpact,
  onChangeImpactChange,
  selectedTab,
  setSelectedTab,
  headerContent,
  currentStage,
  stages,
  cancelReason = null,
  rollbackReason = null,
  closedAfterRollback = false,
  showSummary = false,
  onToggleSummary,
  isCommentsOpen = false,
  showUnreadCommentMarker = false,
}: OrchestratedWorkspaceProps) {
  const currentStageIndex = stages.indexOf(currentStage);
  // Once canceled or rolled back, the lifecycle stops at the current stage and a
  // terminal step ("Canceled" / "Rolled back" [/ "Closed"]) is shown onward.
  const isCanceled = cancelReason != null;
  const isEditableDraft = currentStage === "Draft" && !isCanceled;
  const isRolledBack = rollbackReason != null && !isCanceled;
  const isClosedAfterRollback = closedAfterRollback && isRolledBack;
  const canEditAttachments =
    currentStage !== "Closed" && !isCanceled && !isClosedAfterRollback;
  const stepperTruncated = isCanceled || isRolledBack;
  const stepperStages = stepperTruncated
    ? stages.slice(0, currentStageIndex + 1)
    : stages;
  const stepperActiveIndex = isCanceled
    ? currentStageIndex + 1
    : isClosedAfterRollback
      ? currentStageIndex + 2
      : isRolledBack
        ? currentStageIndex + 1
        : currentStageIndex;

  // Prototype-only preview toggles so each state can be demoed. The Tasks card
  // cycles through its four states (to do → progressed → all done → empty); Linked
  // resources keeps its simple full/empty toggle.
  const [tasksPreview, setTasksPreview] = useState<
    "todo" | "progress" | "done" | "empty"
  >(() =>
    tasks.length > 0 && tasks.every((t) => t.completed) ? "done" : "todo",
  );
  // Approval card layout preview — click the card to switch between the
  // sequential stepper and the original flat "single" grid.
  const [approvalLayout, setApprovalLayout] = useState<"stepped" | "single">(
    "stepped",
  );

  // When the comments pane opens, jump to the bottom so the newest comment is
  // in view.
  const commentsScrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isCommentsOpen) return;
    // Wait for layout (and content) before scrolling to the bottom.
    requestAnimationFrame(() => {
      const el = commentsScrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, [isCommentsOpen]);
  const [resourcesPreviewEmpty, setResourcesPreviewEmpty] = useState(false);
  const [linkedResourceCount, setLinkedResourceCount] = useState(() =>
    currentStage === "Draft" ? 0 : LINKED_ITEMS.length,
  );
  // Draft approval card toggles between sequential steps (Step 1 / Step 2) and a
  // single flat list of approvers, like the Tasks card's state toggle.
  const [draftApprovalStepped, setDraftApprovalStepped] = useState(true);
  // Draft-only Tasks preview: switch the card between "this status" (empty) and a
  // read-only preview of the tasks planned for each later phase.
  // The Schedule tile opens on the scheduling-conflict variation by default (like
  // the tasks card's preview); clicking cycles through the clear and other-changes
  // variations. The countdown readout still follows the current step. The manual
  // override resets whenever the step changes so each step re-opens on conflict.
  const scheduleStageDefault: "scheduled" | "now" | "overtime" = "overtime";
  const [scheduleOverride, setScheduleOverride] = useState<
    "scheduled" | "now" | "overtime" | null
  >(null);
  useEffect(() => {
    setScheduleOverride(null);
  }, [currentStage, isRolledBack]);
  const schedulePreview = scheduleOverride ?? scheduleStageDefault;

  // Attachments remain editable until the change reaches a terminal state.
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingAttachment, setIsDraggingAttachment] = useState(false);
  const [attachments, setAttachments] = useState<ManagedAttachment[]>(() =>
    (initialAttachments ?? DEFAULT_ATTACHMENT_TILES).map((file) => ({
      ...file,
      addedAtStage: currentStage === "Draft" ? "Draft" : undefined,
    })),
  );
  // The attachment currently open in the preview viewer, or null when closed.
  const [previewAttachment, setPreviewAttachment] = useState<{
    name: string;
    type: AttachmentType;
  } | null>(null);

  const handleAddAttachments = (files: { name: string }[]) => {
    if (files.length === 0) return;
    setAttachments((prev) => [
      ...prev,
      ...files.map((f) => ({
        name: f.name,
        type: fileTypeFromName(f.name),
        addedAtStage: currentStage,
      })),
    ]);
  };

  const handleRemoveAttachment = (attachment: ManagedAttachment) => {
    setAttachments((prev) => prev.filter((file) => file !== attachment));
  };

  const currentStepAttachments = canEditAttachments
    ? attachments.filter((file) => file.addedAtStage === currentStage)
    : [];
  const previousStepAttachments = canEditAttachments
    ? attachments.filter((file) => file.addedAtStage !== currentStage)
    : attachments;

  // Prototype download — hand the reviewer a real file with the right name so
  // the action feels live without a backend.
  const handleDownloadAttachment = (file: { name: string }) => {
    const blob = new Blob(
      [`Prototype attachment placeholder for ${file.name}`],
      { type: "text/plain" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Required-field validation, surfaced once the user tries to submit for
  // approvals. Errors clear live as each field is filled in.
  const changeReasonError = submitAttempted && !changeReason.trim();
  const changeImpactError = submitAttempted && !changeImpact.trim();
  const approvalError = submitAttempted && !approvalDraft;

  const renderApprovers = (list: { name: string; isGroup: boolean }[]) => (
    <ApproverList>
      {list.map((approver) => (
        <ApproverTag
          key={approver.name}
          name={approver.name}
          isGroup={approver.isGroup}
        />
      ))}
    </ApproverList>
  );

  const renderLinkedResourcesSection = () => {
    const topLinkedItems = LINKED_ITEMS.slice(0, 3);
    return (
      <CardSection>
        <ToggleableWell
          role="button"
          tabIndex={0}
          aria-label={
            resourcesPreviewEmpty
              ? "Show linked resources"
              : "Show empty linked resources state"
          }
          onClick={() => setResourcesPreviewEmpty((v) => !v)}
        >
          {resourcesPreviewEmpty ? (
            <>
              <WellHeader>
                <LG style={{ margin: 0 }}>Linked resources</LG>
                <Button
                  isBasic
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLinkedResources();
                  }}
                >
                  View all
                </Button>
              </WellHeader>
              <WellEmpty>
                <WellEmptyIcon>
                  <LinkIcon />
                </WellEmptyIcon>
                <WellEmptyTitle>No linked resources yet</WellEmptyTitle>
                <WellEmptyText>
                  Jira issues, pull requests, incidents, and problems linked to
                  this change will show up here.
                </WellEmptyText>
              </WellEmpty>
            </>
          ) : (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <LG style={{ margin: 0 }}>Linked resources</LG>
                  <Tag size="small" hue="grey" isPill>
                    <span>{LINKED_ITEMS.length}</span>
                  </Tag>
                </div>
                <Button
                  isBasic
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLinkedResources();
                  }}
                >
                  View all
                </Button>
              </div>
              <div>
                {topLinkedItems.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      padding: "12px 0",
                      borderBottom:
                        index < topLinkedItems.length - 1
                          ? `1px solid ${PALETTE.grey[200]}`
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "14px",
                        color: PALETTE.grey[900],
                      }}
                    >
                      {item.type}
                      <Tag size="small" hue="grey">
                        <span>{item.status}</span>
                      </Tag>
                    </div>
                    <div>
                      <Anchor
                        href={item.url}
                        target="_blank"
                        isExternal
                        onClick={(e) => e.stopPropagation()}
                      >
                        {item.label}
                      </Anchor>
                      <div
                        style={{
                          fontSize: "12px",
                          color: PALETTE.grey[700],
                          marginTop: "2px",
                        }}
                      >
                        {item.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </ToggleableWell>
      </CardSection>
    );
  };

  const renderDescriptionSection = () => (
    <>
      <CardSection
        style={{
          padding: isEditableDraft ? "0" : "0 20px",
          maxWidth: 600,
        }}
      >
        {isEditableDraft ? (
          <Field>
            <Field.Label>
              Description
              <RequiredIndicator aria-hidden="true">
                * (required)
              </RequiredIndicator>
            </Field.Label>
            <Textarea
              value={description}
              rows={4}
              onChange={(e) => onDescriptionChange?.(e.target.value)}
            />
          </Field>
        ) : (
          <Field>
            <Field.Label>Description</Field.Label>
            <MD style={{ margin: 0 }}>{description}</MD>
          </Field>
        )}
      </CardSection>
    </>
  );

  // Attachments live at the bottom of the change form, below the plans.
  const renderAttachmentsSection = () => (
    <>
      <CardSection
        style={{
          padding: isEditableDraft ? "0" : "0 20px",
          maxWidth: 600,
        }}
      >
        {(canEditAttachments || attachments.length > 0) && (
          <Field style={isEditableDraft ? undefined : { marginTop: "24px" }}>
            <Field.Label>Attachments</Field.Label>

            {previousStepAttachments.length > 0 && (
              <div style={{ marginTop: "8px" }}>
                <AttachmentTileGrid
                  files={previousStepAttachments}
                  onPreview={(file) => setPreviewAttachment(file)}
                  onDownload={handleDownloadAttachment}
                />
              </div>
            )}

            {canEditAttachments && (
              <AttachmentUploadControls
                $afterTiles={previousStepAttachments.length > 0}
              >
                <Field.Hint>
                  Add runbooks, diagrams, or supporting files for this change.
                </Field.Hint>
                <StyledAttachmentUpload
                  isDragging={isDraggingAttachment}
                  onClick={() => attachmentInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingAttachment(true);
                  }}
                  onDragLeave={() => setIsDraggingAttachment(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingAttachment(false);
                    handleAddAttachments(Array.from(e.dataTransfer.files));
                  }}
                >
                  Choose files or drag and drop
                  <input
                    ref={attachmentInputRef}
                    type="file"
                    multiple
                    onChange={(e) => {
                      handleAddAttachments(Array.from(e.target.files || []));
                      e.target.value = "";
                    }}
                  />
                </StyledAttachmentUpload>
              </AttachmentUploadControls>
            )}

            {currentStepAttachments.length > 0 && (
              <FileList style={{ marginTop: "12px" }}>
                {currentStepAttachments.map((file, index) => (
                  <FileList.Item key={`${file.name}-${index}`}>
                    <File type={file.type}>
                      {file.name}
                      <File.Close
                        aria-label={`Remove ${file.name}`}
                        onClick={() => handleRemoveAttachment(file)}
                      />
                    </File>
                  </FileList.Item>
                ))}
              </FileList>
            )}
          </Field>
        )}

        {previewAttachment && (
          <PreviewFullScreen
            role="dialog"
            aria-label={`Preview ${previewAttachment.name}`}
          >
            <PreviewPageWrapper>
              <PreviewBreadcrumbSection>
                <Breadcrumb>
                  <span>IT Service Management</span>
                  <span>Change management</span>
                  <span>{changeId ?? "Change request"}</span>
                  <span>{previewAttachment.name}</span>
                </Breadcrumb>
              </PreviewBreadcrumbSection>

              <PreviewPageHeader>
                <PreviewTitleRow>
                  <IconButton
                    aria-label="Back"
                    isBasic
                    isPill={false}
                    onClick={() => setPreviewAttachment(null)}
                  >
                    <ArrowLeftIcon />
                  </IconButton>
                  <PreviewTitleIconWrap>
                    <FileDocumentIcon
                      style={{
                        width: 20,
                        height: 20,
                        color: PALETTE.blue[600],
                      }}
                    />
                  </PreviewTitleIconWrap>
                  <PreviewPageTitle>{previewAttachment.name}</PreviewPageTitle>
                </PreviewTitleRow>
                <Button
                  isPrimary
                  onClick={() => handleDownloadAttachment(previewAttachment)}
                >
                  <Button.StartIcon>
                    <DownloadIcon />
                  </Button.StartIcon>
                  Download
                </Button>
              </PreviewPageHeader>

              <PreviewDocumentCard>
                <PreviewSurface style={{ maxHeight: "none", minHeight: 420 }}>
                  {attachmentPreviewKind(previewAttachment.name) === "image" ? (
                    <PreviewImageFrame>
                      <EyeIcon />
                      <MD style={{ margin: 0 }}>{previewAttachment.name}</MD>
                      <SM style={{ margin: 0, color: PALETTE.grey[600] }}>
                        Image preview
                      </SM>
                    </PreviewImageFrame>
                  ) : attachmentPreviewKind(previewAttachment.name) ===
                    "text" ? (
                    PREVIEW_LINE_WIDTHS.map((w, i) => (
                      <PreviewLine key={i} $w={w} />
                    ))
                  ) : (
                    <PreviewEmpty>
                      <MD style={{ margin: 0 }}>
                        This file type can't be previewed
                      </MD>
                      <SM style={{ margin: 0, color: PALETTE.grey[600] }}>
                        Download the file to open it.
                      </SM>
                    </PreviewEmpty>
                  )}
                </PreviewSurface>
              </PreviewDocumentCard>
            </PreviewPageWrapper>
          </PreviewFullScreen>
        )}
      </CardSection>
    </>
  );

  const renderScheduleSection = () => {
    const variantByPreview = {
      scheduled: "clear",
      now: "others",
      overtime: "conflict",
    } as const;
    const previewByVariant = {
      clear: "scheduled",
      others: "now",
      conflict: "overtime",
    } as const;

    // The countdown readout follows the stage: upcoming in Scheduled, live once
    // implementing, overrunning during a rollback. The "now" marker tracks it —
    // before the change when upcoming, near the end when ending, past it when
    // overrunning. (The change spans 20%–80% of the width.)
    const readout = isRolledBack
      ? { headline: "Overdue by", value: "3 hours", now: 0.92 }
      : currentStage === "Implementation"
        ? { headline: "Ends in", value: "1 hour", now: 0.74 }
        : { headline: "Starts in", value: "2 days", now: 0.1 };

    return (
      <CardSection>
        <ScheduleWidget
          variant={variantByPreview[schedulePreview]}
          headline={readout.headline}
          headlineValue={readout.value}
          now={readout.now}
          onVariantChange={(variant) =>
            setScheduleOverride(previewByVariant[variant])
          }
          onOpenCalendar={() =>
            window.open(
              `${window.location.pathname}?view=calendar`,
              "_blank",
              "noopener,noreferrer",
            )
          }
        />
      </CardSection>
    );
  };

  const renderTasksSection = () => {
    const phase = isRolledBack
      ? "Rolled back"
      : currentStage === "Review"
        ? "Review"
        : "Implementation";
    return (
      <CardSection>
        <TasksWidget
          tasks={tasks}
          phase={phase}
          state={tasksPreview}
          onStateChange={setTasksPreview}
          onViewAll={(selectedPhase) => onOpenTasksPanel(selectedPhase)}
          onTaskToggle={onTaskToggle}
        />
      </CardSection>
    );

    // Legacy implementation retained below temporarily for snapshot comparison.
    // The rendered prototype and component lab both use TasksWidget above.
    const taskPhase = isRolledBack ? "Rolled back" : currentStage;
    const plannedTasks = DRAFT_TASK_PHASES[taskPhase] ?? [];
    const stageDisplayTasks: Task[] = plannedTasks.map(
      (plannedTask, index) =>
        tasks.find((task) => task.title === plannedTask.title) ?? {
          id: 20000 + index,
          title: plannedTask.title,
          description: plannedTask.description,
          completed: false,
          isAdHoc: false,
        },
    );

    return (
      <CardSection>
        <ToggleableWell
          role="button"
          tabIndex={0}
          aria-label={
            tasksPreview === "todo"
              ? "Show all tasks done state"
              : tasksPreview === "done"
                ? "Show empty tasks state"
                : "Show tasks to do state"
          }
          onClick={() =>
            setTasksPreview((v) =>
              v === "todo" ? "done" : v === "done" ? "empty" : "todo",
            )
          }
        >
          {tasksPreview === "empty" ? (
            <>
              <WellHeader>
                <LG style={{ margin: 0 }}>Tasks</LG>
                <Button
                  isBasic
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenTasksPanel();
                  }}
                >
                  View all
                </Button>
              </WellHeader>
              <WellEmpty>
                <WellEmptyIcon>
                  <ClipboardListIcon />
                </WellEmptyIcon>
                <WellEmptyTitle>No tasks yet</WellEmptyTitle>
                <WellEmptyText>
                  Add tasks to prepare and carry out this change. All tasks must
                  be done before submitting to the next step.
                </WellEmptyText>
              </WellEmpty>
            </>
          ) : (
            (() => {
              // Preview override: "done" forces the all-complete state regardless of
              // the underlying task data, so the empty/done/to-do cases can all be
              // demoed from the same card.
              const showDone = tasksPreview === "done";
              const showTodo = tasksPreview === "todo";
              const openTasks = stageDisplayTasks.filter((t) => !t.completed);
              // For the "to do" preview, if the current stage has marked every task
              // complete, still surface them as to-do items so the state is
              // always demoable.
              const todoTasks =
                openTasks.length > 0 ? openTasks : stageDisplayTasks;
              const displayTasks = showTodo ? todoTasks : openTasks;
              const openCount = showDone ? 0 : displayTasks.length;
              const inProgressTasks = displayTasks.slice(0, 3);
              const totalCount = stageDisplayTasks.length;
              const completedCount = showDone
                ? totalCount
                : Math.max(totalCount - displayTasks.length, 0);
              const percentage =
                totalCount > 0
                  ? Math.round((completedCount / totalCount) * 100)
                  : 0;

              return (
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "16px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        flex: 1,
                      }}
                    >
                      <LG style={{ margin: 0 }}>Tasks</LG>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <div style={{ width: "40px" }}>
                          <Progress value={percentage} size="medium" />
                        </div>
                        <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                          {completedCount} of {totalCount} done
                        </SM>
                      </div>
                    </div>
                    <Button
                      isBasic
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTasksPanel();
                      }}
                    >
                      View all
                    </Button>
                  </div>

                  {openCount === 0 ? (
                    <WellEmpty>
                      <WellEmptyIcon
                        style={{
                          background: PALETTE.green[100],
                          color: PALETTE.green[700],
                        }}
                      >
                        <CheckCircleIcon />
                      </WellEmptyIcon>
                      <WellEmptyTitle>All tasks done</WellEmptyTitle>
                      <WellEmptyText>
                        Every task for this status is complete.
                      </WellEmptyText>
                    </WellEmpty>
                  ) : (
                    <>
                      <MD
                        isBold
                        style={{
                          marginBottom: "8px",
                          color: PALETTE.grey[900],
                        }}
                      >
                        Up next
                      </MD>

                      {inProgressTasks.map((task, index) => (
                        <div
                          key={task.id}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "8px",
                            marginBottom:
                              index < inProgressTasks.length - 1 ? "12px" : "0",
                          }}
                        >
                          <div
                            style={{
                              height: "20px",
                              display: "flex",
                              alignItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            <IconButton
                              isBasic
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTaskToggle(task.id);
                              }}
                              aria-label={`Mark ${task.title} as complete`}
                            >
                              <CircleIcon />
                            </IconButton>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <MD
                              style={{
                                color: PALETTE.grey[900],
                                margin: 0,
                                marginBottom: "2px",
                              }}
                            >
                              {task.title}
                            </MD>
                            {task.linkedTicket ? (
                              <LinkedTicketBadge style={{ marginLeft: 0 }}>
                                <div
                                  style={{
                                    width: "16px",
                                    height: "16px",
                                    color: PALETTE.grey[700],
                                    flexShrink: 0,
                                    display: "flex",
                                    alignItems: "center",
                                  }}
                                >
                                  <TicketLinkIcon />
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                  }}
                                >
                                  <Tag
                                    size="small"
                                    hue={
                                      task.linkedTicket.status === "Open"
                                        ? "red"
                                        : task.linkedTicket.status === "Pending"
                                          ? "blue"
                                          : "green"
                                    }
                                  >
                                    {task.linkedTicket.status}
                                  </Tag>
                                  <Anchor
                                    href="#"
                                    onClick={(e) => e.stopPropagation()}
                                    style={{
                                      fontSize: "12px",
                                      fontWeight: 400,
                                      textDecoration: "underline",
                                    }}
                                  >
                                    {task.linkedTicket.ticketNumber}
                                  </Anchor>
                                </div>
                                <Tag size="medium" isPill>
                                  <Tag.Avatar>
                                    <Avatar size="extraextrasmall">
                                      <img
                                        alt={task.linkedTicket.assignee.name}
                                        src={
                                          task.linkedTicket.assignee.avatarUrl
                                        }
                                      />
                                    </Avatar>
                                  </Tag.Avatar>
                                  <span>{task.linkedTicket.assignee.name}</span>
                                </Tag>
                                <span
                                  style={{
                                    fontSize: "12px",
                                    color: PALETTE.grey[700],
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    flex: 1,
                                    minWidth: 0,
                                  }}
                                >
                                  {task.description}
                                </span>
                              </LinkedTicketBadge>
                            ) : (
                              <SM
                                style={{
                                  color: PALETTE.grey[700],
                                  margin: 0,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                {task.description}
                              </SM>
                            )}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </>
              );
            })()
          )}
        </ToggleableWell>
      </CardSection>
    );
  };

  return (
    <FullHeightTabs>
      <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
        <WorkspaceBody>
          <MainStack>
            {headerContent}

            {/* AI summary (shown on demand) — sits between the header and tabs */}
            {showSummary && (
              <SummarySection>
                <AiSummary />
              </SummarySection>
            )}

            <TabListContainer>
              <Tabs.TabList>
                <Tabs.Tab item="details">Details</Tabs.Tab>
                <Tabs.Tab item="linked">
                  <TabLabel>
                    Linked resources
                    {linkedResourceCount > 0 && (
                      <Tag
                        size="small"
                        hue="grey"
                        isPill
                        style={{
                          marginLeft: "8px",
                          ...(selectedTab !== "linked" && {
                            backgroundColor: PALETTE.grey[200],
                            color: PALETTE.grey[800],
                          }),
                        }}
                      >
                        <span>{linkedResourceCount}</span>
                      </Tag>
                    )}
                  </TabLabel>
                </Tabs.Tab>
                <Tabs.Tab item="timeline">Audit log</Tabs.Tab>
              </Tabs.TabList>
            </TabListContainer>

            <WorkspaceContainer>
              <Tabs.TabPanel item="details">
                <TabContent>
                  {/* STATUS HEADER — full-width status gradient + divider; the
                    banner and stepper stay aligned to the column below. */}
                  <StageHeader>
                    <StageHeaderInner>
                      {isCanceled && (
                        <Alert type="error">
                          <Alert.Title>Change request canceled</Alert.Title>
                          <Alert.Paragraph>{cancelReason}</Alert.Paragraph>
                        </Alert>
                      )}

                      {currentStage === "Closed" &&
                        !isCanceled &&
                        !isRolledBack && (
                          <Alert type="success">
                            <Alert.Title>Change closed</Alert.Title>
                            <Alert.Paragraph>
                              This change is implemented and closed. View the
                              audit log for the full history.
                            </Alert.Paragraph>
                          </Alert>
                        )}

                      {/* Neutral grey "heads up" alert (Flora info), no dismiss X. */}
                      {isClosedAfterRollback && (
                        <Alert type="info">
                          <Alert.Title>
                            Change canceled after rollback
                          </Alert.Title>
                          <Alert.Paragraph>{rollbackReason}</Alert.Paragraph>
                        </Alert>
                      )}

                      {isRolledBack && !isClosedAfterRollback && (
                        <Alert type="warning">
                          <Alert.Title>Rollback in progress</Alert.Title>
                          <Alert.Paragraph>{rollbackReason}</Alert.Paragraph>
                        </Alert>
                      )}

                      <Stepper isHorizontal activeIndex={stepperActiveIndex}>
                        {stepperStages.map((stage) => (
                          <Stepper.Step key={stage}>
                            <Stepper.Label
                              onClick={() => onStageSelect?.(stage)}
                              style={{ cursor: "pointer" }}
                            >
                              {STAGE_LABELS[stage]}
                            </Stepper.Label>
                          </Stepper.Step>
                        ))}
                        {isCanceled && (
                          <Stepper.Step key="canceled">
                            <Stepper.Label>Canceled</Stepper.Label>
                          </Stepper.Step>
                        )}
                        {isRolledBack && (
                          <Stepper.Step key="rolled-back">
                            <Stepper.Label>Rolled back</Stepper.Label>
                          </Stepper.Step>
                        )}
                        {isRolledBack && (
                          <Stepper.Step key="closed-after-rollback">
                            <Stepper.Label>Canceled</Stepper.Label>
                          </Stepper.Step>
                        )}
                      </Stepper>
                    </StageHeaderInner>
                  </StageHeader>

                  <TabsContainer>
                    {/* No "review before moving" prompt once the change is
                    closed or canceled — there's no next stage to prep for. */}
                    {currentStage !== "Closed" &&
                      !isCanceled &&
                      !isClosedAfterRollback && (
                        <SectionHeader>
                          <ReviewSectionTitle>
                            Review before submitting to the next status
                          </ReviewSectionTitle>
                          <ReviewSectionSubtitle>
                            Fill in any missing details, if needed.
                          </ReviewSectionSubtitle>
                        </SectionHeader>
                      )}

                    {/* APPROVAL REQUEST (Draft only, once the playbook preselected
                    approvals) — sits above the description. Clickable to toggle
                    the approvers between sequential steps and a single list. */}
                    {isEditableDraft && approvalDraft && (
                      <CardSection>
                        <DraftOverviewStack>
                          <ApprovalRequestWidget
                            approvalDraft={approvalDraft}
                            layout={draftApprovalStepped ? "stepped" : "single"}
                            onLayoutChange={(layout) =>
                              setDraftApprovalStepped(layout === "stepped")
                            }
                            onEdit={onOpenApprovals}
                          />
                          <DraftTaskPlanWidget
                            onOpenTasks={onOpenTasksPanel}
                            onViewAll={() => onOpenTasksPanel()}
                          />
                        </DraftOverviewStack>
                      </CardSection>
                    )}

                    {/* In Draft the description sits under the approval request. */}
                    {currentStage === "Draft" && renderDescriptionSection()}

                    {/* Once scheduled (and through implementation): tasks section.
                    Also shown during a rollback so the team can work the
                    rollback tasks. Hidden once canceled. */}
                    {(currentStage === "Scheduled" ||
                      currentStage === "Implementation" ||
                      currentStage === "Review" ||
                      isRolledBack) &&
                      !isCanceled &&
                      !isClosedAfterRollback &&
                      (currentStage === "Scheduled" ? (
                        // Scheduled: only the schedule timeline, full width — tasks
                        // and linked resources come into play once implementing.
                        renderScheduleSection()
                      ) : (
                        <>
                          {renderTasksSection()}

                          {currentStage !== "Implementation" &&
                            currentStage !== "Review" && (
                              <TaskScheduleRow>
                                <TasksCol style={{ flex: "1 1 320px" }}>
                                  {renderLinkedResourcesSection()}
                                </TasksCol>
                                <TasksCol style={{ flex: "1 1 320px" }}>
                                  {renderScheduleSection()}
                                </TasksCol>
                              </TaskScheduleRow>
                            )}
                        </>
                      ))}

                    {/* APPROVAL REQUEST SUMMARY — parallel approvals overview,
                    shown while the change is in approvals (not once canceled). */}
                    {currentStage === "Approvals" && !isCanceled && (
                      <CardSection>
                        <ApprovalRequestsWidget
                          subject={
                            approvalDraft?.subject ??
                            "Approval to proceed with this change"
                          }
                          description={
                            approvalDraft?.description ??
                            "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling."
                          }
                          stepApproverNames={approvalDraft?.steps?.map((step) =>
                            step.approvers.map((approver) => approver.name),
                          )}
                          layout={approvalLayout}
                          onLayoutChange={setApprovalLayout}
                          onViewAll={onOpenApprovals}
                          onSelectApproval={onSelectApproval}
                        />
                      </CardSection>
                    )}

                    {/* DESCRIPTION + ATTACHMENTS (post-Draft) — below the approval
                    request box. Terminal states don't show a divider. */}
                    {currentStage !== "Draft" && (
                      <>
                        {currentStage !== "Closed" && !stepperTruncated && (
                          <SectionDivider />
                        )}
                        {renderDescriptionSection()}
                      </>
                    )}

                    {/* Playbook-defined change fields */}
                    <CardSection
                      style={{
                        padding: isEditableDraft ? "0" : "0 20px",
                        maxWidth: 600,
                      }}
                    >
                      {isEditableDraft ? (
                        <>
                          <PlanField>
                            <Field>
                              <Field.Label>
                                Change reason
                                <RequiredIndicator aria-hidden="true">
                                  *
                                </RequiredIndicator>
                              </Field.Label>
                              <Textarea
                                value={changeReason}
                                rows={5}
                                validation={
                                  changeReasonError ? "error" : undefined
                                }
                                onChange={(e) =>
                                  onChangeReasonChange(e.target.value)
                                }
                              />
                              {changeReasonError && (
                                <Field.Message validation="error">
                                  Enter a change reason
                                </Field.Message>
                              )}
                            </Field>
                          </PlanField>

                          <PlanField>
                            <Field>
                              <Field.Label>
                                Impact of change
                                <RequiredIndicator aria-hidden="true">
                                  *
                                </RequiredIndicator>
                              </Field.Label>
                              <Textarea
                                value={changeImpact}
                                rows={5}
                                validation={
                                  changeImpactError ? "error" : undefined
                                }
                                onChange={(e) =>
                                  onChangeImpactChange(e.target.value)
                                }
                              />
                              {changeImpactError && (
                                <Field.Message validation="error">
                                  Describe the impact of the change
                                </Field.Message>
                              )}
                            </Field>
                          </PlanField>
                        </>
                      ) : (
                        <>
                          <PlanReadItem>
                            <PlanReadLabel>Change reason</PlanReadLabel>
                            <PlanReadValue>{changeReason}</PlanReadValue>
                          </PlanReadItem>
                          <PlanReadItem>
                            <PlanReadLabel>Impact of change</PlanReadLabel>
                            <PlanReadValue>{changeImpact}</PlanReadValue>
                          </PlanReadItem>
                        </>
                      )}
                    </CardSection>

                    {renderAttachmentsSection()}
                  </TabsContainer>
                </TabContent>
              </Tabs.TabPanel>

              <Tabs.TabPanel item="linked">
                <TabContent>
                  <TabsContainer>
                    <LinkedResourcesPanel
                      isPage
                      isDraft={currentStage === "Draft"}
                      readOnly={isCanceled}
                      onCountChange={setLinkedResourceCount}
                    />
                  </TabsContainer>
                </TabContent>
              </Tabs.TabPanel>

              <Tabs.TabPanel item="timeline">
                <TabContent>
                  <TabsContainer>
                    <AuditLog showOnlyCreated={currentStage === "Draft"} />
                  </TabsContainer>
                </TabContent>
              </Tabs.TabPanel>
            </WorkspaceContainer>
          </MainStack>

          {isCommentsOpen && (
            <CommentsColumn>
              <CommentsDrawerHeader>
                <MD style={{ margin: 0, fontWeight: 600, fontSize: "16px" }}>
                  Comments
                </MD>
              </CommentsDrawerHeader>
              <TabContent
                style={{
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  padding: 0,
                  flex: 1,
                  minHeight: 0,
                }}
              >
                <div
                  ref={commentsScrollRef}
                  style={{ flex: 1, overflowY: "auto", minHeight: 0 }}
                >
                  {currentStage === "Draft" ? (
                    <CommentsEmpty>
                      <CommentsEmptyIcon>
                        <CommentBubbleIcon />
                      </CommentsEmptyIcon>
                      <CommentsEmptyTitle>No comments yet</CommentsEmptyTitle>
                      <CommentsEmptyText>
                        Start the conversation — leave a comment to add context,
                        ask a question, or @mention a teammate.
                      </CommentsEmptyText>
                    </CommentsEmpty>
                  ) : (
                    <TabsContainer style={{ paddingBottom: "24px" }}>
                      {/* Comments list */}
                      <CommentsList
                        $visibleCount={COMMENT_COUNT_BY_STAGE[currentStage]}
                        $showUnreadMarker={showUnreadCommentMarker}
                      >
                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Riley Green"
                                src="https://i.pravatar.cc/80?u=riley"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Riley Green
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 15, 2026 10:30 AM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Initial assessment looks good.{" "}
                              <Anchor>@Security Team</Anchor> has been notified
                              and will review the OAuth 2.0 implementation by
                              end of week. <Anchor>@Alex Smith</Anchor> let's
                              schedule a sync once they provide feedback.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Carol Davis"
                                src="https://i.pravatar.cc/80?u=carol"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Carol Davis
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 15, 2026 2:15 PM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Approved from infrastructure perspective. We have
                              capacity for this deployment during the proposed
                              window. I've verified the rollback procedures are
                              documented and tested.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Alex Smith"
                                src="https://i.pravatar.cc/80?u=alex"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Alex Smith
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 16, 2026 9:00 AM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Thanks <Anchor>@Riley Green</Anchor> and{" "}
                              <Anchor>@Carol Davis</Anchor>. All pre-deployment
                              tests have passed in staging. I'll monitor the
                              CI/CD pipeline and keep everyone updated on
                              progress.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Jordan Lee"
                                src="https://i.pravatar.cc/80?u=jordan"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Jordan Lee
                              </MD>
                              <CommentMetaEnd>
                                <SM
                                  style={{
                                    color: PALETTE.grey[600],
                                    margin: 0,
                                  }}
                                >
                                  May 16, 2026 11:45 AM
                                </SM>
                                {currentStage === "Approvals" &&
                                  showUnreadCommentMarker && (
                                    <ApproverCommentDot aria-label="New approver comment" />
                                  )}
                              </CommentMetaEnd>
                            </div>
                            {currentStage === "Approvals" &&
                              (() => {
                                const moreComments =
                                  MOCK_APPROVALS.find((a) => a.id === "3")
                                    ?.comments ?? 0;
                                return (
                                  <ApproverBadge
                                    type="button"
                                    aria-label={`View ${moreComments} more comments`}
                                    onClick={() =>
                                      onViewApprovalFromComment?.("3")
                                    }
                                  >
                                    <ApproverRoleTag size="small">
                                      <span>Approver</span>
                                    </ApproverRoleTag>
                                    <ViewApprovalLink>
                                      +{moreComments} more comments
                                    </ViewApprovalLink>
                                  </ApproverBadge>
                                );
                              })()}
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Database migration scripts have been reviewed and
                              approved by the DBA team. No issues found during
                              dry run in staging environment.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Sam Taylor"
                                src="https://i.pravatar.cc/80?u=sam"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Sam Taylor
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 16, 2026 3:20 PM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Load testing completed successfully. System
                              handled 2x expected traffic with no degradation in
                              response times.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Morgan Chen"
                                src="https://i.pravatar.cc/80?u=morgan"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Morgan Chen
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 17, 2026 8:15 AM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Security scan complete. All dependencies updated
                              to latest stable versions. No critical or high
                              severity vulnerabilities detected.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Taylor Kim"
                                src="https://i.pravatar.cc/80?u=taylor"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Taylor Kim
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 17, 2026 1:30 PM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Documentation has been updated with new API
                              endpoints and authentication flow. Developer
                              portal changes are ready for review.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Casey Brown"
                                src="https://i.pravatar.cc/80?u=casey"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Casey Brown
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 17, 2026 4:45 PM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Monitoring dashboards configured for the new
                              service. Alerts set up for response time, error
                              rate, and resource utilization thresholds.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Riley Green"
                                src="https://i.pravatar.cc/80?u=riley2"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Riley Green
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 18, 2026 9:00 AM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Final sign-off from security team received. OAuth
                              2.0 implementation meets all compliance
                              requirements. Ready to proceed with deployment.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Alex Smith"
                                src="https://i.pravatar.cc/80?u=alex2"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Alex Smith
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 18, 2026 2:15 PM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Deployment window confirmed for May 20th 2:00 AM
                              UTC. <Anchor>@Infrastructure Team</Anchor> and all
                              stakeholders have been notified via email and
                              Slack.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Jordan Lee"
                                src="https://i.pravatar.cc/80?u=jordan2"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Jordan Lee
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 19, 2026 10:30 AM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Runbook has been updated with step-by-step
                              deployment instructions and troubleshooting
                              procedures. Oncall team has been briefed.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Carol Davis"
                                src="https://i.pravatar.cc/80?u=carol2"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Carol Davis
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 19, 2026 3:00 PM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Infrastructure team is on standby during
                              deployment window. Backup systems are ready and
                              tested. Rollback plan verified and documented.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Sam Taylor"
                                src="https://i.pravatar.cc/80?u=sam2"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Sam Taylor
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 19, 2026 5:45 PM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              All pre-deployment checks completed successfully.
                              System is in a healthy state and ready for the
                              upgrade. No outstanding issues or blockers.
                            </MD>
                          </div>
                        </CommentContainer>

                        {/* Comment */}
                        <CommentContainer>
                          <div style={{ flexShrink: 0 }}>
                            <Avatar size="small">
                              <img
                                alt="Morgan Chen"
                                src="https://i.pravatar.cc/80?u=morgan2"
                              />
                            </Avatar>
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                marginBottom: "8px",
                              }}
                            >
                              <MD isBold style={{ margin: 0 }}>
                                Morgan Chen
                              </MD>
                              <SM
                                style={{ color: PALETTE.grey[600], margin: 0 }}
                              >
                                May 20, 2026 12:30 AM
                              </SM>
                            </div>
                            <MD
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "16px",
                                color: PALETTE.grey[700],
                              }}
                            >
                              Deployment team is online and ready to begin.
                              Final checklist review in progress. Communication
                              channels established with all stakeholders.
                            </MD>
                          </div>
                        </CommentContainer>
                      </CommentsList>
                    </TabsContainer>
                  )}
                </div>

                {/* Add comment section - sticky at bottom */}
                <div
                  style={{
                    position: "sticky",
                    bottom: 0,
                    flexShrink: 0,
                    background: "#FFFFFF",
                    borderTop: "1px solid #D8DCDE",
                    padding: "16px 24px",
                    zIndex: 10,
                  }}
                >
                  <MD isBold style={{ marginBottom: "12px" }}>
                    Write a comment
                  </MD>
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      marginBottom: "12px",
                    }}
                  >
                    <div style={{ flexShrink: 0 }}>
                      <Avatar size="small">
                        <img
                          alt="Current User"
                          src="https://i.pravatar.cc/80?u=current"
                        />
                      </Avatar>
                    </div>
                    <div style={{ flex: 1 }}>
                      <Textarea placeholder="Write a comment" rows={3} />
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "8px",
                    }}
                  >
                    <Button>Comment</Button>
                  </div>
                </div>
              </TabContent>
            </CommentsColumn>
          )}
        </WorkspaceBody>
      </Tabs>
    </FullHeightTabs>
  );
}
