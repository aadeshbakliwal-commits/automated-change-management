import { useState } from "react";
import styled from "styled-components";

import {
  Accordion,
  Anchor,
  Avatar,
  Button,
  Code,
  IconButton,
  Item,
  LG,
  MD,
  Menu,
  PALETTE,
  Progress,
  SM,
  Stepper,
  Tabs,
  Tag,
  Textarea,
  Well,
  XXL,
} from "@zendesk-ui/react-components";

import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";
import OverflowIcon from "@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react";
import ReloadIcon from "@zendeskgarden/svg-icons/src/16/reload-stroke.svg?react";
import XIcon from "@zendeskgarden/svg-icons/src/16/x-stroke.svg?react";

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
import type { Task, Comment, Stage } from "./TicketView";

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

/* Comments live in a right-side panel (opened from the apps dock) rather than a
   tab. It overlays the workspace and has its own header + close. */
const CommentsDrawer = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 380px;
  max-width: 100%;
  background: #ffffff;
  border-left: 1px solid #d8dcde;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.08);
  z-index: 20;
  display: flex;
  flex-direction: column;
  min-height: 0;
`;

const CommentsDrawerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #d8dcde;
  flex-shrink: 0;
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

const SummarySection = styled.div`
  padding: 0 20px 16px 20px;
  background: white;
`;

const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
`;

const SummaryContent = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
`;

const SummaryTextWrapper = styled.div`
  color: ${PALETTE.grey[700]};
`;

const SummaryText = styled.span<{ isExpanded: boolean }>`
  ${(props) =>
    !props.isExpanded &&
    `
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `}
`;

const ShowMoreButton = styled.button`
  background: none;
  border: none;
  color: ${PALETTE.blue[700]};
  cursor: pointer;
  padding: 0;
  font-size: inherit;
  font-weight: 400;
  display: inline;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
`;

const SummaryActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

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

const SectionHeader = styled.div`
  margin-bottom: 16px;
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
  gap: 24px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const InfoLabel = styled.div`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
  min-width: 140px;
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

const RecommendationCard = styled(Well)`
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  gap: 16px;
  align-items: center;
  background: linear-gradient(
    135deg,
    rgba(226, 219, 237, 0.3) 0%,
    rgba(208, 218, 243, 0.3) 50%,
    rgba(246, 245, 244, 0.2) 100%
  );
  border: 1px solid rgba(226, 219, 237, 0.4);

  &:last-child {
    margin-bottom: 0;
  }
`;

const RecommendationContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const RecommendationTitle = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const RecommendationBenefit = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin-bottom: 8px;
`;

const RecommendationTags = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const CommentContainer = styled.div`
  display: flex;
  gap: 12px;
  position: relative;

  &:hover .comment-actions {
    opacity: 1;
  }
`;

const CommentActions = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  opacity: 0;
  transition: opacity 0.2s;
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

const StepperWrapper = styled.div`
  padding: 20px 0;
  margin-bottom: 20px;
`;

const ApprovalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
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
  onOpenTasksPanel: () => void;
  onOpenTasksPanelWithAdd?: () => void;
  onSelectApproval: (approvalId: string) => void;
  onSelectRecommendation: (recommendationId: string) => void;
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  headerContent?: React.ReactNode;
  currentStage: Stage;
  stages: Stage[];
  showSummary?: boolean;
  onToggleSummary?: () => void;
  isCommentsOpen?: boolean;
  onCloseComments?: () => void;
}

export function WorkspaceTabList() {
  return (
    <TabListContainer>
      <Tabs.TabList>
        <Tabs.Tab item="details">Details</Tabs.Tab>
        <Tabs.Tab item="timeline">Audit log</Tabs.Tab>
      </Tabs.TabList>
    </TabListContainer>
  );
}

