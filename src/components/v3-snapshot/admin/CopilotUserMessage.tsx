import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const MessageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
  width: 100%;
  padding-left: 40px;
`;

const AvatarLabelRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;
`;

const UserLabel = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  text-align: right;
`;

const Avatar = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 99px;
  background: ${PALETTE.purple[400]};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: ${PALETTE.white};
`;

const MessageBubble = styled.div<{ $isLast?: boolean }>`
  background: #f7f4fa;
  padding: 10px 12px;
  border-radius: ${props => props.$isLast ? '16px 4px 4px 16px' : '16px 4px 4px 4px'};
  max-width: 100%;
  width: fit-content;
  min-width: 0;
  align-self: flex-end;
`;

const MessageText = styled.p`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  margin: 0;
  word-break: break-word;
`;

interface CopilotUserMessageProps {
  text: string;
  showAvatar?: boolean;
  userName?: string;
  isLast?: boolean;
}

export default function CopilotUserMessage({
  text,
  showAvatar = false,
  userName = 'You',
  isLast = false
}: CopilotUserMessageProps) {
  return (
    <MessageWrapper>
      <MessageBubble $isLast={isLast}>
        <MessageText>{text}</MessageText>
      </MessageBubble>
    </MessageWrapper>
  );
}
