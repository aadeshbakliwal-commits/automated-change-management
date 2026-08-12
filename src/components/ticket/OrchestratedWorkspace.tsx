import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import styled, { keyframes, type DefaultTheme } from "styled-components";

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
  SM,
  Stepper,
  Tabs,
  Tag,
  Textarea,
  Tooltip,
  Well,
  XXL,
  getColor,
} from "@zendesk-ui/react-components";

// No Flora equivalent yet — Garden fallbacks (per flora-check). Flora only ships
// nav-style 20px fills (cloud-arrow-down-fill, magnifying-glass-fill); these are
// 16px content-area affordances, so Garden stroke icons are correct here.
import DownloadIcon from "@zendeskgarden/svg-icons/src/16/download-stroke.svg?react";
import EyeIcon from "@zendeskgarden/svg-icons/src/16/eye-stroke.svg?react";
import ArrowLeftIcon from "@zendeskgarden/svg-icons/src/16/arrow-left-stroke.svg?react";
import FileDocumentIcon from "@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react";
import ReloadIcon from "@zendeskgarden/svg-icons/src/16/reload-stroke.svg?react";
import CommentBubbleIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-conversation-stroke.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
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

import ProgressionTimeline from "./ProgressionTimeline";
import AuditLog from "./AuditLog";
import type { Comment, Stage } from "./TicketView";
import { STAGE_LABELS } from "./TicketView";
import ApprovalSummary, { getApprovalProgress } from "./ApprovalSummary";
import LinkedResourcesPanel, { LINKED_ITEMS } from "./LinkedResourcesPanel";
import AttachmentTileGrid from "./AttachmentTileGrid";
import { DEFAULT_ATTACHMENT_TILES } from "./attachmentTileData";
import {
  ApprovalDraftCard,
  ApprovalRequestWidget,
  ApprovalRequestsWidget,
  ScheduleWidget,
  StaticWidget,
} from "./WorkflowWidgets";
import { DraftTaskPlanWidget } from "./DraftTaskPlanWidget";
import ScheduleEditor from "../ScheduleEditor";
import { APPROVALS_PANEL_ID, LINKED_RESOURCES_PANEL_ID } from "./panelIds";
import WidgetTitle from "./WidgetTitle";
import WidgetSummaryRow from "./WidgetSummaryRow";
import WidgetIconButton from "./WidgetIconButton";
import PinControl from "./PinControl";
import StillOnSelect from "./StillOnSelect";
import ScheduleWindowTimeline, {
  type ScheduleTimelineVariant,
} from "../ScheduleWindowTimeline";
import PinIcon from "../../icons/central-icon-system/pin-stroke.svg?react";
import { MOCK_APPROVALS } from "./approvalsData";
import {
  ApprovalDraftEditor,
  type ApprovalDraft,
} from "./ApprovalRequestsList";
import ApproverTag from "../ApproverTag";
import { formatPlanned } from "../scheduleConflicts";
import { useVisionMode } from "../VisionModeContext";
import { useEapMode } from "../EapModeContext";

// Once the change is scheduled or later, every approver has signed off.
const APPROVED_APPROVALS = MOCK_APPROVALS.map((approval) => ({
  ...approval,
  status: "approved" as const,
}));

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
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 24px 20px;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  background: #ffffff;
  z-index: 5;
`;

// In the drawer the whole column scrolls, so the composer sticks to the bottom
// of it. The pinned card scrolls the thread instead, so the composer is simply
// the last row of a fixed-height column.
const CommentComposer = styled.div`
  position: sticky;
  bottom: 0;
  flex-shrink: 0;
  background: #ffffff;
  border-top: 1px solid #d8dcde;
  padding: 16px 24px;
  z-index: 10;
`;

// Caps the pinned conversation so a long thread scrolls in place instead of
// running the length of the tab. The body inside is already a flex column with
// its own scroll area, so it shrinks to fit.
const PinnedCommentsBody = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-height: 480px;

  & > * {
    min-height: 0;
  }

  /* Sticky would track the page's scroll here, leaving the composer to drift up
     the card as the reader scrolls past it. */
  ${CommentComposer} {
    position: static;
  }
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

const TabCountTag = styled(Tag)<{ $active: boolean }>`
  && {
    margin-left: 8px;
    background-color: ${(p) =>
      p.$active
        ? getColor({ theme: p.theme, variable: "foreground.primary" })
        : PALETTE.grey[200]};
    color: ${(p) => (p.$active ? PALETTE.white : PALETTE.grey[800])};
  }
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