export default function OrchestratedWorkspace({
  tasks,
  comments,
  onTaskToggle,
  onOpenTasksPanel,
  onOpenTasksPanelWithAdd,
  onSelectApproval,
  onSelectRecommendation,
  selectedTab,
  setSelectedTab,
  headerContent,
  currentStage,
  stages,
  showSummary = false,
  onToggleSummary,
  isCommentsOpen = false,
  onCloseComments,
}: OrchestratedWorkspaceProps) {
  const currentStageIndex = stages.indexOf(currentStage);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);

  return (
    <FullHeightTabs>
      <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
        {headerContent}

        {/* Summary Section */}
        {showSummary && (
          <SummarySection>
            <SummaryContent>
              <div style={{ flex: 1 }}>
                <SM style={{ margin: 0 }}>
                  <SummaryTextWrapper>
                    <SummaryText isExpanded={isSummaryExpanded}>
                      This change upgrades the authentication system from OAuth
                      1.0 to OAuth 2.0, affecting the API Gateway, Auth Service,
                      and Load Balancer. The deployment is scheduled during an
                      off-peak maintenance window with zero downtime using
                      dual-mode operation. Security team approval is pending,
                      and all pre-deployment testing has been completed
                      successfully in staging.
                    </SummaryText>{" "}
                    <ShowMoreButton
                      onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                    >
                      {isSummaryExpanded ? "Show less" : "Show more"}
                    </ShowMoreButton>
                  </SummaryTextWrapper>
                </SM>
              </div>
              <SummaryActions>
                <IconButton aria-label="Refresh summary" size="small" isBasic>
                  <ReloadIcon />
                </IconButton>
              </SummaryActions>
            </SummaryContent>
          </SummarySection>
        )}

        <WorkspaceTabList />
        <WorkspaceContainer>
          <Tabs.TabPanel item="details">
            <TabContent>
              <TabsContainer>
                {/* STAGE STEPPER */}
                {/* RIGHT NOW STATUS */}
                <CardSection>
                  <LG isBold style={{ marginBottom: "16px" }}>
                    Right now
                  </LG>
                  <MD style={{ lineHeight: "1.6", color: PALETTE.grey[900] }}>
                    <strong>Currently in review</strong> — Waiting for security
                    team sign-off and task completion.
                  </MD>
                </CardSection>

                <StepperWrapper>
                  <Stepper activeIndex={currentStageIndex} isHorizontal>
                    {stages.map((stage, index) => (
                      <Stepper.Step key={stage}>
                        <Stepper.Label>{stage}</Stepper.Label>
                      </Stepper.Step>
                    ))}
                  </Stepper>
                </StepperWrapper>

                {/* APPROVAL REQUESTS */}
                <CardSection>
                  <ApprovalGrid>
                    <Well style={{ padding: "20px" }}>
                      <div style={{ marginBottom: "12px" }}>
                        <Tag size="small" hue="blue">
                          Decision pending
                        </Tag>
                      </div>
                      <MD
                        style={{
                          fontWeight: 600,
                          color: PALETTE.blue[700],
                          cursor: "pointer",
                          textDecoration: "none",
                          marginBottom: "8px",
                          display: "block",
                        }}
                        onMouseOver={(e) =>
                          (e.currentTarget.style.textDecoration = "underline")
                        }
                        onMouseOut={(e) =>
                          (e.currentTarget.style.textDecoration = "none")
                        }
                      >
                        Security Team Review
                      </MD>
                      <SM
                        style={{
                          color: PALETTE.grey[700],
                          marginBottom: "16px",
                        }}
                      >
                        Security assessment for OAuth 2.0 implementation
                      </SM>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "12px",
                        }}
                      >
                        <Avatar size="extraextrasmall" backgroundColor="grey">
                          <UserGroupIcon />
                        </Avatar>
                        <MD style={{ color: PALETTE.grey[900] }}>
                          Security Team
                        </MD>
                      </div>
                      <SM style={{ color: PALETTE.grey[700] }}>
                        Sent on Dec 20, 2025
                      </SM>
                    </Well>

                    <Well style={{ padding: "20px" }}>
                      <div style={{ marginBottom: "12px" }}>
                        <Tag size="small" hue="green">
                          Approved
                        </Tag>
                      </div>
                      <MD
                        style={{
                          fontWeight: 600,
                          color: PALETTE.blue[700],
                          cursor: "pointer",
                          textDecoration: "none",
                          marginBottom: "8px",
                          display: "block",
                        }}
                        onMouseOver={(e) =>
                          (e.currentTarget.style.textDecoration = "underline")
                        }
                        onMouseOut={(e) =>
                          (e.currentTarget.style.textDecoration = "none")
                        }
                      >
                        IT Director Approval
                      </MD>
                      <SM
                        style={{
                          color: PALETTE.grey[700],
                          marginBottom: "16px",
                        }}
                      >
                        Infrastructure capacity and resource allocation
                      </SM>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "12px",
                        }}
                      >
                        <Avatar size="extraextrasmall" backgroundColor="grey">
                          <UserIcon />
                        </Avatar>
                        <MD style={{ color: PALETTE.grey[900] }}>
                          Carol Davis
                        </MD>
                      </div>
                      <SM style={{ color: PALETTE.grey[700] }}>
                        Approved on Dec 18, 2025
                      </SM>
                    </Well>

                    <Well style={{ padding: "20px" }}>
                      <div style={{ marginBottom: "12px" }}>
                        <Tag size="small" hue="blue">
                          Decision pending
                        </Tag>
                      </div>
                      <MD
                        style={{
                          fontWeight: 600,
                          color: PALETTE.blue[700],
                          cursor: "pointer",
                          textDecoration: "none",
                          marginBottom: "8px",
                          display: "block",
                        }}
                        onMouseOver={(e) =>
                          (e.currentTarget.style.textDecoration = "underline")
                        }
                        onMouseOut={(e) =>
                          (e.currentTarget.style.textDecoration = "none")
                        }
                      >
                        CAB Review
                      </MD>
                      <SM
                        style={{
                          color: PALETTE.grey[700],
                          marginBottom: "16px",
                        }}
                      >
                        Change Advisory Board impact assessment
                      </SM>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "12px",
                        }}
                      >
                        <Avatar size="extraextrasmall" backgroundColor="grey">
                          <UserIcon />
                        </Avatar>
                        <MD style={{ color: PALETTE.grey[900] }}>David Lee</MD>
                      </div>
                      <SM style={{ color: PALETTE.grey[700] }}>
                        Sent on Dec 21, 2025
                      </SM>
                    </Well>
                  </ApprovalGrid>
                </CardSection>

                {/* TASK SUMMARY */}
                <CardSection>
                  <StyledWell>
                    {(() => {
                      const completedCount = tasks.filter(
                        (t) => t.completed,
                      ).length;
                      const totalCount = tasks.length;
                      const percentage =
                        totalCount > 0
                          ? Math.round((completedCount / totalCount) * 100)
                          : 0;
                      const inProgressTasks = tasks.filter(
                        (t) => !t.completed && t.linkedTicket,
                      );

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
                              <LG isBold style={{ margin: 0 }}>
                                Tasks
                              </LG>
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
                                <SM
                                  style={{
                                    margin: 0,
                                    color: PALETTE.grey[700],
                                  }}
                                >
                                  {completedCount}/{totalCount}
                                </SM>
                              </div>
                            </div>
                            <Button
                              isBasic
                              size="small"
                              onClick={onOpenTasksPanel}
                            >
                              Manage tasks
                            </Button>
                          </div>

                          {inProgressTasks.length > 0 && (
                            <>
                              <MD
                                isBold
                                style={{
                                  marginBottom: "8px",
                                  color: PALETTE.grey[900],
                                }}
                              >
                                In-progress tickets
                              </MD>

                              {inProgressTasks.map((task, index) => (
                                <div
                                  key={task.id}
                                  style={{
                                    marginBottom:
                                      index < inProgressTasks.length - 1
                                        ? "12px"
                                        : "0",
                                  }}
                                >
                                  <MD
                                    style={{
                                      color: PALETTE.grey[900],
                                      margin: 0,
                                      marginBottom: "8px",
                                    }}
                                  >
                                    {task.title}
                                  </MD>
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
                                          task.linkedTicket!.status === "Open"
                                            ? "red"
                                            : task.linkedTicket!.status ===
                                                "Pending"
                                              ? "blue"
                                              : "green"
                                        }
                                      >
                                        {task.linkedTicket!.status}
                                      </Tag>
                                      <Anchor
                                        href="#"
                                        style={{
                                          fontSize: "12px",
                                          fontWeight: 400,
                                          textDecoration: "underline",
                                        }}
                                      >
                                        {task.linkedTicket!.ticketNumber}
                                      </Anchor>
                                    </div>
                                    <Tag size="medium" isPill>
                                      <Tag.Avatar>
                                        <Avatar size="extraextrasmall">
                                          <img
                                            alt={
                                              task.linkedTicket!.assignee.name
                                            }
                                            src={
                                              task.linkedTicket!.assignee
                                                .avatarUrl
                                            }
                                          />
                                        </Avatar>
                                      </Tag.Avatar>
                                      <span>
                                        {task.linkedTicket!.assignee.name}
                                      </span>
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
                                </div>
                              ))}
                            </>
                          )}
                        </>
                      );
                    })()}
                  </StyledWell>
                </CardSection>

                {/* CHANGE DETAILS */}
                <CardSection>
                  <StyledWell>
                    <LG isBold style={{ marginBottom: "16px" }}>
                      Change details
                    </LG>
                    <InfoRow>
                      <InfoLabel>Description</InfoLabel>
                      <InfoValue>
                        This change upgrades the authentication system from
                        OAuth 1.0 to OAuth 2.0 to improve security and align
                        with modern authentication standards.
                      </InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Business justification</InfoLabel>
                      <InfoValue>
                        OAuth 1.0 will be deprecated by our identity provider in
                        Q3 2026. This proactive upgrade ensures continuity and
                        improves security posture.
                      </InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Expected downtime</InfoLabel>
                      <InfoValue>
                        None. Dual-mode operation during 90-day transition
                        period.
                      </InfoValue>
                    </InfoRow>
                  </StyledWell>
                </CardSection>

                {/* BACKOUT PLAN */}
                <CardSection>
                  <StyledWell>
                    <LG isBold style={{ marginBottom: "16px" }}>
                      Backout plan
                    </LG>
                    <MD>
                      If issues arise, revert to OAuth 1.0 by flipping feature
                      flag <Code>auth.oauth2.enabled</Code> to{" "}
                      <Code>false</Code> in LaunchDarkly. Rollback can be
                      executed within 5 minutes. Database rollback scripts
                      located at <Code>db/rollback/oauth_v1_revert.sql</Code>.
                    </MD>
                  </StyledWell>
                </CardSection>

                {/* COPILOT RECOMMENDATIONS */}
                <CardSection>
                  <LG isBold style={{ marginBottom: "16px" }}>
                    Copilot recommendations
                  </LG>

                  <RecommendationCard>
                    <RecommendationContent>
                      <RecommendationTitle>
                        Add secondary DBA approval before proceeding
                      </RecommendationTitle>
                      <RecommendationBenefit>
                        Could reduce deployment failures by 14%
                      </RecommendationBenefit>
                      <RecommendationTags>
                        <Tag hue="yellow" size="small">
                          <span>Pattern detected</span>
                        </Tag>
                        <Tag hue="grey" size="small">
                          <span>Approvals</span>
                        </Tag>
                      </RecommendationTags>
                    </RecommendationContent>
                    <Button
                      isBasic
                      size="small"
                      onClick={() => onSelectRecommendation("dba-approval")}
                    >
                      View details
                    </Button>
                  </RecommendationCard>

                  <RecommendationCard>
                    <RecommendationContent>
                      <RecommendationTitle>
                        Document manual token issuance procedures
                      </RecommendationTitle>
                      <RecommendationBenefit>
                        Ensures complete backout plan coverage
                      </RecommendationBenefit>
                      <RecommendationTags>
                        <Tag hue="blue" size="small">
                          <span>Verification needed</span>
                        </Tag>
                        <Tag hue="grey" size="small">
                          <span>Documentation</span>
                        </Tag>
                      </RecommendationTags>
                    </RecommendationContent>
                    <Button
                      isBasic
                      size="small"
                      onClick={() => onSelectRecommendation("token-docs")}
                    >
                      View details
                    </Button>
                  </RecommendationCard>
                </CardSection>
              </TabsContainer>
            </TabContent>
          </Tabs.TabPanel>

          <Tabs.TabPanel item="timeline">
            <TabContent>
              <TabsContainer>
                <AuditLog />
              </TabsContainer>
            </TabContent>
          </Tabs.TabPanel>

          {isCommentsOpen && (
            <CommentsDrawer>
              <CommentsDrawerHeader>
                <MD isBold style={{ margin: 0 }}>
                  Comments
                </MD>
                <IconButton
                  aria-label="Close comments"
                  size="small"
                  isBasic
                  onClick={onCloseComments}
                >
                  <XIcon />
                </IconButton>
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
              <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
                <TabsContainer style={{ paddingBottom: "24px" }}>
                  {/* Comments list */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "24px",
                    }}
                  >
                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Riley Green
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 15, 2026 10:30 AM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Initial assessment looks good.{" "}
                          <Anchor>@Security Team</Anchor> has been notified and
                          will review the OAuth 2.0 implementation by end of
                          week. <Anchor>@Alex Smith</Anchor> let's schedule a
                          sync once they provide feedback.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Carol Davis
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 15, 2026 2:15 PM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Approved from infrastructure perspective. We have
                          capacity for this deployment during the proposed
                          window. I've verified the rollback procedures are
                          documented and tested.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Alex Smith
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 16, 2026 9:00 AM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Thanks <Anchor>@Riley Green</Anchor> and{" "}
                          <Anchor>@Carol Davis</Anchor>. All pre-deployment
                          tests have passed in staging. I'll monitor the CI/CD
                          pipeline and keep everyone updated on progress.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Jordan Lee
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 16, 2026 11:45 AM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Database migration scripts have been reviewed and
                          approved by the DBA team. No issues found during dry
                          run in staging environment.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Sam Taylor
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 16, 2026 3:20 PM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Load testing completed successfully. System handled 2x
                          expected traffic with no degradation in response
                          times.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Morgan Chen
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 17, 2026 8:15 AM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Security scan complete. All dependencies updated to
                          latest stable versions. No critical or high severity
                          vulnerabilities detected.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Taylor Kim
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 17, 2026 1:30 PM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Documentation has been updated with new API endpoints
                          and authentication flow. Developer portal changes are
                          ready for review.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Casey Brown
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 17, 2026 4:45 PM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Monitoring dashboards configured for the new service.
                          Alerts set up for response time, error rate, and
                          resource utilization thresholds.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Riley Green
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 18, 2026 9:00 AM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Final sign-off from security team received. OAuth 2.0
                          implementation meets all compliance requirements.
                          Ready to proceed with deployment.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Alex Smith
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 18, 2026 2:15 PM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Deployment window confirmed for May 20th 2:00 AM UTC.{" "}
                          <Anchor>@Infrastructure Team</Anchor> and all
                          stakeholders have been notified via email and Slack.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Jordan Lee
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 19, 2026 10:30 AM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Runbook has been updated with step-by-step deployment
                          instructions and troubleshooting procedures. Oncall
                          team has been briefed.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Carol Davis
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 19, 2026 3:00 PM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Infrastructure team is on standby during deployment
                          window. Backup systems are ready and tested. Rollback
                          plan verified and documented.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Sam Taylor
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 19, 2026 5:45 PM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          All pre-deployment checks completed successfully.
                          System is in a healthy state and ready for the
                          upgrade. No outstanding issues or blockers.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>

                    {/* Comment */}
                    <CommentContainer>
                      <div style={{ flexShrink: 0 }}>
                        <Avatar size="medium">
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
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <MD isBold style={{ margin: 0 }}>
                            Morgan Chen
                          </MD>
                          <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                            May 20, 2026 12:30 AM
                          </SM>
                        </div>
                        <MD style={{ margin: 0, lineHeight: "20px" }}>
                          Deployment team is online and ready to begin. Final
                          checklist review in progress. Communication channels
                          established with all stakeholders.
                        </MD>
                      </div>
                      <CommentActions className="comment-actions">
                        <Menu
                          button={(props) => (
                            <IconButton
                              {...props}
                              aria-label="Comment actions"
                              size="small"
                              isBasic
                            >
                              <OverflowIcon />
                            </IconButton>
                          )}
                          placement="bottom-end"
                        >
                          <Item value="edit">Edit</Item>
                          <Item value="delete">Delete</Item>
                        </Menu>
                      </CommentActions>
                    </CommentContainer>
                  </div>
                </TabsContainer>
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
                  Add comment
                </MD>
                <div
                  style={{ display: "flex", gap: "12px", marginBottom: "12px" }}
                >
                  <div style={{ flexShrink: 0 }}>
                    <Avatar size="medium">
                      <img
                        alt="Current User"
                        src="https://i.pravatar.cc/80?u=current"
                      />
                    </Avatar>
                  </div>
                  <div style={{ flex: 1 }}>
                    <Textarea placeholder="Add a comment..." rows={3} />
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "8px",
                  }}
                >
                  <Button>Add comment</Button>
                </div>
              </div>
            </TabContent>
            </CommentsDrawer>
          )}
        </WorkspaceContainer>
      </Tabs>
    </FullHeightTabs>
  );
}
