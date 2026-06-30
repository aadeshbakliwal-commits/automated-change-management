import { useState } from "react";
import styled from "styled-components";
import {
  Avatar,
  Button,
  IconButton,
  MD,
  PALETTE,
  SM,
  Tag,
  Timeline,
  Well,
} from "@zendesk-ui/react-components";
import ChevronDownIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";
import CircleIcon from "@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react";
import CheckCircleFillIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";

const Container = styled.div`
  margin-bottom: 24px;
  position: relative;
  z-index: 0;
`;

const Header = styled.h3`
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 20px 0;
  color: ${PALETTE.grey[800]};
`;

const ItemHeader = styled.div<{ isClickable?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  cursor: ${(props) => (props.isClickable ? "pointer" : "default")};

  &:hover {
    opacity: ${(props) => (props.isClickable ? 0.8 : 1)};
  }
`;

const StatusName = styled(MD)<{ isActive?: boolean }>`
  font-weight: ${(props) => (props.isActive ? 600 : 500)};
  color: ${(props) => (props.isActive ? PALETTE.blue[700] : PALETTE.grey[800])};
`;

const StatusTime = styled(SM)`
  color: ${PALETTE.grey[600]};
`;

const ExpandIcon = styled.div<{ isExpanded: boolean }>`
  display: flex;
  align-items: center;
  color: ${PALETTE.grey[600]};
  transition: transform 0.2s;
  transform: ${(props) =>
    props.isExpanded ? "rotate(180deg)" : "rotate(0deg)"};
`;

const ItemDetails = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin-bottom: 8px;
`;

const ExpandedContent = styled.div`
  margin-top: 16px;
`;

const ApprovalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
`;

const TaskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const TasksHeader = styled(MD)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  padding: 12px 20px 8px 20px;
`;

const TaskItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 4px;
  padding: 8px 20px;
`;

const TaskCheckbox = styled.div`
  flex-shrink: 0;
  margin-left: -8px;
  display: flex;
  align-items: center;
  height: 20px;
`;

const TaskDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const TaskTitle = styled(MD)<{ completed?: boolean }>`
  margin: 0;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  line-height: 20px;
  text-decoration: ${(props) => (props.completed ? "line-through" : "none")};
`;

const TaskDescription = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 2px 0 0 0;
`;

const CommentBubble = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const CommentBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const CommentHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
`;

const CommentAuthor = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[800]};
`;

const CommentTime = styled(SM)`
  color: ${PALETTE.grey[600]};
`;

const CommentText = styled.div`
  font-size: 13px;
  line-height: 20px;
  color: ${PALETTE.grey[800]};
  background: ${PALETTE.grey[100]};
  padding: 12px;
  border-radius: 8px;
`;

// Stage data with embedded approvals and tasks
const APPROVAL_GROUPS = [
  {
    id: "1",
    name: "Security Team Review",
    description: "Security assessment for OAuth 2.0 implementation",
    status: "pending",
    approver: "Security Team",
    isGroup: true,
    date: "Dec 20, 2025",
    timestamp: new Date("2026-05-15T11:00:00"),
  },
  {
    id: "2",
    name: "IT Director Approval",
    description: "Infrastructure capacity and resource allocation",
    status: "approved",
    approver: "Carol Davis",
    isGroup: false,
    date: "Dec 18, 2025",
    timestamp: new Date("2026-05-15T13:00:00"),
  },
  {
    id: "3",
    name: "CAB Review",
    description: "Change Advisory Board impact assessment",
    status: "pending",
    approver: "David Lee",
    isGroup: false,
    date: "Dec 21, 2025",
    timestamp: new Date("2026-05-15T15:00:00"),
  },
];

type Stage = "Review" | "Scheduled" | "Implementation" | "Post-Implementation";

interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  isAdHoc: boolean;
  stage?: Stage | null;
  completedAt?: Date;
}

interface Comment {
  id: string;
  author: string;
  timestamp: Date;
  content: string;
  avatarUrl?: string;
  stage?: string;
}