const highlightPulse = keyframes`
  0% {
    box-shadow: 0 0 0 3px transparent;
  }
  10%, 55% {
    box-shadow: 0 0 0 3px ${PALETTE.blue[400]};
  }
  100% {
    box-shadow: 0 0 0 3px transparent;
  }
`;

// Borrows the focus ring used on inputs so a pinned widget answers its dock icon
// the way a focused field does.
const FLASH_CLASS = "is-flashing";

const HighlightFrame = styled.div`
  position: relative;
  /* Scrolling here from the dock lands the widget hard against the tab bar
     above or the action bar below, so leave it room to breathe. */
  scroll-margin: 20px 0;

  &.${FLASH_CLASS}::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 8px;
    pointer-events: none;
    animation: ${highlightPulse} 1.4s ease-out forwards;
  }
`;

// A highlight only belongs to the click that asked for it. Changing stage moves
// a pinned widget between slots, which remounts it — without this window that
// remount would look like a fresh request and replay the flash.
const HIGHLIGHT_WINDOW_MS = 500;

// Scrolls a pinned widget into view and flashes it, but only when `requestedAt`
// is a highlight that was just asked for.
function PinnedSection({
  requestedAt = 0,
  children,
}: {
  requestedAt?: number;
  children: React.ReactNode;
}) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || Date.now() - requestedAt > HIGHLIGHT_WINDOW_MS) return;

    frame.scrollIntoView({ behavior: "smooth", block: "nearest" });
    // Re-adding the class after a reflow restarts the animation, so a repeat
    // click on the dock icon flashes again rather than sitting there finished.
    frame.classList.remove(FLASH_CLASS);
    void frame.offsetWidth;
    frame.classList.add(FLASH_CLASS);

    const clear = () => frame.classList.remove(FLASH_CLASS);
    frame.addEventListener("animationend", clear, { once: true });
    return () => frame.removeEventListener("animationend", clear);
  }, [requestedAt]);

  return <HighlightFrame ref={frameRef}>{children}</HighlightFrame>;
}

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

// Header row (title + "Show all") shared by the full and empty states of the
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
  margin-bottom: ${(p) => p.theme.space.md};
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

const TaskSummary = styled.div`
  padding: 12px;
  background: ${PALETTE.grey[100]};
  border-radius: 4px;
  margin-top: 12px;
`;

interface OrchestratedWorkspaceProps {
  comments: Comment[];
  onSelectApproval: (approvalId: string) => void;
  onViewApprovalFromComment?: (approvalId: string) => void;
  // Approvals and tasks are pinned into the Details tab, or live in their side
  // panel — never both. The pinned widget owns the unpin control, and the side
  // panel owns the pin that brings it back.
  isApprovalsPinned?: boolean;
  onUnpinApprovals?: () => void;
  // The schedule pins into Details too, but its home when unpinned is the
  // Scheduled dates accordion in the context column rather than a side panel.
  isSchedulePinned?: boolean;
  // True at the stages that give the schedule a slot of their own; elsewhere a
  // pinned schedule joins the stack with the other ad-hoc pins.
  schedulePinByDefault?: boolean;
  onUnpinSchedule?: () => void;
  scheduleHighlightAt?: number;
  // A draft is still choosing its window, so the card edits it in place.
  onScheduleChange?: (next: {
    plannedStart: string;
    plannedEnd: string;
  }) => void;
  isTasksPinned?: boolean;
  // Comments are never part of the review before submitting, so they're only
  // ever pinned on request and always land in the ad-hoc slot.
  isCommentsPinned?: boolean;
  onPinComments?: () => void;
  onUnpinComments?: () => void;
  commentsHighlightAt?: number;
  // EAP shows approvals and tasks as a summary row whose action opens the panel
  // that holds the rest of them, since nothing on Details can be pinned yet.
  onOpenApprovals?: () => void;
  // The summary card's disclosure: it opens the panel and closes it again, so
  // the reader never loses the control they just used.
  onToggleApprovals?: () => void;
  isApprovalsPanelOpen?: boolean;
  // Each section belongs to the flow at one stage and is pinned there out of the
  // box. Pinned anywhere else it's an addition, so it lands in the ad-hoc slot
  // under the divider rather than taking the designed slot's place.
  approvalsPinByDefault?: boolean;
  tasksPinByDefault?: boolean;
  // Bumped when the dock icon is clicked while the section is pinned, which
  // scrolls its widget into view and flashes it.
  approvalsHighlightAt?: number;
  tasksHighlightAt?: number;
  // The pinned tasks widget is the tasks panel itself, supplied by TicketView so
  // the task list state stays in one place.
  pinnedTasksSlot?: React.ReactNode;
  // Approval the pinned widget has drilled into, if any.
  selectedApprovalId?: string | null;
  onCloseApproval?: () => void;
  onOpenRisk?: () => void;
  onOpenSchedule?: () => void;
  onOpenLinkedResources?: () => void;
  onStageSelect?: (stage: Stage) => void;
  approvalDraft?: ApprovalDraft | null;
  onSaveApprovalDraft?: (draft: ApprovalDraft) => void;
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
  // The linked resources card action reads "Hide all" while its panel is open.
  isLinkedPanelOpen?: boolean;
  showUnreadCommentMarker?: boolean;
}

