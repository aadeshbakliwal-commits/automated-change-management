import { useState } from "react";
import styled from "styled-components";
import {
  Anchor,
  Avatar,
  MD,
  PALETTE,
  SM,
  Tag,
  Timeline,
  ToggleButton,
} from "@zendesk-ui/react-components";
import StampIcon from "@zendeskgarden/svg-icons/src/16/stamp-stroke.svg?react";
import CheckCircleIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import ArrowRetweetIcon from "@zendeskgarden/svg-icons/src/16/arrow-retweet-stroke.svg?react";
import PencilIcon from "@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react";
import GithubIcon from "@zendeskgarden/svg-icons/src/16/github-stroke.svg?react";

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

const Container = styled.div`
  margin-bottom: 24px;
`;

const FiltersContainer = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
`;

const EventItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
`;

const TimelineIconWrapper = styled.div`
  color: ${PALETTE.grey[700]};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const PrimaryLine = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  margin: 0 0 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SecondaryText = styled(MD)`
  color: ${PALETTE.grey[800]};
  margin: 0;
`;

const MetadataLine = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const TertiaryBlock = styled.div`
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 12px;
  gap: 8px;
  border: 1px solid #e9ebed;
  border-radius: 4px;
  align-self: stretch;

  pre {
    margin: 0;
    font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
    font-size: 12px;
    line-height: 1.5;
    color: ${PALETTE.grey[800]};
    white-space: pre-wrap;
    word-break: break-word;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 0;
    font-size: 13px;

    th,
    td {
      text-align: left;
      padding: 6px 8px;
      border-bottom: 1px solid ${PALETTE.grey[300]};
    }

    th {
      font-weight: 600;
      color: ${PALETTE.grey[700]};
    }

    td {
      color: ${PALETTE.grey[800]};
    }
  }

  blockquote {
    margin: 0;
    padding-left: 12px;
    border-left: 3px solid ${PALETTE.blue[400]};
    color: ${PALETTE.grey[700]};
    font-size: 13px;
    line-height: 1.5;
  }
`;

const LinkedTicketBadge = styled.div`
  display: flex;
  align-items: center;
  padding: 8px 12px;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e9ebed;
  border-radius: 4px;
  margin: 8px 0 0 0;
`;

const ApprovalCard = styled.div`
  display: flex;
  align-items: center;
  padding: 8px 12px;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e9ebed;
  border-radius: 4px;
  margin: 8px 0 0 0;
`;

const KeyValuePair = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 0;
  gap: 2px;
  align-self: stretch;
`;

const Key = styled.div`
  font-weight: 600;
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[800]};
`;

const ValueContainer = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  align-content: flex-start;
  padding: 0;
  gap: 2px 4px;
  align-self: stretch;
`;

const Value = styled.span<{ isRemoved?: boolean }>`
  font-weight: 400;
  font-size: 14px;
  line-height: 20px;
  color: ${(props) =>
    props.isRemoved ? PALETTE.grey[700] : PALETTE.grey[800]};
  text-decoration: ${(props) => (props.isRemoved ? "line-through" : "none")};
`;

interface LinkedTicket {
  ticketNumber: string;
  subject?: string;
  status: "Open" | "Pending" | "Solved";
  assignee: {
    name: string;
    avatarUrl?: string;
  };
}

interface ApprovalInfo {
  name: string;
  avatarUrl?: string;
  subject?: string;
  status: "withdrawn" | "pending" | "approved" | "denied";
}

interface AuditEvent {
  id: string;
  category: "state" | "governance" | "approval" | "task" | "pipeline";
  primaryText: string;
  secondaryText?: string; // For task item names
  actor: string;
  timestamp: Date;
  categoryLabel: string;
  tertiaryContent?: {
    type:
      | "notes"
      | "code"
      | "table"
      | "json"
      | "diff"
      | "linkedTicket"
      | "fieldChanges"
      | "approvalList";
    content: any;
  };
}

interface AuditLogProps {
  events?: AuditEvent[];
}

// Sample audit events demonstrating the 5 categories
const SAMPLE_EVENTS: AuditEvent[] = [
  {
    id: "1",
    category: "governance",
    primaryText: "Change updated",
    secondaryText: "Risk level",
    actor: "Alex Chen (Change Owner)",
    timestamp: new Date("2026-05-20T08:05:00"),
    categoryLabel: "Override",
    tertiaryContent: {
      type: "fieldChanges",
      content: [
        {
          field: "Risk level",
          newValue: "High",
          oldValue: "Low",
        },
      ],
    },
  },
  {
    id: "2",
    category: "pipeline",
    primaryText: "Jenkins deployment build #8412 failed",
    actor: "Jenkins CI/CD Integration",
    timestamp: new Date("2026-05-20T08:12:00"),
    categoryLabel: "Pipeline",
    tertiaryContent: {
      type: "code",
      content: `[ERROR] Webpack compilation failed: Module not found: Error: Can't resolve './components/AuthRoute' in '/var/jenkins/workspace/billing-api/src'
