import { ToggleIconButton } from "@zendesk-ui/react-components";
import styled from "styled-components";
import ClipboardListIcon from "@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react";
import MessageIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-conversation-stroke.svg?react";
import StampIcon from "@zendeskgarden/svg-icons/src/16/stamp-stroke.svg?react";
import CheckIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";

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

const AppButton = styled.div``;

interface AppsBarProps {
  isChangeManagementOpen: boolean;
  onToggleChangeManagement: () => void;
  isCommentsOpen: boolean;
  onToggleComments: () => void;
  isTasksPanelOpen: boolean;
  onToggleTasks: () => void;
  isApprovalsPanelOpen: boolean;
  onToggleApprovals: () => void;
  isLinkedOpen: boolean;
  onToggleLinked: () => void;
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
  isLinkedOpen,
  onToggleLinked,
}: AppsBarProps) {
  return (
    <Container>
      <AppButton>
        <ToggleIconButton
          aria-label="Change Management"
          isPill={false}
          size="small"
          isBasic
          isPressed={isChangeManagementOpen}
          onClick={(e) => {
            e.preventDefault();
            onToggleChangeManagement();
          }}
        >
          <ClipboardListIcon />
        </ToggleIconButton>
      </AppButton>
      <AppButton>
        <ToggleIconButton
          aria-label="Comments"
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
      </AppButton>
      <AppButton>
        <ToggleIconButton
          aria-label="Approvals"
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
      </AppButton>
      <AppButton>
        <ToggleIconButton
          aria-label="Tasks"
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
      </AppButton>
      <AppButton>
        <ToggleIconButton
          aria-label="Linked resources"
          isBasic
          isPill={false}
          size="small"
          isPressed={isLinkedOpen}
          onClick={(e) => {
            e.preventDefault();
            onToggleLinked();
          }}
        >
          <LinkIcon />
        </ToggleIconButton>
      </AppButton>
    </Container>
  );
}