export default function OrchestratedWorkspace({
  comments,
  onSelectApproval,
  onViewApprovalFromComment,
  isApprovalsPinned = false,
  onUnpinApprovals,
  isSchedulePinned = true,
  schedulePinByDefault = true,
  onUnpinSchedule,
  scheduleHighlightAt = 0,
  onScheduleChange,
  isTasksPinned = false,
  isCommentsPinned = false,
  onPinComments,
  onUnpinComments,
  commentsHighlightAt = 0,
  onOpenApprovals,
  onToggleApprovals,
  isApprovalsPanelOpen = false,
  approvalsPinByDefault = false,
  tasksPinByDefault = false,
  approvalsHighlightAt = 0,
  tasksHighlightAt = 0,
  pinnedTasksSlot,
  selectedApprovalId = null,
  onCloseApproval,
  onOpenRisk,
  onOpenSchedule,
  onOpenLinkedResources,
  onStageSelect,
  approvalDraft,
  onSaveApprovalDraft,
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
  isLinkedPanelOpen = false,
  showUnreadCommentMarker = false,
}: OrchestratedWorkspaceProps) {
  const isVisionMode = useVisionMode();
  const isEapMode = useEapMode();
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

  // Approval card layout preview — click the card to switch between the
  // sequential stepper and the original flat "single" grid. Vision requests
  // approvals in sequential steps, so it opens on the stepper.
  const [approvalLayout, setApprovalLayout] = useState<"stepped" | "single">(
    isVisionMode ? "stepped" : "single",
  );

  // However the conversation is shown — the drawer or the pinned card — open it
  // on the newest comment rather than the oldest. Attaching this on the ref
  // covers both, including moving between them, where a flag watching "comments
  // are visible" would stay true throughout and never fire.
  const commentsScrollEl = useRef<HTMLDivElement | null>(null);
  const scrollCommentsToNewest = () =>
    // Wait for layout (and content) before scrolling to the bottom.
    requestAnimationFrame(() => {
      const el = commentsScrollEl.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  const commentsScrollRef = useCallback((el: HTMLDivElement | null) => {
    commentsScrollEl.current = el;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
  }, []);
  // A stage change swaps the thread without remounting the scroller.
  useEffect(() => {
    scrollCommentsToNewest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStage]);
  const [resourcesPreviewEmpty, setResourcesPreviewEmpty] = useState(false);
  const [linkedResourceCount, setLinkedResourceCount] = useState(() =>
    currentStage === "Draft" ? 0 : LINKED_ITEMS.length,
  );
  // Draft approval card toggles between sequential steps (Step 1 / Step 2) and a
  // single flat list of approvers, like the Tasks card's state toggle.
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
                  aria-expanded={isLinkedPanelOpen}
                  aria-controls={
                    isLinkedPanelOpen ? LINKED_RESOURCES_PANEL_ID : undefined
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLinkedResources();
                  }}
                >
                  {isLinkedPanelOpen ? "Hide all" : "Show all"}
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
                  aria-expanded={isLinkedPanelOpen}
                  aria-controls={
                    isLinkedPanelOpen ? LINKED_RESOURCES_PANEL_ID : undefined
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLinkedResources();
                  }}
                >
                  {isLinkedPanelOpen ? "Hide all" : "Show all"}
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
                  Select files or drag and drop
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

    if (!isSchedulePinned) return null;

    // A draft hasn't committed to a window yet, so the card is the picker the
    // creation wizard uses rather than a read-only timeline.
    if (isEditableDraft && onScheduleChange) {
      return (
        <CardSection>
          <PinnedSection requestedAt={scheduleHighlightAt}>
            <StaticWidget>
              <SummaryHeader>
                <WidgetTitle section="schedule">Schedule</WidgetTitle>
                <PinControl section="schedule" onUnpin={onUnpinSchedule} />
              </SummaryHeader>
              <StillOnSelect>
                <ScheduleEditor
                  plannedStart={plannedStart ?? ""}
                  plannedEnd={plannedEnd ?? ""}
                  onChange={onScheduleChange}
                  // Suggested windows belong to picking a slot from scratch in
                  // the wizard; by the draft the window is already chosen.
                  showRecommended={false}
                  compact
                />
              </StillOnSelect>
            </StaticWidget>
          </PinnedSection>
        </CardSection>
      );
    }

    return (
      <CardSection>
        <PinnedSection requestedAt={scheduleHighlightAt}>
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
            onUnpin={onUnpinSchedule}
          />
        </PinnedSection>
      </CardSection>
    );
  };

  // The pinned tasks widget is the full task list, supplied by TicketView. In
  // EAP the slot is the summary row instead, which brings its own card.
  const renderTasksCard = () =>
    pinnedTasksSlot && (
      <CardSection>
        {isEapMode ? (
          pinnedTasksSlot
        ) : (
          <PinnedSection requestedAt={tasksHighlightAt}>
            <StaticWidget>{pinnedTasksSlot}</StaticWidget>
          </PinnedSection>
        )}
      </CardSection>
    );

  // The approvers this stage is waiting on, and how the draft grouped them.
  const stageApprovals =
    currentStage === "Draft" || currentStage === "Approvals"
      ? MOCK_APPROVALS
      : APPROVED_APPROVALS;
  const stepApproverNames = approvalDraft?.steps?.map((step) =>
    step.approvers.map((approver) => approver.name),
  );
  const approvalProgress = getApprovalProgress(
    stageApprovals,
    stepApproverNames,
    approvalLayout,
  );

  // EAP reads the request rather than works in it: how far it has got and who
  // it's with. An approver opens in the side panel rather than replacing the
  // card body the way the pinned GA widget does.
  const renderApprovalsSummaryCard = () => (
    <CardSection>
      <WidgetSummaryRow
        section="approvals"
        title="Approval requests"
        summary={`${approvalProgress.value} of ${approvalProgress.total} ${approvalProgress.unit}`}
        progress={{
          value: approvalProgress.value,
          total: approvalProgress.total,
        }}
        actionLabel="Show all"
        expandedActionLabel="Hide all"
        isActionExpanded={isApprovalsPanelOpen}
        actionControlsId={APPROVALS_PANEL_ID}
        onAction={onToggleApprovals}
      />
    </CardSection>
  );

  const renderApprovalsCard = (canWithdraw: boolean) =>
    isEapMode ? (
      renderApprovalsSummaryCard()
    ) : (
      <CardSection>
        <PinnedSection requestedAt={approvalsHighlightAt}>
          <ApprovalRequestsWidget
            subject={
              approvalDraft?.subject ?? "Approval to proceed with this change"
            }
            description={
              approvalDraft?.description ??
              "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling."
            }
            approvals={stageApprovals}
            stepApproverNames={stepApproverNames}
            layout={approvalLayout}
            // Vision requests approvals in sequential steps, so the card stays
            // on the stepper. Elsewhere it stays a click-to-compare preview.
            onLayoutChange={isVisionMode ? undefined : setApprovalLayout}
            onUnpin={onUnpinApprovals}
            onSelectApproval={onSelectApproval}
            selectedApprovalId={selectedApprovalId}
            onCloseApproval={onCloseApproval}
            canWithdraw={canWithdraw}
          />
        </PinnedSection>
      </CardSection>
    );

  // The tasks slot in the stages that own it: the card when pinned, and the
  // place it left behind when the user unpins it.
  const renderTasksSection = () =>
    isTasksPinned ? renderTasksCard() : null;

  const renderApprovalsSection = () => renderApprovalsCard(true);

  // A conversation has no natural end, so the pinned card caps its height and
  // lets the thread scroll inside rather than pushing the rest of the tab away.
  const renderCommentsCard = () => (
    <CardSection>
      <PinnedSection requestedAt={commentsHighlightAt}>
        <StaticWidget>
          <SummaryHeader>
            <WidgetTitle section="comments">Comments</WidgetTitle>
            <PinControl section="comments" onUnpin={onUnpinComments} />
          </SummaryHeader>
          <PinnedCommentsBody>{commentsBody}</PinnedCommentsBody>
        </StaticWidget>
      </PinnedSection>
    </CardSection>
  );

  // In Draft the request hasn't been sent, so the card is the form itself —
  // the same fields the side panel and the creation wizard use.
  const renderDraftApprovalCard = () => {
    // EAP reads the draft back rather than editing it in place: the approvers,
    // subject, and description as saved, with Edit opening the panel that has
    // the form in it.
    if (isEapMode && approvalDraft) {
      // A draft without steps is a single step, spelled out so the card shows
      // the approvers it holds rather than the widget's two-step example.
      const steps = approvalDraft.steps ?? [
        { id: "step-1", approvers: approvalDraft.approvers },
      ];

      return (
        <ApprovalRequestWidget
          approvalDraft={{ ...approvalDraft, steps }}
          layout={steps.length > 1 ? "stepped" : "single"}
          onEdit={onOpenApprovals}
        />
      );
    }

    return (
      <PinnedSection requestedAt={approvalsHighlightAt}>
        <ApprovalDraftCard onUnpin={onUnpinApprovals}>
          <StillOnSelect>
            <ApprovalDraftEditor
              savedDraft={approvalDraft}
              onSaveDraft={onSaveApprovalDraft}
            />
          </StillOnSelect>
        </ApprovalDraftCard>
      </PinnedSection>
    );
  };

  // A section pinned at a stage that doesn't own it joins the foot of the
  // pinned stack, under the cards the stage put there itself, so newly pinned
  // work always lands with the rest rather than at the bottom of the tab.
  const renderAdHocPinnedSections = () => (
    <>
      {isApprovalsPinned && !approvalsPinByDefault && renderApprovalsCard(false)}
      {isTasksPinned && !tasksPinByDefault && renderTasksCard()}
      {isSchedulePinned && !schedulePinByDefault && renderScheduleSection()}
      {isCommentsPinned && renderCommentsCard()}
    </>
  );

  // The conversation, shared by the comments drawer and the pinned card so
  // both show the same thread rather than two copies drifting apart.
  const commentsBody = (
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
                        Add context, ask a question, or @mention a teammate.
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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
                            <Avatar size="small" backgroundColor="grey">
                              <UserIcon aria-hidden="true" />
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

                <CommentComposer>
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
                      <Avatar size="small" backgroundColor="grey">
                        <UserIcon aria-hidden="true" />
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
                </CommentComposer>
              </TabContent>
  );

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
                      <TabCountTag
                        size="small"
                        hue="grey"
                        isPill
                        $active={selectedTab === "linked"}
                      >
                        <span>{linkedResourceCount}</span>
                      </TabCountTag>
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
                            Fill in any missing details.
                          </ReviewSectionSubtitle>
                        </SectionHeader>
                      )}

                    {/* APPROVAL REQUEST (Draft only, once the playbook preselected
                    approvals) — sits above the description. Clickable to toggle
                    the approvers between sequential steps and a single list. */}
                    {isEditableDraft && approvalDraft && (
                      <CardSection>
                        <DraftOverviewStack>
                          {isApprovalsPinned && renderDraftApprovalCard()}
                          {/* EAP previews the steps ahead as counts and works
                          the list in the side panel. Everywhere else the plan
                          is folded into the tasks card itself, so Draft has one
                          tasks card rather than a preview and a list. */}
                          {isEapMode ? (
                            <DraftTaskPlanWidget />
                          ) : (
                            renderTasksSection()
                          )}
                        </DraftOverviewStack>
                      </CardSection>
                    )}

                    {/* A section pinned here joins the foot of the pinned
                    stack rather than the foot of the tab. */}
                    {currentStage === "Draft" && renderAdHocPinnedSections()}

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
                    {approvalsPinByDefault &&
                      currentStage === "Approvals" &&
                      isApprovalsPinned &&
                      renderApprovalsSection()}

                    {/* DESCRIPTION + ATTACHMENTS (post-Draft) — below the approval
                    request box. Pinned sections stay above the divider so every
                    pinned widget reads as one stack. Terminal states show no
                    divider. */}
                    {currentStage !== "Draft" && (
                      <>
                        {renderAdHocPinnedSections()}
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

          {isCommentsOpen && !isCommentsPinned && (
            <CommentsColumn>
              <CommentsDrawerHeader>
                <MD style={{ margin: 0, fontWeight: 600, fontSize: "16px" }}>
                  Comments
                </MD>
                {onPinComments && (
                  <Tooltip content="Pin to details">
                    <WidgetIconButton
                      aria-label="Pin comments to details"
                      onClick={onPinComments}
                    >
                      <PinIcon />
                    </WidgetIconButton>
                  </Tooltip>
                )}
              </CommentsDrawerHeader>
              {commentsBody}
            </CommentsColumn>
          )}
        </WorkspaceBody>
      </Tabs>
    </FullHeightTabs>
  );
}
