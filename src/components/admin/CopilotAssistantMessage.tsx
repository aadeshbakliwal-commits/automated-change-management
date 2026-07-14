import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const MessageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
  width: 100%;
`;

const ContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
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

// Bordered card that groups the numbered "what we'll define" checklist.
const NumberedCard = styled.div`
  display: flex;
  flex-direction: column;
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 12px;
  overflow: hidden;
  width: 100%;
  background: ${PALETTE.white};
`;

const NumberedRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 14px;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &:last-child {
    border-bottom: none;
  }
`;

const NumberBadge = styled.span`
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: ${PALETTE.purple[100]};
  color: ${PALETTE.purple[700]};
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 12px;
  font-weight: 700;
  line-height: 22px;
  text-align: center;
`;

const NumberedText = styled.span`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  padding-top: 1px;
`;

interface CopilotAssistantMessageProps {
  text: string;
}

// Renders assistant text as spaced blocks. Blocks whose every line is a
// numbered item ("1. …") become a bordered, stacked checklist card; other
// blocks render as paragraphs. Blocks are separated by a blank line (\n\n).
export default function CopilotAssistantMessage({ text }: CopilotAssistantMessageProps) {
  const blocks = text.split('\n\n').map(b => b.trim()).filter(Boolean);

  return (
    <MessageWrapper>
      <ContentWrapper>
        {blocks.map((block, blockIndex) => {
          const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
          const numberedPattern = /^\d+\.\s+(.*)$/;
          const isNumberedList = lines.length > 1 && lines.every(l => numberedPattern.test(l));

          if (isNumberedList) {
            return (
              <NumberedCard key={blockIndex}>
                {lines.map((line, i) => {
                  const match = line.match(numberedPattern);
                  return (
                    <NumberedRow key={i}>
                      <NumberBadge>{i + 1}</NumberBadge>
                      <NumberedText>{match ? match[1] : line}</NumberedText>
                    </NumberedRow>
                  );
                })}
              </NumberedCard>
            );
          }

          return <MessageText key={blockIndex}>{block}</MessageText>;
        })}
      </ContentWrapper>
    </MessageWrapper>
  );
}
