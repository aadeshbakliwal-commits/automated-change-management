import { ToggleIconButton } from '@zendeskgarden/react-buttons';
import styled from 'styled-components';
import ClipboardListIcon from '@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react';
import SearchIcon from '@zendeskgarden/svg-icons/src/16/document-search-stroke.svg?react';
import BookIcon from '@zendeskgarden/svg-icons/src/16/book-open-stroke.svg?react';
import MessageIcon from '@zendeskgarden/svg-icons/src/16/speech-bubble-conversation-stroke.svg?react';
import MegaphoneIcon from '@zendeskgarden/svg-icons/src/16/megaphone-stroke.svg?react';
import StampIcon from '@zendeskgarden/svg-icons/src/16/stamp-stroke.svg?react';
import CheckIcon from '@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react';
import LightbulbIcon from '@zendeskgarden/svg-icons/src/16/lightbulb-stroke.svg?react';
import GridIcon from '@zendeskgarden/svg-icons/src/16/grid-2x2-stroke.svg?react';
import MonitorIcon from '@zendeskgarden/svg-icons/src/16/monitor-stroke.svg?react';
import PlusIcon from '@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react';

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

const Divider = styled.div`
  width: 24px;
  height: 1px;
  background: #d8dcde;
  margin: 4px 0;
`;

interface AppsBarProps {
  isChangeManagementOpen: boolean;
  onToggleChangeManagement: () => void;
  isTasksPanelOpen: boolean;
  onToggleTasks: () => void;
  isApprovalsPanelOpen: boolean;
  onToggleApprovals: () => void;
  isRecommendationsPanelOpen: boolean;
  onToggleRecommendations: () => void;
}

export default function AppsBar({
  isChangeManagementOpen,
  onToggleChangeManagement,
  isTasksPanelOpen,
  onToggleTasks,
  isApprovalsPanelOpen,
  onToggleApprovals,
  isRecommendationsPanelOpen,
  onToggleRecommendations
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
        <ToggleIconButton aria-label="Search" isBasic isPill={false} size="small">
          <SearchIcon />
        </ToggleIconButton>
      </AppButton>
      <AppButton>
        <ToggleIconButton aria-label="Knowledge" isBasic isPill={false} size="small">
          <BookIcon />
        </ToggleIconButton>
      </AppButton>
      <AppButton>
        <ToggleIconButton aria-label="Messages" isBasic isPill={false} size="small">
          <MessageIcon />
        </ToggleIconButton>
      </AppButton>
      <AppButton>
        <ToggleIconButton aria-label="Announcements" isBasic isPill={false} size="small">
          <MegaphoneIcon />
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
          aria-label="Recommendations"
          isBasic
          isPill={false}
          size="small"
          isPressed={isRecommendationsPanelOpen}
          onClick={(e) => {
            e.preventDefault();
            onToggleRecommendations();
          }}
        >
          <LightbulbIcon />
        </ToggleIconButton>
      </AppButton>
      <AppButton>
        <ToggleIconButton aria-label="All apps" isBasic isPill={false} size="small">
          <GridIcon />
        </ToggleIconButton>
      </AppButton>
      <AppButton>
        <ToggleIconButton aria-label="Integrations" isBasic isPill={false} size="small">
          <MonitorIcon />
        </ToggleIconButton>
      </AppButton>

      <Divider />

      <AppButton>
        <ToggleIconButton aria-label="Add app" isBasic isPill={false} size="small">
          <PlusIcon />
        </ToggleIconButton>
      </AppButton>
    </Container>
  );
}
