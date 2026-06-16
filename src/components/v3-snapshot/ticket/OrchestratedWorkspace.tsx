import { useState } from 'react';
import styled from 'styled-components';
import { Tabs } from '@zendeskgarden/react-tabs';
import { PALETTE } from '@zendeskgarden/react-theming';
import { MD, LG, SM, Code, XXL } from '@zendeskgarden/react-typography';
import { Well, Alert, Title, Close } from '@zendeskgarden/react-notifications';
import { Tag } from '@zendeskgarden/react-tags';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Button } from '@zendeskgarden/react-buttons';
import { Textarea } from '@zendeskgarden/react-forms';
import { Stepper, Accordion } from '@zendeskgarden/react-accordions';
import { Anchor } from '@zendeskgarden/react-buttons';
import { Progress } from '@zendeskgarden/react-loaders';
import UserIcon from '@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react';
import UserGroupIcon from '@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react';
import CircleStrokeIcon from '@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react';
const TicketLinkIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.3069 2.61506C11.4544 2.79082 11.4634 3.04472 11.3286 3.23042C11.2035 3.40306 11.0958 3.72372 11.0993 4.10108C11.1027 4.47071 11.2122 4.83572 11.4434 5.11133C11.6747 5.38695 12.0152 5.55815 12.3786 5.62569C12.7496 5.69459 13.0841 5.64429 13.2758 5.551C13.4821 5.45055 13.7306 5.50348 13.8781 5.67924L15.1636 7.21133C15.3411 7.42287 15.3136 7.73824 15.102 7.91574L6.67553 14.9864C6.46399 15.1639 6.14861 15.1363 5.97111 14.9248L4.68554 13.3927C4.53806 13.2169 4.52908 12.963 4.66382 12.7773C4.78899 12.6047 4.89661 12.284 4.89318 11.9067C4.88978 11.537 4.7803 11.172 4.54903 10.8964C4.31776 10.6208 3.9773 10.4496 3.61388 10.3821C3.24285 10.3132 2.90838 10.3635 2.71662 10.4568C2.51035 10.5572 2.26186 10.5043 2.11439 10.3285L0.828812 8.79643C0.651311 8.58489 0.678903 8.26951 0.89044 8.09201L9.31693 1.02134C9.52847 0.843844 9.84384 0.871436 10.0213 1.08297L11.3069 2.61506ZM4.60264 6.28251L5.2492 7.05304C5.42627 7.26447 5.39869 7.58001 5.18757 7.75746C4.97615 7.93485 4.66071 7.90703 4.48315 7.69583L3.84036 6.92978C3.83921 6.92841 3.83848 6.92606 3.83735 6.92467L1.91625 8.53666L2.6601 9.42315C3.01323 9.3358 3.41283 9.32854 3.79686 9.39991C4.33554 9.50006 4.90361 9.76327 5.31507 10.2536C5.72654 10.744 5.88711 11.3491 5.89219 11.897C5.89579 12.2876 5.81925 12.6799 5.67191 13.0125L6.41576 13.899L8.33611 12.2876L7.69709 11.5261C7.51959 11.3145 7.54718 10.9991 7.75872 10.8216C7.97025 10.6444 8.28572 10.6718 8.46313 10.8833L9.10216 11.6448L14.0762 7.47109L13.3324 6.58461C12.9792 6.67196 12.5796 6.67921 12.1956 6.60785C11.6569 6.5077 11.0888 6.24448 10.6774 5.75412C10.2659 5.26376 10.1054 4.65861 10.1003 4.11072C10.0967 3.72014 10.1732 3.32786 10.3205 2.99527L9.57669 2.10878L4.60264 6.28251ZM7.49895 9.7342C7.67602 9.94563 7.64845 10.2612 7.43732 10.4386C7.22591 10.616 6.91047 10.5882 6.73291 10.377L5.44733 8.8449C5.26983 8.63336 5.29742 8.31798 5.50896 8.14048C5.7205 7.96328 6.03597 7.99068 6.21338 8.20211L7.49895 9.7342ZM10.8229 8.25049C11 8.46191 10.9724 8.77745 10.7613 8.9549C10.5499 9.1323 10.2344 9.10447 10.0569 8.89327L7.4857 5.82909C7.3082 5.61756 7.33579 5.30218 7.54733 5.12468C7.75886 4.94748 8.07433 4.97488 8.25175 5.18631L10.8229 8.25049Z" fill="currentColor"/>
  </svg>
);
import ProgressionTimeline from './ProgressionTimeline';
import AuditLog from './AuditLog';
import type { Task, Comment, Stage } from './TicketView';

