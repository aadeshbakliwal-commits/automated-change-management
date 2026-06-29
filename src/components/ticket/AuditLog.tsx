import styled from "styled-components";
import { Avatar, PALETTE } from "@zendesk-ui/react-components";
import HistoryIcon from "@zendeskgarden/svg-icons/src/16/history-stroke.svg?react";

interface ActivityEvent {
  id: string;
  actor: string;
  avatarUrl?: string;
  verb: string;
  field: string;
  from?: string;
  to?: string;
  detail?: string;
  timestamp: Date;
}

// Simplified, Jira-style activity feed: who did what, when, and the change.
const SAMPLE_ACTIVITY: ActivityEvent[] = [
  {
    id: "1",
    actor: "Alex Chen",
    verb: "updated",
    field: "Risk level",
    from: "Low",
    to: "High",
    timestamp: new Date("2026-05-20T08:05:00"),
  },
  {
    id: "2",
    actor: "Carol Davis",
    verb: "changed",
    field: "Approval status",
    from: "Pending",
    to: "Approved",
    timestamp: new Date("2026-05-18T14:15:00"),
  },
  {
    id: "3",
    actor: "Bob Smith",
    verb: "completed",
    field: "Task",
    detail: "Security scan",
    timestamp: new Date("2026-05-16T13:30:00"),
  },
  {
    id: "4",
    actor: "Alex Smith",
    verb: "changed",
    field: "Status",
    from: "Draft",
    to: "Approvals",
    timestamp: new Date("2026-05-15T14:30:00"),
  },
  {
    id: "5",
    actor: "Riley Green",
    verb: "changed",
    field: "Assignee",
    from: "Unassigned",
    to: "Alex Smith",
    timestamp: new Date("2026-05-15T10:30:00"),
  },
  {
    id: "6",
    actor: "Riley Green",
    verb: "created",
    field: "Change request",
    timestamp: new Date("2026-05-15T08:00:00"),
  },
];

function formatTimestamp(date: Date): string {
  const day = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${day} at ${time}`;
}

const Container = styled.div`
  margin-bottom: 24px;
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Row = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
`;

const AvatarWrap = styled.div`
  flex-shrink: 0;
`;

const Content = styled.div`
  flex: 1;
  min-width: 0;
`;

const PrimaryLine = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[900]};
`;

const Strong = styled.strong`
  font-weight: 700;
`;

const Timestamp = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
  margin-top: 2px;
`;

const ChangeLine = styled.div`
  margin-top: 8px;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 14px;
  color: ${PALETTE.grey[800]};
`;

const Arrow = styled.span`
  color: ${PALETTE.grey[500]};
`;

const EmptyWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 64px 24px;
`;

const EmptyIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[600]};
  margin-bottom: 16px;

  svg {
    width: 22px;
    height: 22px;
  }
`;

const EmptyTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const EmptyText = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[600]};
  max-width: 360px;
`;

interface AuditLogProps {
  events?: ActivityEvent[];
  isEmpty?: boolean;
}

export default function AuditLog({
  events = SAMPLE_ACTIVITY,
  isEmpty = false,
}: AuditLogProps) {
  if (isEmpty) {
    return (
      <EmptyWrap>
        <EmptyIcon>
          <HistoryIcon />
        </EmptyIcon>
        <EmptyTitle>No activity yet</EmptyTitle>
        <EmptyText>
          As this change request moves through review, approvals, and
          implementation, every update will be tracked here.
        </EmptyText>
      </EmptyWrap>
    );
  }

  const sortedEvents = [...events].sort(
    (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
  );

  return (
    <Container>
      <List>
        {sortedEvents.map((event) => (
          <Row key={event.id}>
            <AvatarWrap>
              <Avatar size="small">
                <img
                  alt={event.actor}
                  src={
                    event.avatarUrl ??
                    `https://i.pravatar.cc/40?u=${encodeURIComponent(event.actor)}`
                  }
                />
              </Avatar>
            </AvatarWrap>
            <Content>
              <PrimaryLine>
                <Strong>{event.actor}</Strong> {event.verb} the{" "}
                <Strong>{event.field}</Strong>
              </PrimaryLine>
              <Timestamp>{formatTimestamp(event.timestamp)}</Timestamp>
              {event.from && event.to ? (
                <ChangeLine>
                  <span>{event.from}</span>
                  <Arrow>→</Arrow>
                  <span>{event.to}</span>
                </ChangeLine>
              ) : event.detail ? (
                <ChangeLine>{event.detail}</ChangeLine>
              ) : null}
            </Content>
          </Row>
        ))}
      </List>
    </Container>
  );
}
