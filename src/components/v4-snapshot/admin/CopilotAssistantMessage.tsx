import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const MessageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
  width: 100%;
`;

const AvatarLabelRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: flex-start;
`;

const AssistantLabel = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  text-align: left;
`;

const Avatar = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 99px;
  background: linear-gradient(135deg, #8D59B1 30%, #406CC4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const SparkleIcon = () => (
  <svg width="12" height="12" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10.6165 2.2605C10.5107 1.90802 10.1863 1.66663 9.81832 1.66663C9.45032 1.66663 9.1259 1.90802 9.02015 2.2605C8.42065 4.25868 7.64362 5.68364 6.57281 6.75445C5.502 7.82526 4.07704 8.60229 2.07886 9.20179C1.72638 9.30754 1.48499 9.63196 1.48499 9.99996C1.48499 10.368 1.72638 10.6924 2.07886 10.7981C4.07704 11.3976 5.502 12.1746 6.57281 13.2455C7.64362 14.3163 8.42065 15.7412 9.02015 17.7394C9.1259 18.0919 9.45032 18.3333 9.81832 18.3333C10.1863 18.3333 10.5107 18.0919 10.6165 17.7394C11.216 15.7412 11.993 14.3163 13.0638 13.2455C14.1347 12.1746 15.5596 11.3976 17.5577 10.7981C17.9102 10.6924 18.1517 10.368 18.1517 9.99996C18.1517 9.63196 17.9102 9.30754 17.5577 9.20179C15.5596 8.60229 14.1347 7.82526 13.0638 6.75445C11.993 5.68364 11.216 4.25868 10.6165 2.2605Z" fill="white"/>
  </svg>
);

const ContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  width: 100%;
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
  width: 100%;
`;

interface CopilotAssistantMessageProps {
  text: string;
}

export default function CopilotAssistantMessage({ text }: CopilotAssistantMessageProps) {
  return (
    <MessageWrapper>
      <ContentWrapper>
        <MessageText>{text}</MessageText>
      </ContentWrapper>
    </MessageWrapper>
  );
}