const FullHeightTabs = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;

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
  background: linear-gradient(135deg, rgba(226, 219, 237, 0.3) 0%, rgba(208, 218, 243, 0.3) 50%, rgba(246, 245, 244, 0.2) 100%);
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
  background: #FFFFFF;
  border: 1px solid #E9EBED;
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
}

export function WorkspaceTabList() {
  return (
    <TabListContainer>
      <Tabs.TabList>
        <Tabs.Tab item="details">Details</Tabs.Tab>
        <Tabs.Tab item="validation">Validation</Tabs.Tab>
        <Tabs.Tab item="conversations">Conversations</Tabs.Tab>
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
  stages
}: OrchestratedWorkspaceProps) {
  const currentStageIndex = stages.indexOf(currentStage);
  return (
    <FullHeightTabs>
      <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
        {headerContent}
        <WorkspaceTabList />
        <WorkspaceContainer>
        <Tabs.TabPanel item="details">
          <TabContent>
            <TabsContainer>
              {/* STAGE STEPPER */}
              {/* RIGHT NOW STATUS */}
              <CardSection>
                <LG isBold style={{ marginBottom: '16px' }}>Right now</LG>
                <MD style={{ lineHeight: '1.6', color: PALETTE.grey[900] }}>
                  <strong>Currently in review</strong> — Waiting for security team sign-off and task completion.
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
                    <Well style={{ padding: '20px' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <Tag size="small" hue="blue">
                          Decision pending
                        </Tag>
                      </div>
                      <MD
                        style={{
                          fontWeight: 600,
                          color: PALETTE.blue[700],
                          cursor: 'pointer',
                          textDecoration: 'none',
                          marginBottom: '8px',
                          display: 'block'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
                      >
                        Security Team Review
                      </MD>
                      <SM style={{ color: PALETTE.grey[700], marginBottom: '16px' }}>
                        Security assessment for OAuth 2.0 implementation
                      </SM>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Avatar size="extraextrasmall" backgroundColor="grey">
                          <UserGroupIcon />
                        </Avatar>
                        <MD style={{ color: PALETTE.grey[900] }}>Security Team</MD>
                      </div>
                      <SM style={{ color: PALETTE.grey[700] }}>Sent on Dec 20, 2025</SM>
                    </Well>

                    <Well style={{ padding: '20px' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <Tag size="small" hue="green">
                          Approved
                        </Tag>
                      </div>
                      <MD
                        style={{
                          fontWeight: 600,
                          color: PALETTE.blue[700],
                          cursor: 'pointer',
                          textDecoration: 'none',
                          marginBottom: '8px',
                          display: 'block'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
                      >
                        IT Director Approval
                      </MD>
                      <SM style={{ color: PALETTE.grey[700], marginBottom: '16px' }}>
                        Infrastructure capacity and resource allocation
                      </SM>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Avatar size="extraextrasmall" backgroundColor="grey">
                          <UserIcon />
                        </Avatar>
                        <MD style={{ color: PALETTE.grey[900] }}>Carol Davis</MD>
                      </div>
                      <SM style={{ color: PALETTE.grey[700] }}>Approved on Dec 18, 2025</SM>
                    </Well>

                    <Well style={{ padding: '20px' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <Tag size="small" hue="blue">
                          Decision pending
                        </Tag>
                      </div>
                      <MD
                        style={{
                          fontWeight: 600,
                          color: PALETTE.blue[700],
                          cursor: 'pointer',
                          textDecoration: 'none',
                          marginBottom: '8px',
                          display: 'block'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
                        onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
                      >
                        CAB Review
                      </MD>
                      <SM style={{ color: PALETTE.grey[700], marginBottom: '16px' }}>
                        Change Advisory Board impact assessment
                      </SM>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Avatar size="extraextrasmall" backgroundColor="grey">
                          <UserIcon />
                        </Avatar>
                        <MD style={{ color: PALETTE.grey[900] }}>David Lee</MD>
                      </div>
                      <SM style={{ color: PALETTE.grey[700] }}>Sent on Dec 21, 2025</SM>
                    </Well>
                </ApprovalGrid>
              </CardSection>

              {/* TASK SUMMARY */}
              <CardSection>
                <StyledWell>
                  {(() => {
                    const completedCount = tasks.filter(t => t.completed).length;
                    const totalCount = tasks.length;
                    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
                    const inProgressTasks = tasks.filter(t => !t.completed && t.linkedTicket);

                    return (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                            <LG isBold style={{ margin: 0 }}>
                              Tasks
                            </LG>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: '40px' }}>
                                <Progress value={percentage} size="medium" />
                              </div>
                              <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                                {completedCount}/{totalCount}
                              </SM>
                            </div>
                          </div>
                          <Button isBasic size="small" onClick={onOpenTasksPanel}>
                            Manage tasks
                          </Button>
                        </div>

                        {inProgressTasks.length > 0 && (
                          <>
                            <MD isBold style={{ marginBottom: '8px', color: PALETTE.grey[900] }}>
                              In-progress tickets
                            </MD>

                            {inProgressTasks.map((task, index) => (
                              <div key={task.id} style={{ marginBottom: index < inProgressTasks.length - 1 ? '12px' : '0' }}>
                                <MD style={{ color: PALETTE.grey[900], margin: 0, marginBottom: '8px' }}>
                                  {task.title}
                                </MD>
                                <LinkedTicketBadge style={{ marginLeft: 0 }}>
                                  <div style={{ width: '16px', height: '16px', color: PALETTE.grey[700], flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                                    <TicketLinkIcon />
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Tag size="small" hue={task.linkedTicket!.status === 'Open' ? 'red' : task.linkedTicket!.status === 'Pending' ? 'blue' : 'green'}>
                                      {task.linkedTicket!.status}
                                    </Tag>
                                    <Anchor href="#" style={{ fontSize: '12px', fontWeight: 400, textDecoration: 'underline' }}>{task.linkedTicket!.ticketNumber}</Anchor>
                                  </div>
                                  <Tag size="medium" isPill>
                                    <Tag.Avatar>
                                      <Avatar size="extraextrasmall">
                                        <img alt={task.linkedTicket!.assignee.name} src={task.linkedTicket!.assignee.avatarUrl} />
                                      </Avatar>
                                    </Tag.Avatar>
                                    <span>{task.linkedTicket!.assignee.name}</span>
                                  </Tag>
                                  <span style={{ fontSize: '12px', color: PALETTE.grey[700], overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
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
                  <LG isBold style={{ marginBottom: '16px' }}>Change details</LG>
                  <InfoRow>
                    <InfoLabel>Description</InfoLabel>
                    <InfoValue>
                      This change upgrades the authentication system from OAuth 1.0 to OAuth 2.0
                      to improve security and align with modern authentication standards.
                    </InfoValue>
                  </InfoRow>
                  <InfoRow>
                    <InfoLabel>Business justification</InfoLabel>
                    <InfoValue>
                      OAuth 1.0 will be deprecated by our identity provider in Q3 2026.
                      This proactive upgrade ensures continuity and improves security posture.
                    </InfoValue>
                  </InfoRow>
                  <InfoRow>
                    <InfoLabel>Expected downtime</InfoLabel>
                    <InfoValue>None. Dual-mode operation during 90-day transition period.</InfoValue>
                  </InfoRow>
                </StyledWell>
              </CardSection>

              {/* RISK ASSESSMENT */}
              <CardSection>
                <StyledWell>
                  <LG isBold style={{ marginBottom: '16px' }}>Risk assessment</LG>
                  <InfoRow>
                    <InfoLabel>Automated risk score</InfoLabel>
                    <InfoValue>
                      <Tag hue="green" size="medium">
                        <span>Low Risk</span>
                      </Tag>
                    </InfoValue>
                  </InfoRow>
                  <InfoRow>
                    <InfoLabel>Primary risks</InfoLabel>
                    <InfoValue>
                      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                        <li>Authentication failures during token migration</li>
                        <li>Breaking changes for API consumers still using OAuth 1.0</li>
                        <li>Session token storage compliance requirements</li>
                      </ul>
                    </InfoValue>
                  </InfoRow>
                </StyledWell>
              </CardSection>

              {/* BACKOUT PLAN */}
              <CardSection>
                <StyledWell>
                  <LG isBold style={{ marginBottom: '16px' }}>Backout plan</LG>
                  <MD>
                    If issues arise, revert to OAuth 1.0 by flipping feature flag{' '}
                    <Code>auth.oauth2.enabled</Code> to <Code>false</Code> in LaunchDarkly.
                    Rollback can be executed within 5 minutes. Database rollback scripts located at{' '}
                    <Code>db/rollback/oauth_v1_revert.sql</Code>.
                  </MD>
                </StyledWell>
              </CardSection>

              {/* COPILOT RECOMMENDATIONS */}
              <CardSection>
                <LG isBold style={{ marginBottom: '16px' }}>Copilot recommendations</LG>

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
                  <Button isBasic size="small" onClick={() => onSelectRecommendation('dba-approval')}>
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
                  <Button isBasic size="small" onClick={() => onSelectRecommendation('token-docs')}>
                    View details
                  </Button>
                </RecommendationCard>
              </CardSection>
            </TabsContainer>
          </TabContent>
        </Tabs.TabPanel>

        <Tabs.TabPanel item="validation">
          <TabContent>
            <TabsContainer>
              <MD isBold style={{ marginBottom: '16px' }}>
                Machine-generated proof
              </MD>

              <ValidationGrid>
                {/* CODE VALIDATION */}
                <ValidationCard>
                  <LG isBold style={{ marginBottom: '16px' }}>Code validation (GitHub)</LG>

                  <ValidationRow>
                    <ValidationLabel>Pull request</ValidationLabel>
                    <ValidationValue>
                      <CodeLink href="#" target="_blank">#3847 - OAuth 2.0 Migration</CodeLink>
                      <Tag hue="green">
                        <span>Merged</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Target branch</ValidationLabel>
                    <ValidationValue>
                      <Code>main</Code>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Merge commit SHA</ValidationLabel>
                    <ValidationValue>
                      <Code>a7f3d89c</Code>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Code review status</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>2 Approvals</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Files changed</ValidationLabel>
                    <ValidationValue>
                      <MD>23 files (+847, -312)</MD>
                    </ValidationValue>
                  </ValidationRow>
                </ValidationCard>

                {/* DEPLOYMENT VALIDATION */}
                <ValidationCard>
                  <LG isBold style={{ marginBottom: '16px' }}>Deployment validation (CI/CD)</LG>

                  <ValidationRow>
                    <ValidationLabel>Jenkins build</ValidationLabel>
                    <ValidationValue>
                      <CodeLink href="#" target="_blank">Build #1842</CodeLink>
                      <Tag hue="green">
                        <span>Passed</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Unit tests</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>287/287 Passed (100%)</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Integration tests</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>64/64 Passed (100%)</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Security scan</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>0 Critical, 0 High</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Target environment</ValidationLabel>
                    <ValidationValue>
                      <MD>Production (us-east-1)</MD>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Staging deployment</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>Successful</span>
                      </Tag>
                      <MD style={{ fontSize: '12px', color: PALETTE.grey[700] }}>2026-05-14 18:32 UTC</MD>
                    </ValidationValue>
                  </ValidationRow>
                </ValidationCard>

                {/* INFRASTRUCTURE VALIDATION */}
                <ValidationCard>
                  <LG isBold style={{ marginBottom: '16px' }}>Infrastructure validation</LG>

                  <ValidationRow>
                    <ValidationLabel>Affected services</ValidationLabel>
                    <ValidationValue>
                      <Code>auth-api, user-service, session-manager</Code>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Database changes</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>Migration verified</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Service health (Pre-deploy)</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>All healthy</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Capacity check</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>Sufficient</span>
                      </Tag>
                      <MD style={{ fontSize: '12px', color: PALETTE.grey[700] }}>CPU: 34%, Memory: 52%</MD>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Dependency check</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>No conflicts</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>
                </ValidationCard>

                {/* COMPLIANCE VALIDATION */}
                <ValidationCard>
                  <LG isBold style={{ marginBottom: '16px' }}>Compliance & audit</LG>

                  <ValidationRow>
                    <ValidationLabel>SOC2 Requirements</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>Met</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Cryptographic signature</ValidationLabel>
                    <ValidationValue>
                      <Code size="small">SHA256:f4a3b...d9e2c</Code>
                    </ValidationValue>
                  </ValidationRow>

                  <ValidationRow>
                    <ValidationLabel>Audit log integrity</ValidationLabel>
                    <ValidationValue>
                      <Tag hue="green">
                        <span>Verified</span>
                      </Tag>
                    </ValidationValue>
                  </ValidationRow>
                </ValidationCard>
              </ValidationGrid>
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

        <Tabs.TabPanel item="conversations">
          <TabContent style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <TabsContainer style={{ flex: 1, overflowY: 'auto', paddingBottom: '180px' }}>
              <MD isBold style={{ marginBottom: '16px' }}>
                Internal notes & conversations
              </MD>
              <MD style={{ marginBottom: '16px', color: PALETTE.grey[700], fontSize: '13px' }}>
                Collaborate with your team, share updates, and document decisions related to this change.
              </MD>

              {/* Conversation log */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Conversation entry */}
                <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#FFFFFF', border: '1px solid #D8DCDE', borderRadius: '4px' }}>
                  <div style={{ flexShrink: 0 }}>
                    <Avatar size="small">
                      <img alt="Riley Green" src="https://i.pravatar.cc/32?u=riley" />
                    </Avatar>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <MD isBold style={{ margin: 0 }}>Riley Green</MD>
                      <SM style={{ color: PALETTE.grey[700], margin: 0 }}>May 15, 2026 10:30 AM</SM>
                    </div>
                    <SM style={{ color: PALETTE.grey[700], margin: 0, marginBottom: '8px' }}>
                      To: Alex Smith, Carol Davis
                    </SM>
                    <MD style={{ margin: 0 }}>
                      Initial assessment looks good. Security team has been notified and will review the OAuth 2.0 implementation by end of week. Let's schedule a sync once they provide feedback.
                    </MD>
                  </div>
                </div>

                {/* Conversation entry */}
                <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#FFFFFF', border: '1px solid #D8DCDE', borderRadius: '4px' }}>
                  <div style={{ flexShrink: 0 }}>
                    <Avatar size="small">
                      <img alt="Carol Davis" src="https://i.pravatar.cc/32?u=carol" />
                    </Avatar>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <MD isBold style={{ margin: 0 }}>Carol Davis</MD>
                      <SM style={{ color: PALETTE.grey[700], margin: 0 }}>May 15, 2026 2:15 PM</SM>
                    </div>
                    <SM style={{ color: PALETTE.grey[700], margin: 0, marginBottom: '8px' }}>
                      To: Riley Green, Alex Smith
                    </SM>
                    <MD style={{ margin: 0 }}>
                      Approved from infrastructure perspective. We have capacity for this deployment during the proposed window. I've verified the rollback procedures are documented and tested.
                    </MD>
                  </div>
                </div>

                {/* Conversation entry */}
                <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#FFFFFF', border: '1px solid #D8DCDE', borderRadius: '4px' }}>
                  <div style={{ flexShrink: 0 }}>
                    <Avatar size="small">
                      <img alt="Alex Smith" src="https://i.pravatar.cc/32?u=alex" />
                    </Avatar>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <MD isBold style={{ margin: 0 }}>Alex Smith</MD>
                      <SM style={{ color: PALETTE.grey[700], margin: 0 }}>May 16, 2026 9:00 AM</SM>
                    </div>
                    <SM style={{ color: PALETTE.grey[700], margin: 0, marginBottom: '8px' }}>
                      To: Riley Green, Carol Davis
                    </SM>
                    <MD style={{ margin: 0 }}>
                      Thanks team. All pre-deployment tests have passed in staging. I'll monitor the CI/CD pipeline and keep everyone updated on progress.
                    </MD>
                  </div>
                </div>
              </div>
            </TabsContainer>

            {/* Sticky footer for composing messages */}
            <div style={{
              position: 'sticky',
              bottom: 0,
              left: 0,
              right: 0,
              background: '#FFFFFF',
              borderTop: '1px solid #D8DCDE',
              padding: '20px',
              zIndex: 10
            }}>
              <Textarea
                placeholder="Add a note or reply..."
                rows={3}
                style={{ marginBottom: '12px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <Button>Send</Button>
              </div>
            </div>
          </TabContent>
        </Tabs.TabPanel>
      </WorkspaceContainer>
      </Tabs>
    </FullHeightTabs>
  );
}