[INFO] Deployment halted. Current environment state: Staging-Active (Stable).
[INFO] Auto-triggered notification sent to Slack channel #alerts-eng.`,
    },
  },
  {
    id: "3",
    category: "pipeline",
    primaryText: "GitHub pull request #643 successfully merged",
    actor: "GitHub Webhook",
    timestamp: new Date("2026-05-19T16:30:00"),
    categoryLabel: "Code Verification",
    tertiaryContent: {
      type: "table",
      content: [
        { key: "Repository", value: "enterprise-apps / billing-service" },
        { key: "Target Branch", value: "main" },
        {
          key: "Merge Commit SHA",
          value: "4f8e9a2b7c1d3e5f6g7h8i9j0k1l2m3n4o5p6q7r",
        },
        {
          key: "Approved By",
          value: "@chloe_jones (Security Principal), @sam_dev",
        },
      ],
    },
  },
  {
    id: "4",
    category: "approval",
    primaryText: "CAB approval chain completed and finalized",
    actor: "Change Advisory Board (System)",
    timestamp: new Date("2026-05-20T09:00:00"),
    categoryLabel: "Approved",
    tertiaryContent: {
      type: "approvalList",
      content: {
        name: "Change Advisory Board",
        avatarUrl: "https://i.pravatar.cc/16?u=cab",
        subject: "High-risk production deployment approval",
        status: "approved",
      },
    },
  },
  {
    id: "5",
    category: "governance",
    primaryText: "Change updated",
    secondaryText: "Backout plan",
    actor: "Alex Chen (Change Owner)",
    timestamp: new Date("2026-05-20T07:30:00"),
    categoryLabel: "Edit",
    tertiaryContent: {
      type: "fieldChanges",
      content: [
        {
          field: "Backout plan",
          newValue:
            "1. SSH into active node. 2. Execute /scripts/rollback_v1.sh --force. 3. Verify server status using health_check endpoint.",
          oldValue: "Run the rollback script if the service fails to boot.",
        },
      ],
    },
  },
  {
    id: "6",
    category: "state",
    primaryText: "Change transitioned from Draft to Review",
    actor: "System",
    timestamp: new Date("2026-05-15T14:30:00"),
    categoryLabel: "Stage Change",
    tertiaryContent: {
      type: "notes",
      content:
        "All draft requirements met. Change is now pending approval from governance groups.",
    },
  },
  {
    id: "7",
    category: "approval",
    primaryText: "IT Director approval granted",
    actor: "Carol Davis",
    timestamp: new Date("2026-05-15T14:15:00"),
    categoryLabel: "Approved",
    tertiaryContent: {
      type: "approvalList",
      content: {
        name: "Carol Davis",
        avatarUrl: "https://i.pravatar.cc/16?u=carol",
        subject: "Infrastructure and capacity verification",
        status: "approved",
      },
    },
  },
  {
    id: "8",
    category: "task",
    primaryText: "Task completed",
    secondaryText: "Security scan",
    actor: "Bob Smith",
    timestamp: new Date("2026-05-15T13:30:00"),
    categoryLabel: "Task Complete",
  },
  {
    id: "9",
    category: "task",
    primaryText: "Task completed",
    secondaryText: "Database schema update",
    actor: "Alice Chen",
    timestamp: new Date("2026-05-15T12:00:00"),
    categoryLabel: "Task Complete",
  },
  {
    id: "11",
    category: "task",
    primaryText: "Task edited",
    secondaryText: "Configure monitor and accessories",
    actor: "Emily Tran",
    timestamp: new Date("2026-05-15T11:23:00"),
    categoryLabel: "Task Edited",
    tertiaryContent: {
      type: "fieldChanges",
      content: [
        {
          field: "Name",
          newValue: "Configure monitor and accessories",
          oldValue: "Configure monitor and peripherals",
        },
        {
          field: "Description",
          newValue: "Update policy doc",
          oldValue: "Update policy doc and send update",
        },
      ],
    },
  },
  {
    id: "12",
    category: "task",
    primaryText: "Ticket linked to task",
    secondaryText: "Add VPN access",
    actor: "Emily Tran",
    timestamp: new Date("2026-05-15T10:15:00"),
    categoryLabel: "Linked",
    tertiaryContent: {
      type: "linkedTicket",
      content: {
        ticketNumber: "#643",
        subject: "Add VPN access",
        status: "Open",
        assignee: {
          name: "Chloe Jones",
          avatarUrl: "https://i.pravatar.cc/20?u=chloe",
        },
      },
    },
  },
  {
    id: "10",
    category: "state",
    primaryText: "Change request CHG-1234 created",
    actor: "Riley Green",
    timestamp: new Date("2026-05-15T08:00:00"),
    categoryLabel: "Created",
  },
];

