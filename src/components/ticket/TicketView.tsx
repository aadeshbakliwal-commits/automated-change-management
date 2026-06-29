import { useState } from "react";
import styled from "styled-components";
import {
  getColor,
  IconButton,
  Item,
  Menu,
  Stepper,
  Tag,
  ThemeProvider,
  ToggleIconButton,
} from "@zendesk-ui/react-components";
import OverflowIcon from "@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react";
import ArrowLeftIcon from "@zendeskgarden/svg-icons/src/16/arrow-left-stroke.svg?react";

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

import RiskAssessmentGauge from "./RiskAssessmentGauge";
import ChangeMetadata from "./ChangeMetadata";
import ScheduleGate from "./ScheduleGate";
import LinkedContextWidget from "./LinkedContextWidget";
import SupplementalConversation from "./SupplementalConversation";
import StateTransitionControls from "./StateTransitionControls";
import AppsBar from "./AppsBar";
import CustomTasksPanel from "./CustomTasksPanel";
import ApprovalRequestPanel from "./ApprovalRequestPanel";
import ApprovalRequestsList from "./ApprovalRequestsList";
import RecommendationDetailsPanel from "./RecommendationDetailsPanel";
import OrchestratedWorkspace from "./OrchestratedWorkspace";
export type Stage =
  | "Draft"
  | "Review"
  | "Scheduled"
  | "Implementation"
  | "Post-Implementation";

export interface LinkedTicket {
  ticketNumber: string;
  status: "Open" | "Pending" | "Solved";
  assignee: {
    name: string;
    avatarUrl: string;
  };
}

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  isAdHoc: boolean;
  stage?: Stage | null; // Optional - untagged tasks appear in "General tasks"
  completedAt?: Date;
  linkedTicket?: LinkedTicket;
}

export interface Comment {
  id: string;
  author: string;
  timestamp: Date;
  content: string;
  avatarUrl?: string;
  stage?: string;
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;

  /* Flora sizes icon-button glyphs at 20px; this page uses 16px Garden icons, so
     pin them to their native size. The doubled && outranks Flora's own rule. */
  && [data-garden-id="buttons.icon"] {
    width: 16px;
    height: 16px;
  }
`;

const ContentRow = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const MainArea = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

const StickyHeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  z-index: 10;
  background: white;
  flex-shrink: 0;
`;

const ConsolidatedHeader = styled.div`
  padding: 16px 20px 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const HeaderLeft = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const Title = styled.h2`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.default" })};
`;

const MetaInfo = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.subtle" })};
`;

const AuditSubtitle = styled.div`
  font-size: 12px;
  margin-top: 2px;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.subtle" })};
`;

const HeaderRight = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const CenterArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
`;

const ExecutionColumn = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: white;
  min-width: 0;
  position: relative;
`;

const IntelligenceColumn = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: white;
  border-left: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
  position: relative;
  z-index: 0;
`;

const Section = styled.div`
  border-bottom: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};

  &:last-child {
    border-bottom: none;
  }
