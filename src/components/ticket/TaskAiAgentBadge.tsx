import styled from "styled-components";
import { PALETTE, SM } from "@zendesk-ui/react-components";

import BotSparkleIcon from "@zendeskgarden/svg-icons/src/16/bot-sparkle-stroke.svg?react";

const Badge = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding: 8px 12px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 4px;
`;

const BadgeIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${PALETTE.grey[700]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const AgentName = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

export default function TaskAiAgentBadge({
  className,
}: {
  className?: string;
}) {
  return (
    <Badge className={className}>
      <BadgeIcon>
        <BotSparkleIcon aria-hidden="true" />
      </BadgeIcon>
      <AgentName>AI agent</AgentName>
    </Badge>
  );
}