function formatTimestamp(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getCategoryTagHue(category: string): string {
  switch (category) {
    case "state":
      return "blue";
    case "governance":
      return "orange";
    case "approval":
      return "green";
    case "task":
      return "purple";
    case "pipeline":
      return "grey";
    default:
      return "grey";
  }
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "state":
      return ArrowRetweetIcon;
    case "governance":
      return PencilIcon;
    case "approval":
      return StampIcon;
    case "task":
      return CheckCircleIcon;
    case "pipeline":
      return GithubIcon;
    default:
      return null;
  }
}

function parseActor(actor: string): {
  name: string;
  role?: string;
  shouldLink: boolean;
} {
  // Check if actor has a role in parentheses
  const match = actor.match(/^(.+?)\s*\((.+?)\)$/);

  if (match) {
    const name = match[1].trim();
    const role = match[2].trim();

    // Don't link system actors
    const systemKeywords = [
      "System",
      "Integration",
      "Webhook",
      "Board",
      "API",
      "Bot",
      "Automation",
    ];
    const shouldLink = !systemKeywords.some((keyword) =>
      name.includes(keyword),
    );

    return { name, role, shouldLink };
  }

  // No parentheses - check if it's a system actor
  const systemKeywords = [
    "System",
    "Integration",
    "Webhook",
    "Board",
    "API",
    "Bot",
    "Automation",
  ];
  const shouldLink = !systemKeywords.some((keyword) => actor.includes(keyword));

  return { name: actor, shouldLink };
}

function renderTertiaryContent(content?: AuditEvent["tertiaryContent"]) {
  if (!content) return null;

  switch (content.type) {
    case "notes":
      return (
        <TertiaryBlock>
          <blockquote>{content.content}</blockquote>
        </TertiaryBlock>
      );

    case "code":
      return (
        <TertiaryBlock>
          <pre>{content.content}</pre>
        </TertiaryBlock>
      );

    case "table":
      return (
        <TertiaryBlock>
          {content.content.map((row: any, idx: number) => (
            <KeyValuePair key={idx}>
              <Key>{row.key}</Key>
              <ValueContainer>
                <Value>{row.value}</Value>
              </ValueContainer>
            </KeyValuePair>
          ))}
        </TertiaryBlock>
      );

    case "json":
      return (
        <TertiaryBlock>
          <pre>{JSON.stringify(content.content, null, 2)}</pre>
        </TertiaryBlock>
      );

    case "diff":
      return (
        <TertiaryBlock>
          <KeyValuePair>
            <Key>Old Value</Key>
            <ValueContainer>
              <Value isRemoved>{content.content.removed}</Value>
            </ValueContainer>
          </KeyValuePair>
          <KeyValuePair>
            <Key>New Value</Key>
            <ValueContainer>
              <Value>{content.content.added}</Value>
            </ValueContainer>
          </KeyValuePair>
        </TertiaryBlock>
      );

    case "linkedTicket":
      return (
        <LinkedTicketBadge>
          <div
            style={{
              width: "16px",
              height: "16px",
              color: PALETTE.grey[600],
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
            }}
          >
            <TicketLinkIcon />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Tag
              size="small"
              hue={
                content.content.status === "Open"
                  ? "red"
                  : content.content.status === "Pending"
                    ? "yellow"
                    : "green"
              }
            >
              <span>{content.content.status}</span>
            </Tag>
            <Anchor
              href="#"
              style={{
                fontSize: "12px",
                fontWeight: 400,
                textDecoration: "underline",
              }}
            >
              {content.content.ticketNumber}
            </Anchor>
          </div>
          <Tag size="medium" isPill>
            <Tag.Avatar>
              <Avatar size="extraextrasmall">
                <img
                  alt={content.content.assignee.name}
                  src={content.content.assignee.avatarUrl}
                />
              </Avatar>
            </Tag.Avatar>
            <span>{content.content.assignee.name}</span>
          </Tag>
          {content.content.subject && (
            <span style={{ fontSize: "12px", color: PALETTE.grey[700] }}>
              {content.content.subject}
            </span>
          )}
        </LinkedTicketBadge>
      );

    case "fieldChanges":
      return (
        <TertiaryBlock>
          {content.content.map((change: any, idx: number) => (
            <KeyValuePair key={idx}>
              <Key>{change.field}</Key>
              <ValueContainer>
                <Value>{change.newValue}</Value>
                {change.oldValue && <Value isRemoved>{change.oldValue}</Value>}
              </ValueContainer>
            </KeyValuePair>
          ))}
        </TertiaryBlock>
      );

    case "approvalList":
      const approval = content.content as ApprovalInfo;
      const getApprovalTagHue = (status: string) => {
        switch (status) {
          case "approved":
            return "green";
          case "denied":
            return "red";
          case "pending":
            return "blue";
          case "withdrawn":
            return "grey";
          default:
            return "grey";
        }
      };
      const getApprovalLabel = (status: string) => {
        switch (status) {
          case "approved":
            return "Approved";
          case "denied":
            return "Denied";
          case "pending":
            return "Decision pending";
          case "withdrawn":
            return "Withdrawn";
          default:
            return status;
        }
      };
      return (
        <ApprovalCard>
          <div
            style={{
              width: "16px",
              height: "16px",
              color: PALETTE.grey[600],
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
            }}
          >
            <StampIcon />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Tag size="small" hue={getApprovalTagHue(approval.status)}>
              <span>{getApprovalLabel(approval.status)}</span>
            </Tag>
          </div>
          <Tag size="medium" isPill style={{ background: PALETTE.grey[200] }}>
            <Tag.Avatar>
              <Avatar size="extraextrasmall">
                <img
                  alt={approval.name}
                  src={
                    approval.avatarUrl ||
                    `https://i.pravatar.cc/16?u=${approval.name}`
                  }
                />
              </Avatar>
            </Tag.Avatar>
            <span>{approval.name}</span>
          </Tag>
          {approval.subject && (
            <span style={{ fontSize: "12px", color: PALETTE.grey[700] }}>
              {approval.subject}
            </span>
          )}
        </ApprovalCard>
      );

    default:
      return null;
  }
}

