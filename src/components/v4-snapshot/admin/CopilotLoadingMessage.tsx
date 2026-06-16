import styled, { keyframes } from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const shimmerAnimation = keyframes`
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

const pulseAnimation = keyframes`
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.33);
  }
`;

const MessageWrapper = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  width: 100%;
`;

const LoadingDot = styled.div`
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const Dot = styled.div`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8D59B1;
  animation: ${pulseAnimation} 1250ms ease-in-out infinite;
`;

const TextContainer = styled.div`
  display: inline-flex;
  position: relative;
  overflow: hidden;
`;

const LoadingText = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #8D59B1;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      to right,
      rgba(255, 255, 255, 0) 0%,
      rgba(255, 255, 255, 0.8) 50%,
      rgba(255, 255, 255, 0) 100%
    );
    animation: ${shimmerAnimation} 1250ms ease-in-out infinite;
  }
`;

interface CopilotLoadingMessageProps {
  text?: string;
}

export default function CopilotLoadingMessage({ text = 'Working on it' }: CopilotLoadingMessageProps) {
  return (
    <MessageWrapper>
      <LoadingDot>
        <Dot />
      </LoadingDot>
      <TextContainer>
        <LoadingText>{text}</LoadingText>
      </TextContainer>
    </MessageWrapper>
  );
}