interface ProgressionTimelineProps {
  tasks: Task[];
  comments: Comment[];
  onTaskToggle: (taskId: number) => void;
  onOpenTasksPanel?: () => void;
  onSelectApproval?: (approvalId: string) => void;
}

export default function ProgressionTimeline({
  tasks,
  comments,
  onTaskToggle,
  onOpenTasksPanel,
  onSelectApproval,
}: ProgressionTimelineProps) {
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>(
    {
      Review: true, // Current stage expanded by default
      Implementation: true,
      General: true,
    },
  );

  const toggleStage = (status: string) => {
    setExpandedStages((prev) => ({
      ...prev,
      [status]: !prev[status],
    }));
  };

  // Filter tasks by stage
  const getTasksForStage = (stage: Stage | null) => {
    return tasks.filter((task) => task.stage === stage);
  };

  const reviewTasks = getTasksForStage("Review");
  const scheduledTasks = getTasksForStage("Scheduled");
  const implementationTasks = getTasksForStage("Implementation");
  const generalTasks = getTasksForStage(null);

  // Create timeline events for stages only
  const timelineEvents: Array<{
    type: "stage";
    stage: string;
    timestamp: Date;
    description: string;
    isActive?: boolean;
  }> = [
    {
      type: "stage",
      stage: "Draft",
      timestamp: new Date("2026-05-15T08:00:00"),
      description: "Change request created by Riley Green",
    },
    {
      type: "stage",
      stage: "Review",
      timestamp: new Date("2026-05-15T09:00:00"),
      description: "Pending approval from governance groups",
      isActive: true,
    },
    {
      type: "stage",
      stage: "Scheduled",
      timestamp: new Date("2026-05-16T00:00:00"),
      description:
        "Change scheduled for deployment window (2026-05-15 02:00 UTC)",
    },
    {
      type: "stage",
      stage: "Implementation",
      timestamp: new Date("2026-05-17T00:00:00"),
      description: "Executing deployment tasks",
    },
    {
      type: "stage",
      stage: "Complete",
      timestamp: new Date("2026-05-18T00:00:00"),
      description: "Change successfully deployed and verified",
    },
  ];

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return `${diffMins} ${diffMins === 1 ? "minute" : "minutes"} ago`;
    }
    if (diffHours < 24) {
      return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
  };

  const renderStageComments = (stage: string) => {
    const stageComments = comments
      .filter((c) => c.stage === stage)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    if (stageComments.length === 0) return null;

    return (
      <Well style={{ marginTop: "16px", padding: "20px" }}>
        <MD
          style={{
            fontWeight: 600,
            color: PALETTE.grey[800],
            marginBottom: "16px",
          }}
        >
          Conversation
        </MD>
        {stageComments.map((comment) => (
          <CommentBubble key={comment.id}>
            <Avatar size="extraextrasmall" backgroundColor="grey">
              <UserIcon />
            </Avatar>
            <CommentBody>
              <CommentHeader>
                <CommentAuthor>{comment.author}</CommentAuthor>
                <CommentTime>
                  • {formatRelativeTime(comment.timestamp)}
                </CommentTime>
              </CommentHeader>
              <CommentText>{comment.content}</CommentText>
            </CommentBody>
          </CommentBubble>
        ))}
      </Well>
    );
  };

  const renderTimelineItem = (event: {
    type: "stage";
    stage: string;
    timestamp: Date;
    description: string;
    isActive?: boolean;
  }) => {
    const stage = event.stage;
    const isReviewStage = stage === "Review";
    const isScheduledStage = stage === "Scheduled";
    const isImplementationStage = stage === "Implementation";

    return (
      <Timeline.Item key={`stage-${stage}`}>
        <Timeline.Content>
          <ItemHeader
            isClickable={
              isReviewStage || isScheduledStage || isImplementationStage
            }
            onClick={() =>
              (isReviewStage || isScheduledStage || isImplementationStage) &&
              toggleStage(stage)
            }
          >
            <StatusName isActive={event.isActive}>{stage}</StatusName>
            <StatusTime>• {formatRelativeTime(event.timestamp)}</StatusTime>
            {event.isActive && (
              <Tag size="small" hue="blue">
                <span>Current</span>
              </Tag>
            )}
            {(isReviewStage || isScheduledStage || isImplementationStage) && (
              <ExpandIcon isExpanded={expandedStages[stage] || false}>
                <ChevronDownIcon />
              </ExpandIcon>
            )}
          </ItemHeader>
          <ItemDetails>{event.description}</ItemDetails>

          {/* Review Stage Expanded Content */}
          {isReviewStage && expandedStages.Review && (
            <ExpandedContent>
              <ApprovalGrid>
                {APPROVAL_GROUPS.map((group) => (
                  <Well key={group.id} style={{ padding: "20px" }}>
                    <div style={{ marginBottom: "12px" }}>
                      <Tag
                        size="small"
                        hue={group.status === "approved" ? "green" : "blue"}
                      >
                        {group.status === "approved"
                          ? "Approved"
                          : "Decision pending"}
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
                      onClick={() => onSelectApproval?.(group.id)}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.textDecoration = "underline")
                      }
                      onMouseOut={(e) =>
                        (e.currentTarget.style.textDecoration = "none")
                      }
                    >
                      {group.name}
                    </MD>
                    <SM
                      style={{ color: PALETTE.grey[700], marginBottom: "16px" }}
                    >
                      {group.description}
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
                        {group.isGroup ? <UserGroupIcon /> : <UserIcon />}
                      </Avatar>
                      <MD style={{ color: PALETTE.grey[800] }}>
                        {group.approver}
                      </MD>
                    </div>
                    <SM style={{ color: PALETTE.grey[600] }}>
                      {group.status === "approved" ? "Approved on" : "Sent on"}{" "}
                      {group.date}
                    </SM>
                  </Well>
                ))}
              </ApprovalGrid>

              {reviewTasks.length > 0 && (
                <Well style={{ marginTop: "16px", padding: "0 0 20px 0" }}>
                  <TasksHeader>
                    <span>Tasks</span>
                    {onOpenTasksPanel && (
                      <Button isBasic size="small" onClick={onOpenTasksPanel}>
                        Manage
                      </Button>
                    )}
                  </TasksHeader>
                  <TaskList>
                    {reviewTasks.map((task) => (
                      <TaskItem key={task.id}>
                        <TaskCheckbox>
                          <IconButton
                            isBasic
                            size="small"
                            onClick={() => onTaskToggle(task.id)}
                            aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
                          >
                            {task.completed ? (
                              <CheckCircleFillIcon />
                            ) : (
                              <CircleIcon />
                            )}
                          </IconButton>
                        </TaskCheckbox>
                        <TaskDetails>
                          <TaskTitle completed={task.completed}>
                            {task.title}
                          </TaskTitle>
                          {task.description && (
                            <TaskDescription>
                              {task.description}
                            </TaskDescription>
                          )}
                        </TaskDetails>
                      </TaskItem>
                    ))}
                  </TaskList>
                </Well>
              )}

              {renderStageComments("Review")}
            </ExpandedContent>
          )}

          {/* Scheduled Stage Expanded Content */}
          {isScheduledStage && expandedStages.Scheduled && (
            <ExpandedContent>
              {scheduledTasks.length > 0 && (
                <Well style={{ padding: "0 0 20px 0" }}>
                  <TasksHeader>
                    <span>Tasks</span>
                    {onOpenTasksPanel && (
                      <Button isBasic size="small" onClick={onOpenTasksPanel}>
                        Manage
                      </Button>
                    )}
                  </TasksHeader>
                  <TaskList>
                    {scheduledTasks.map((task) => (
                      <TaskItem key={task.id}>
                        <TaskCheckbox>
                          <IconButton
                            isBasic
                            size="small"
                            onClick={() => onTaskToggle(task.id)}
                            aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
                          >
                            {task.completed ? (
                              <CheckCircleFillIcon />
                            ) : (
                              <CircleIcon />
                            )}
                          </IconButton>
                        </TaskCheckbox>
                        <TaskDetails>
                          <TaskTitle completed={task.completed}>
                            {task.title}
                          </TaskTitle>
                          {task.description && (
                            <TaskDescription>
                              {task.description}
                            </TaskDescription>
                          )}
                        </TaskDetails>
                      </TaskItem>
                    ))}
                  </TaskList>
                </Well>
              )}

              {renderStageComments("Scheduled")}
            </ExpandedContent>
          )}

          {/* Implementation Stage Expanded Content */}
          {isImplementationStage && expandedStages.Implementation && (
            <ExpandedContent>
              {implementationTasks.length > 0 && (
                <Well style={{ padding: "0 0 20px 0" }}>
                  <TasksHeader>
                    <span>Tasks</span>
                    {onOpenTasksPanel && (
                      <Button isBasic size="small" onClick={onOpenTasksPanel}>
                        Manage
                      </Button>
                    )}
                  </TasksHeader>
                  <TaskList>
                    {implementationTasks.map((task) => (
                      <TaskItem key={task.id}>
                        <TaskCheckbox>
                          <IconButton
                            isBasic
                            size="small"
                            onClick={() => onTaskToggle(task.id)}
                            aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
                          >
                            {task.completed ? (
                              <CheckCircleFillIcon />
                            ) : (
                              <CircleIcon />
                            )}
                          </IconButton>
                        </TaskCheckbox>
                        <TaskDetails>
                          <TaskTitle completed={task.completed}>
                            {task.title}
                          </TaskTitle>
                          {task.description && (
                            <TaskDescription>
                              {task.description}
                            </TaskDescription>
                          )}
                        </TaskDetails>
                      </TaskItem>
                    ))}
                  </TaskList>
                </Well>
              )}

              {renderStageComments("Implementation")}
            </ExpandedContent>
          )}
        </Timeline.Content>
      </Timeline.Item>
    );
  };

  return (
    <Container>
      <Header>Change progression</Header>
      <Timeline>
        {timelineEvents.map((event, index) => renderTimelineItem(event))}
      </Timeline>

      {/* General Tasks - Not tied to specific stage */}
      {generalTasks.length > 0 && (
        <div style={{ marginTop: "24px" }}>
          <ItemHeader isClickable onClick={() => toggleStage("General")}>
            <Header style={{ fontSize: "16px", margin: 0 }}>
              General tasks
            </Header>
            <ExpandIcon isExpanded={expandedStages.General || false}>
              <ChevronDownIcon />
            </ExpandIcon>
          </ItemHeader>
          <ItemDetails style={{ marginTop: "8px" }}>
            Tasks not tied to a specific stage
          </ItemDetails>

          {expandedStages.General && (
            <Well style={{ marginTop: "16px", padding: "0 0 20px 0" }}>
              <TasksHeader>
                <span>Tasks</span>
                {onOpenTasksPanel && (
                  <Button isBasic size="small" onClick={onOpenTasksPanel}>
                    Manage
                  </Button>
                )}
              </TasksHeader>
              <TaskList>
                {generalTasks.map((task) => (
                  <TaskItem key={task.id}>
                    <TaskCheckbox>
                      <IconButton
                        isBasic
                        size="small"
                        onClick={() => onTaskToggle(task.id)}
                        aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
                      >
                        {task.completed ? (
                          <CheckCircleFillIcon />
                        ) : (
                          <CircleIcon />
                        )}
                      </IconButton>
                    </TaskCheckbox>
                    <TaskDetails>
                      <TaskTitle completed={task.completed}>
                        {task.title}
                      </TaskTitle>
                      {task.description && (
                        <TaskDescription>{task.description}</TaskDescription>
                      )}
                    </TaskDetails>
                  </TaskItem>
                ))}
              </TaskList>
            </Well>
          )}
        </div>
      )}
    </Container>
  );
}