`;

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    title: "Review security implications",
    description:
      "Assess OAuth 2.0 implementation for potential vulnerabilities.",
    completed: true,
    isAdHoc: false,
    stage: "Review",
    completedAt: new Date("2026-05-15T09:30:00"),
  },
  {
    id: 2,
    title: "Obtain security team approval",
    description:
      "Security review completed. Ensure all authentication endpoints are properly secured and follow OAuth 2.0 standards.",
    completed: true,
    isAdHoc: false,
    stage: "Review",
    completedAt: new Date("2026-05-15T12:00:00"),
  },
  {
    id: 3,
    title: "Schedule deployment window",
    description:
      "Coordinate with DevOps to schedule deployment during approved maintenance window. Confirm rollback procedures are in place.",
    completed: false,
    isAdHoc: false,
    stage: "Scheduled",
  },
  {
    id: 4,
    title: "Complete pre-deployment testing",
    description:
      "Verify all test cases pass in staging environment including unit tests, integration tests, and end-to-end authentication flows.",
    completed: true,
    isAdHoc: false,
    stage: "Implementation",
    completedAt: new Date("2026-05-15T16:00:00"),
  },
  {
    id: 5,
    title: "Deploy API changes to staging",
    description:
      "Deploy updated authentication API endpoints to staging environment for final validation before production rollout.",
    completed: false,
    isAdHoc: false,
    stage: "Implementation",
    linkedTicket: {
      ticketNumber: "#702",
      status: "Pending",
      assignee: {
        name: "Sam Rodriguez",
        avatarUrl: "https://i.pravatar.cc/24?u=sam",
      },
    },
  },
  {
    id: 8,
    title: "Deploy to production",
    description: "Execute deployment runbook and monitor for errors.",
    completed: false,
    isAdHoc: false,
    stage: "Implementation",
  },
  {
    id: 6,
    title: "Update runbook documentation",
    description:
      "Document any changes to authentication endpoints, token formats, or breaking changes for downstream consumers.",
    completed: false,
    isAdHoc: false,
    stage: null, // No stage - appears in "General tasks"
    linkedTicket: {
      ticketNumber: "#643",
      status: "Open",
      assignee: {
        name: "Chloe Jones",
        avatarUrl: "https://i.pravatar.cc/24?u=chloe",
      },
    },
  },
  {
    id: 7,
    title: "Notify stakeholders",
    description: "Send deployment notification to all affected teams.",
    completed: false,
    isAdHoc: false,
    stage: null, // No stage - cross-cutting concern
  },
];

const STATUS_HUE: Record<Stage, string> = {
  Draft: "grey",
  Review: "blue",
  Scheduled: "yellow",
  Implementation: "green",
  "Post-Implementation": "green",
};

interface TicketViewProps {
  onBack?: () => void;
  title?: string;
  changeId?: string;
  status?: Stage;
}

export default function TicketView({
  onBack,
  title,
  changeId,
  status,
}: TicketViewProps) {
  const currentStatus: Stage = status ?? "Review";
  const stages: Stage[] = [
    "Draft",
    "Review",
    "Scheduled",
    "Implementation",
    "Post-Implementation",
  ];
  const currentStageIndex = stages.indexOf(currentStatus as Stage);
  const [selectedTab, setSelectedTab] = useState("details");
  const [isChangeManagementOpen, setIsChangeManagementOpen] = useState(true);
  const [isTasksPanelOpen, setIsTasksPanelOpen] = useState(false);
  const [isApprovalsPanelOpen, setIsApprovalsPanelOpen] = useState(false);
  const [isCommentsPanelOpen, setIsCommentsPanelOpen] = useState(false);
  const [selectedApprovalId, setSelectedApprovalId] = useState<string | null>(
    null,
  );
  const [isRecommendationPanelOpen, setIsRecommendationPanelOpen] =
    useState(false);
  const [selectedRecommendationId, setSelectedRecommendationId] = useState<
    string | null
  >(null);
  const [showSummary, setShowSummary] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [comments, setComments] = useState<Comment[]>([
    {
      id: "1",
      author: "Riley Green",
      timestamp: new Date("2026-05-15T10:30:00"),
      content:
        "Initial assessment looks good. Security team has been notified.",
      stage: "Review",
    },
    {
      id: "2",
      author: "Carol Davis",
      timestamp: new Date("2026-05-15T14:15:00"),
      content:
        "Approved from infrastructure perspective. We have capacity for this deployment.",
      stage: "Review",
    },
  ]);

  const handleToggleChangeManagement = () => {
    if (!isChangeManagementOpen && isTasksPanelOpen) {
      setIsTasksPanelOpen(false);
    }
    if (!isChangeManagementOpen && isApprovalsPanelOpen) {
      setIsApprovalsPanelOpen(false);
    }
    if (!isChangeManagementOpen && isRecommendationPanelOpen) {
      setIsRecommendationPanelOpen(false);
    }
    if (!isChangeManagementOpen && isCommentsPanelOpen) {
      setIsCommentsPanelOpen(false);
    }
    setIsChangeManagementOpen(!isChangeManagementOpen);
  };

  const handleToggleComments = () => {
    if (!isCommentsPanelOpen) {
      setIsChangeManagementOpen(false);
      setIsTasksPanelOpen(false);
      setIsApprovalsPanelOpen(false);
      setIsRecommendationPanelOpen(false);
    }
    setIsCommentsPanelOpen(!isCommentsPanelOpen);
  };

  const handleToggleTasks = () => {
    if (!isTasksPanelOpen && isChangeManagementOpen) {
      setIsChangeManagementOpen(false);
    }
    if (!isTasksPanelOpen && isApprovalsPanelOpen) {
      setIsApprovalsPanelOpen(false);
    }
    if (!isTasksPanelOpen && isRecommendationPanelOpen) {
      setIsRecommendationPanelOpen(false);
    }
    if (!isTasksPanelOpen && isCommentsPanelOpen) {
      setIsCommentsPanelOpen(false);
    }
    setIsTasksPanelOpen(!isTasksPanelOpen);
  };

  const handleToggleApprovals = () => {
    if (!isApprovalsPanelOpen && isChangeManagementOpen) {
      setIsChangeManagementOpen(false);
    }
    if (!isApprovalsPanelOpen && isTasksPanelOpen) {
      setIsTasksPanelOpen(false);
    }
    if (!isApprovalsPanelOpen && isRecommendationPanelOpen) {
      setIsRecommendationPanelOpen(false);
    }
    if (!isApprovalsPanelOpen && isCommentsPanelOpen) {
      setIsCommentsPanelOpen(false);
    }
    setIsApprovalsPanelOpen(!isApprovalsPanelOpen);
  };

  const [shouldStartAddTask, setShouldStartAddTask] = useState(false);

  const handleOpenTasksPanel = () => {
    if (isChangeManagementOpen) {
      setIsChangeManagementOpen(false);
    }
    if (isApprovalsPanelOpen) {
      setIsApprovalsPanelOpen(false);
    }
    if (isRecommendationPanelOpen) {
      setIsRecommendationPanelOpen(false);
    }
    if (isCommentsPanelOpen) {
      setIsCommentsPanelOpen(false);
    }
    setIsTasksPanelOpen(true);
  };

  const handleOpenTasksPanelWithAdd = () => {
    handleOpenTasksPanel();
    setShouldStartAddTask(true);
  };

  const handleOpenRecommendationPanel = (recommendationId: string) => {
    if (isChangeManagementOpen) {
      setIsChangeManagementOpen(false);
    }
    if (isTasksPanelOpen) {
      setIsTasksPanelOpen(false);
    }
    if (isApprovalsPanelOpen) {
      setIsApprovalsPanelOpen(false);
    }
    if (isCommentsPanelOpen) {
      setIsCommentsPanelOpen(false);
    }
    setSelectedRecommendationId(recommendationId);
    setIsRecommendationPanelOpen(true);
  };

  return (
    <ThemeProvider>
      <Container>
      <ContentRow>
        <MainArea>
          {/* Main Content Area */}
          <MainContent>
            <CenterArea>
              {/* ORCHESTRATED WORKSPACE - Tabbed layout with Details, Validation, Timeline */}
              <OrchestratedWorkspace
                headerContent={
                  <StickyHeaderWrapper>
                    <ConsolidatedHeader>
                      <HeaderLeft>
                        {selectedTab === "timeline" ? (
                          <>
                            <IconButton
                              aria-label="Back to details"
                              size="small"
                              isBasic
                              isPill={false}
                              onClick={() => setSelectedTab("details")}
                            >
                              <ArrowLeftIcon />
                            </IconButton>
                            <div>
                              <Title>Audit log</Title>
                              <AuditSubtitle>
                                {title ?? "Auth Service Upgrade - Q2 2026"} ·{" "}
                                {changeId ?? "CHG-1234"}
                              </AuditSubtitle>
                            </div>
                          </>
                        ) : (
                          <>
                            <Title>
                              {title ?? "Auth Service Upgrade - Q2 2026"}
                            </Title>
                            <MetaInfo>
                              <span>{changeId ?? "CHG-1234"}</span>
                              <Tag hue={STATUS_HUE[currentStatus]} size="medium">
                                <span>{currentStatus}</span>
                              </Tag>
                            </MetaInfo>
                          </>
                        )}
                      </HeaderLeft>
                      <HeaderRight>
                        <ToggleIconButton
                          aria-label={
                            showSummary
                              ? "Hide ticket summary"
                              : "Show ticket summary"
                          }
                          size="small"
                          isPressed={showSummary}
                          onClick={() => setShowSummary(!showSummary)}
                          isPill={false}
                        >
                          <AISummaryIcon />
                        </ToggleIconButton>
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="More"
                              size="small"
                              isPill={false}
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                          zIndex={10}
                        >
                          <Item
                            value="audit-log"
                            onClick={() => setSelectedTab("timeline")}
                          >
                            Show audit log
                          </Item>
                          <Item value="delete" type="danger">
                            Delete change request
                          </Item>
                        </Menu>
                      </HeaderRight>
                    </ConsolidatedHeader>
                  </StickyHeaderWrapper>
                }
                currentStage={currentStatus as Stage}
                stages={stages}
                tasks={tasks}
                comments={comments}
                selectedTab={selectedTab}
                setSelectedTab={setSelectedTab}
                showSummary={showSummary}
                onToggleSummary={() => setShowSummary(!showSummary)}
                onTaskToggle={(taskId) => {
                  setTasks(
                    tasks.map((task) =>
                      task.id === taskId
                        ? { ...task, completed: !task.completed }
                        : task,
                    ),
                  );
                }}
                onOpenTasksPanel={handleOpenTasksPanel}
                onOpenTasksPanelWithAdd={handleOpenTasksPanelWithAdd}
                onSelectApproval={(approvalId) => {
                  if (isChangeManagementOpen) {
                    setIsChangeManagementOpen(false);
                  }
                  if (isTasksPanelOpen) {
                    setIsTasksPanelOpen(false);
                  }
                  setSelectedApprovalId(approvalId);
                  setIsApprovalsPanelOpen(true);
                }}
                onSelectRecommendation={handleOpenRecommendationPanel}
                isCommentsOpen={isCommentsPanelOpen}
              />
            </CenterArea>

            {/* Tasks Panel */}
            {isTasksPanelOpen && (
              <CustomTasksPanel
                tasks={tasks}
                setTasks={setTasks}
                startAddingTask={shouldStartAddTask}
                onAddTaskStarted={() => setShouldStartAddTask(false)}
              />
            )}

            {/* Approvals Panel */}
            {isApprovalsPanelOpen &&
              (selectedApprovalId ? (
                <ApprovalRequestPanel
                  onClose={() => setSelectedApprovalId(null)}
                  approvalId={selectedApprovalId}
                />
              ) : (
                <ApprovalRequestsList
                  onSelectApproval={(id) => setSelectedApprovalId(id)}
                />
              ))}

            {/* Recommendation Details Panel */}
            {isRecommendationPanelOpen && selectedRecommendationId && (
              <RecommendationDetailsPanel
                recommendation={
                  selectedRecommendationId === "dba-approval"
                    ? {
                        id: "dba-approval",
                        title: "Add secondary DBA approval before proceeding",
                        benefit: "Could reduce deployment failures by 14%",
                        tags: [
                          { label: "Pattern detected", hue: "yellow" },
                          { label: "Approvals", hue: "grey" },
                        ],
                        rationale:
                          "Analysis of 48,200 similar authentication service changes over the past 6 months shows a 14% failure rate. Changes that included a secondary DBA approval had significantly lower failure rates, particularly for database schema modifications and migration scripts.",
                        insights: [
                          "Authentication service changes have higher risk due to their critical nature",
                          "Database rollback scripts require DBA expertise to validate",
                          "Similar OAuth migrations in your organization had 3 incidents in the past quarter",
                        ],
                        nextSteps: [
                          "Request approval from Database Team via the Approvals panel",
                          "Share the rollback scripts for DBA review",
                          "Schedule a 15-minute sync to walk through the migration plan",
                        ],
                        context:
                          "48,200 authentication changes from July 16, 2025 to January 23, 2026",
                      }
                    : {
                        id: "token-docs",
                        title: "Document manual token issuance procedures",
                        benefit: "Ensures complete backout plan coverage",
                        tags: [
                          { label: "Verification needed", hue: "blue" },
                          { label: "Documentation", hue: "grey" },
                        ],
                        rationale:
                          "Your backout plan references rollback scripts (db/rollback/oauth_v1_revert.sql) but doesn't specify how to handle active user sessions or issue temporary OAuth 1.0 tokens if users are locked out during rollback.",
                        insights: [
                          "Session invalidation could affect 12,000+ active users",
                          "OAuth 1.0 token generation may require manual intervention post-rollback",
                          "Similar incidents took 2-4 hours longer to resolve due to missing fallback procedures",
                        ],
                        nextSteps: [
                          "Document the manual token issuance process in the runbook",
                          "Add a section to the backout plan covering session recovery",
                          "Verify the identity team has access to token generation tools",
                        ],
                        context:
                          "Backout plan analysis and historical incident review",
                      }
                }
                onClose={() => {
                  setIsRecommendationPanelOpen(false);
                  setSelectedRecommendationId(null);
                }}
              />
            )}
          </MainContent>
        </MainArea>

        {/* CONTEXT PANEL (Intelligence Column) - extends to top */}
        {isChangeManagementOpen && (
          <IntelligenceColumn>
            {/* Change Metadata - Basic Info, People, Impact */}
            <Section>
              <ChangeMetadata />
            </Section>

            {/* Risk & Policy */}
            <Section>
              <RiskAssessmentGauge score={35} />
            </Section>

            {/* Schedule Gate */}
            <Section>
              <ScheduleGate hasConflict={false} />
            </Section>

            {/* System Context */}
            <Section>
              <LinkedContextWidget />
            </Section>
          </IntelligenceColumn>
        )}

        {/* Apps Dock on far right - extends to top */}
        <AppsBar
          isChangeManagementOpen={isChangeManagementOpen}
          onToggleChangeManagement={handleToggleChangeManagement}
          isCommentsOpen={isCommentsPanelOpen}
          onToggleComments={handleToggleComments}
          isTasksPanelOpen={isTasksPanelOpen}
          onToggleTasks={handleToggleTasks}
          isApprovalsPanelOpen={isApprovalsPanelOpen}
          onToggleApprovals={handleToggleApprovals}
        />
      </ContentRow>

      {/* Bottom: State Transition Controls */}
      <StateTransitionControls status={currentStatus} />
      </Container>
    </ThemeProvider>
  );
}
