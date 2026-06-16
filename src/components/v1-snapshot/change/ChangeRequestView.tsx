import styled from 'styled-components';
import StatusProgressChevron from './StatusProgressChevron';
import AlertBanner from './AlertBanner';
import ParallelApprovalGrid from './ParallelApprovalGrid';
import TaskImplementationList from './TaskImplementationList';
import ChangeTechnicalDetails from './ChangeTechnicalDetails';
import RiskScoreGauge from './RiskScoreGauge';
import TechnicalContextLinks from './TechnicalContextLinks';
import MinimizedConversationThread from './MinimizedConversationThread';
import ActionControlBar from './ActionControlBar';
import { PALETTE } from '@zendeskgarden/react-theming';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: ${PALETTE.grey[200]};
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
  min-height: 0;
  gap: 16px;
  padding: 16px;
`;

const CenterColumn = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  gap: 16px;
`;

const RightSidebar = styled.div`
  width: 320px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  gap: 16px;
`;

export default function ChangeRequestView() {
  return (
    <Container>
      {/* Header Strip: Status Progress */}
      <StatusProgressChevron />

      {/* Main Layout */}
      <MainContent>
        {/* Main Panel (Center Column) - Process-First */}
        <CenterColumn>
          <AlertBanner />
          <ParallelApprovalGrid />
          <TaskImplementationList />
          <ChangeTechnicalDetails />
        </CenterColumn>

        {/* Right Sidebar - Context & Minimized Conversation */}
        <RightSidebar>
          <RiskScoreGauge />
          <TechnicalContextLinks />
          <MinimizedConversationThread />
        </RightSidebar>
      </MainContent>

      {/* Bottom Action Bar - State Machine Controls */}
      <ActionControlBar status="Review" />
    </Container>
  );
}
