import { ToggleIconButton, PALETTE, getColor } from "@zendesk-ui/react-components";
import styled, { css } from "styled-components";
import DocumentSearchIcon from "@zendeskgarden/svg-icons/src/16/document-search-stroke.svg?react";
import MessageIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-plain-stroke.svg?react";
import StampIcon from "@zendeskgarden/svg-icons/src/16/stamp-stroke.svg?react";
import CheckIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import PinFillIcon from "../../icons/central-icon-system/pin-fill.svg?react";

const Container = styled.div`
  width: 48px;
  min-width: 48px;
  max-width: 48px;
  background: transparent;
  border-left: 1px solid #d8dcde;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  gap: 12px;
  overflow-y: auto;
  flex-shrink: 0;
  height: 100%;
`;

// A relative wrapper so the notification dot can anchor to the icon button.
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

// Marks a section that lives in the Details tab rather than in its side panel.
const PinBadge = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${PALETTE.white};
  color: ${(p) =>
    getColor({ theme: p.theme, variable: "foreground.primary" })};
  pointer-events: none;

  svg {
    width: 9px;
    height: 9px;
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
}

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
}: AppsBarProps) {
  return (
    <Container>
      <AppButton>
        <ToggleIconButton
          aria-label="Change management"
          isPill={false}
          size="small"
          isBasic
          isPressed={isChangeManagementOpen}
          onClick={(e) => {
            e.preventDefault();
            onToggleChangeManagement();
          }}
        >
          <DocumentSearchIcon />
        </ToggleIconButton>
      </AppButton>
      <AppButton $hasUpdate={hasApprovalsUpdate}>
        <ToggleIconButton
          aria-label={isApprovalsPinned ? "Approvals, pinned" : "Approvals"}
          isBasic
          isPill={false}
          size="small"
          isPressed={isApprovalsPanelOpen}
          onClick={(e) => {
            e.preventDefault();
            onToggleApprovals();
          }}
        >
          <StampIcon />
        </ToggleIconButton>
        {isApprovalsPinned && (
          <PinBadge aria-hidden="true">
            <PinFillIcon />
          </PinBadge>
        )}
      </AppButton>
      <AppButton>
        <ToggleIconButton
          aria-label={isTasksPinned ? "Tasks, pinned" : "Tasks"}
          isBasic
          isPill={false}
          size="small"
          isPressed={isTasksPanelOpen}
          onClick={(e) => {
            e.preventDefault();
            onToggleTasks();
          }}
        >
          <CheckIcon />
        </ToggleIconButton>
        {isTasksPinned && (
          <PinBadge aria-hidden="true">
            <PinFillIcon />
          </PinBadge>
        )}
      </AppButton>
      {/* Comments sit last: the three above are the change itself, this is the
          conversation around it. */}
      <AppButton $hasUpdate={hasCommentsUpdate}>
        <ToggleIconButton
          aria-label={isCommentsPinned ? "Comments, pinned" : "Comments"}
          isBasic
          isPill={false}
          size="small"
          isPressed={isCommentsOpen}
          onClick={(e) => {
            e.preventDefault();
            onToggleComments();
          }}
        >
          <MessageIcon />
        </ToggleIconButton>
        {isCommentsPinned && (
          <PinBadge aria-hidden="true">
            <PinFillIcon />
          </PinBadge>
        )}
      </AppButton>
    </Container>
  );
}
