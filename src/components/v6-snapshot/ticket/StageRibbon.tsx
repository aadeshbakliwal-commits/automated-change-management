import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const RibbonContainer = styled.div`
  display: flex;
  gap: 0;
  background: ${PALETTE.grey[100]};
  border-bottom: 1px solid ${PALETTE.grey[300]};
  padding: 0;
`;

interface StageItemProps {
  isActive: boolean;
}

const StageItem = styled.div<StageItemProps>`
  flex: 1;
  padding: 16px 20px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.isActive ? PALETTE.blue[700] : PALETTE.grey[700]};
  background: ${props => props.isActive ? 'white' : 'transparent'};
  border-bottom: 3px solid ${props => props.isActive ? PALETTE.blue[600] : 'transparent'};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.isActive ? 'white' : PALETTE.grey[200]};
  }
`;

const stages = ['Draft', 'Review', 'Scheduled', 'Implementation', 'Post-Implementation'];

interface StageRibbonProps {
  activeStage: string;
}

export default function StageRibbon({ activeStage }: StageRibbonProps) {
  return (
    <RibbonContainer>
      {stages.map((stage) => (
        <StageItem key={stage} isActive={stage === activeStage}>
          {stage}
        </StageItem>
      ))}
    </RibbonContainer>
  );
}
