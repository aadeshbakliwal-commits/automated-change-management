import { Avatar } from '@zendeskgarden/react-avatars';
import styled from 'styled-components';
import HeadsetIcon from '@zendeskgarden/svg-icons/src/12/headset-stroke.svg?react';

const MessageContainer = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  padding: 0 20px;
`;

const AvatarWrapper = styled.div`
  flex-shrink: 0;
  position: relative;
  width: 40px;
  height: 40px;
`;

const AgentBadge = styled.div`
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 16px;
  height: 16px;
  background: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;

  svg {
    width: 12px;
    height: 12px;
    color: #293239;
  }
`;

const MessageContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`;

const MessageHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #5c6970;
`;

const SenderName = styled.span`
  font-weight: 600;
  color: #293239;
`;

const Timestamp = styled.span`
  color: #5c6970;
`;

const Bubble = styled.div<{ isAgent?: boolean }>`
  background-color: ${props => props.isAgent ? '#f8f9f9' : '#ecf9f9'};
  padding: 12px;
  border-radius: 4px;
  color: #293239;
  width: fit-content;
  max-width: 100%;
`;

interface MessageBubbleProps {
  sender: string;
  timestamp: string;
  message: string;
  isAgent?: boolean;
  avatarUrl?: string;
}

export default function MessageBubble({
  sender,
  timestamp,
  message,
  isAgent = false,
  avatarUrl
}: MessageBubbleProps) {
  return (
    <MessageContainer>
      <AvatarWrapper>
        {avatarUrl ? (
          <Avatar size="medium">
            <img src={avatarUrl} alt={sender} />
          </Avatar>
        ) : (
          <Avatar size="medium" backgroundColor={isAgent ? "grey" : "blue"}>
            <Avatar.Text>{sender.charAt(0).toUpperCase()}</Avatar.Text>
          </Avatar>
        )}
        {isAgent && (
          <AgentBadge>
            <HeadsetIcon />
          </AgentBadge>
        )}
      </AvatarWrapper>
      <MessageContent>
        <MessageHeader>
          <SenderName>{sender}</SenderName>
          <Timestamp>{timestamp}</Timestamp>
        </MessageHeader>
        <Bubble isAgent={isAgent}>
          {message}
        </Bubble>
      </MessageContent>
    </MessageContainer>
  );
}
