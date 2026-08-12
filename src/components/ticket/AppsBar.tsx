import {
  DEFAULT_THEME,
  ToggleIconButton,
  PALETTE,
  getColor,
} from "@zendesk-ui/react-components";
import styled, { css } from "styled-components";
import DocumentSearchIcon from "@zendeskgarden/svg-icons/src/16/document-search-stroke.svg?react";
import MessageIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-plain-stroke.svg?react";
import StampIcon from "@zendeskgarden/svg-icons/src/16/stamp-stroke.svg?react";
import CheckIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import CalendarIcon from "@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react";
import PinFillIcon from "../../icons/central-icon-system/pin-fill.svg?react";

const RAIL_WIDTH = 48;
const RAIL_PADDING = DEFAULT_THEME.space.xs;

const Container = styled.div`
  width: ${RAIL_WIDTH}px;
  min-width: ${RAIL_WIDTH}px;
  max-width: ${RAIL_WIDTH}px;
  background: transparent;
  border-left: 1px solid #d8dcde;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${RAIL_PADDING};
  gap: 12px;
  overflow-y: auto;
  flex-shrink: 0;
  height: 100%;
`;

// Short enough to read as a break inside the column rather than a second edge
// running alongside the rail's own border.
const PinnedDivider = styled.div`
  flex-shrink: 0;
  width: 16px;
  height: 1px;
  background: ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
`;

// A relative wrapper so the notification dot and pin badge can anchor to the
// icon button.
const AppButton = styled.div<{ $hasUpdate?: boolean }>`
  position: relative;

  ${(p) =>
    p.$hasUpdate &&
    css`
      &::after {
        content: "";
        position: absolute;
        top: 3px;
        right: 3px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: ${PALETTE.red[600]};
        box-shadow: 0 0 0 2px ${PALETTE.white};
        pointer-events: none;
      }
    `}
`;

// A pinned section says so twice: it sits below the divider at the foot of the
// rail, and carries this badge in the icon's corner.
const PinBadge = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: ${(p) =>
    getColor({ theme: p.theme, variable: "background.default" })};
  color: ${(p) =>
    getColor({ theme: p.theme, variable: "foreground.primary" })};
  pointer-events: none;

  svg {
    width: 13px;
    height: 13px;
  }
`;

interface AppsBarProps {
  isChangeManagementOpen: boolean;
  onToggleChangeManagement: () => void;
  isCommentsOpen: boolean;
  onToggleComments: () => void;
  isTasksPanelOpen: boolean;
  onToggleTasks: () => void;
  isApprovalsPanelOpen: boolean;
  onToggleApprovals: () => void;
  // Show a red notification dot when there are unread comments / pending approvals.
  hasCommentsUpdate?: boolean;
  hasApprovalsUpdate?: boolean;
  // Section is pinned into the Details tab, so its side panel is unavailable
  // until the icon (or the widget's unpin button) releases it.
  isApprovalsPinned?: boolean;
  isTasksPinned?: boolean;
  isCommentsPinned?: boolean;
  // The schedule has no side panel, so it only ever appears in the rail as a
  // pinned app. Clicking it points at the card it was pinned to.
  isSchedulePinned?: boolean;
  onShowSchedule?: () => void;
}

type App = {
  id: string;
  label: string;
  Icon: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
  isOpen: boolean;
  onToggle: () => void;
  isPinned: boolean;
  hasUpdate: boolean;
};

export default function AppsBar({
  isChangeManagementOpen,
  onToggleChangeManagement,
  isCommentsOpen,
  onToggleComments,
  isTasksPanelOpen,
  onToggleTasks,
  isApprovalsPanelOpen,
  onToggleApprovals,
  hasCommentsUpdate = false,
  hasApprovalsUpdate = false,
  isApprovalsPinned = false,
  isTasksPinned = false,
  isCommentsPinned = false,
  isSchedulePinned = false,
  onShowSchedule,
}: AppsBarProps) {
  // Comments sit last: the three above are the change itself, this is the
  // conversation around it.
  const apps: App[] = [
    {
      id: "change-management",
      label: "Change management",
      Icon: DocumentSearchIcon,
      isOpen: isChangeManagementOpen,
      onToggle: onToggleChangeManagement,
      isPinned: false,
      hasUpdate: false,
    },
    {
      id: "approvals",
      label: "Approvals",
      Icon: StampIcon,
      isOpen: isApprovalsPanelOpen,
      onToggle: onToggleApprovals,
      isPinned: isApprovalsPinned,
      hasUpdate: hasApprovalsUpdate,
    },
    {
      id: "tasks",
      label: "Tasks",
      Icon: CheckIcon,
      isOpen: isTasksPanelOpen,
      onToggle: onToggleTasks,
      isPinned: isTasksPinned,
      hasUpdate: false,
    },
    // Sits between tasks and comments so the rail keeps its order once the
    // schedule joins it, and drops out again the moment it is unpinned.
    ...(isSchedulePinned
      ? [
          {
            id: "schedule",
            label: "Scheduled dates",
            Icon: CalendarIcon,
            isOpen: false,
            onToggle: onShowSchedule ?? (() => {}),
            isPinned: true,
            hasUpdate: false,
          },
        ]
      : []),
    {
      id: "comments",
      label: "Comments",
      Icon: MessageIcon,
      isOpen: isCommentsOpen,
      onToggle: onToggleComments,
      isPinned: isCommentsPinned,
      hasUpdate: hasCommentsUpdate,
    },
  ];

  const renderApp = (app: App) => (
    <AppButton key={app.id} $hasUpdate={app.hasUpdate}>
      <ToggleIconButton
        aria-label={app.isPinned ? `${app.label}, pinned` : app.label}
        isBasic
        isPill={false}
        size="small"
        isPressed={app.isOpen}
        onClick={(e) => {
          e.preventDefault();
          app.onToggle();
        }}
      >
        <app.Icon />
      </ToggleIconButton>
      {app.isPinned && (
        <PinBadge aria-hidden="true">
          <PinFillIcon />
        </PinBadge>
      )}
    </AppButton>
  );

  const pinned = apps.filter((app) => app.isPinned);

  return (
    <Container>
      {apps.filter((app) => !app.isPinned).map(renderApp)}
      {pinned.length > 0 && <PinnedDivider aria-hidden="true" />}
      {pinned.map(renderApp)}
    </Container>
  );
}