type CategoryFilter =
  | "all"
  | "state"
  | "governance"
  | "approval"
  | "task"
  | "pipeline";

export default function AuditLog({ events = SAMPLE_EVENTS }: AuditLogProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("all");

  // Sort events by timestamp, newest first
  const sortedEvents = [...events].sort(
    (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
  );

  // Filter events based on active filter
  const filteredEvents =
    activeFilter === "all"
      ? sortedEvents
      : sortedEvents.filter((event) => event.category === activeFilter);

  const filters: { value: CategoryFilter; label: string }[] = [
    { value: "all", label: "All activity" },
    { value: "state", label: "State changes" },
    { value: "governance", label: "Governance" },
    { value: "approval", label: "Approvals" },
    { value: "task", label: "Tasks" },
    { value: "pipeline", label: "Pipeline" },
  ];

  return (
    <Container>
      <FiltersContainer>
        {filters.map((filter) => {
          const Icon =
            filter.value === "all" ? null : getCategoryIcon(filter.value);
          return (
            <ToggleButton
              key={filter.value}
              size="medium"
              isPressed={activeFilter === filter.value}
              onClick={() => setActiveFilter(filter.value)}
            >
              {Icon && (
                <span
                  style={{
                    display: "inline-flex",
                    marginRight: "6px",
                    verticalAlign: "middle",
                  }}
                >
                  <Icon />
                </span>
              )}
              {filter.label}
            </ToggleButton>
          );
        })}
      </FiltersContainer>
      <Timeline>
        {filteredEvents.map((event) => {
          const Icon = getCategoryIcon(event.category);
          return (
            <Timeline.Item
              key={event.id}
              icon={
                Icon ? (
                  <TimelineIconWrapper>
                    <Icon />
                  </TimelineIconWrapper>
                ) : undefined
              }
            >
              <Timeline.Content>
                <EventItem>
                  <PrimaryLine>{event.primaryText}</PrimaryLine>
                  <MetadataLine>
                    {(() => {
                      const { name, role, shouldLink } = parseActor(
                        event.actor,
                      );
                      return (
                        <>
                          {shouldLink ? (
                            <Anchor href="#" style={{ fontSize: "12px" }}>
                              {name}
                            </Anchor>
                          ) : (
                            <span>{name}</span>
                          )}
                          {role && <span> ({role})</span>}
                        </>
                      );
                    })()}
                    <span>•</span>
                    <span>{formatTimestamp(event.timestamp)}</span>
                    {event.category !== "task" &&
                      event.category !== "approval" && (
                        <>
                          <span>•</span>
                          <Tag
                            size="small"
                            hue={getCategoryTagHue(event.category)}
                          >
                            <span>{event.categoryLabel}</span>
                          </Tag>
                        </>
                      )}
                  </MetadataLine>
                  {event.secondaryText && (
                    <SecondaryText>{event.secondaryText}</SecondaryText>
                  )}
                  {renderTertiaryContent(event.tertiaryContent)}
                </EventItem>
              </Timeline.Content>
            </Timeline.Item>
          );
        })}
      </Timeline>
    </Container>
  );
}
