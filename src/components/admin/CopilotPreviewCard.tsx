import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button } from '@zendeskgarden/react-buttons';

const PreviewContainer = styled.div`
  background: #eee7f3;
  border-radius: 16px;
  overflow: hidden;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const PreviewHeader = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 32px;
  padding: 8px 20px 4px 20px;
  width: 100%;
`;

const PreviewLabel = styled.div`
  flex: 1;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #422953;
`;

const PreviewContent = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 16px;
  padding: 20px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SummaryTitle = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #3d4040;
  padding: 2px 0;
`;

const SummaryList = styled.ul`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #3d4040;
  margin: 0;
  padding: 2px 0 2px 21px;
  list-style: disc;

  li {
    margin-bottom: 0;
  }
`;

const ViewFullLink = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #4f6bbf;
  padding: 2px 0;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

interface CopilotPreviewCardProps {
  title: string;
  items: string[];
}

export default function CopilotPreviewCard({ title, items }: CopilotPreviewCardProps) {
  return (
    <PreviewContainer>
      <PreviewHeader>
        <PreviewLabel>{title}</PreviewLabel>
      </PreviewHeader>
      <PreviewContent>
        <SummaryTitle>Summary</SummaryTitle>
        <SummaryList>
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </SummaryList>
        <ViewFullLink>View full preview</ViewFullLink>
      </PreviewContent>
    </PreviewContainer>
  );
}
