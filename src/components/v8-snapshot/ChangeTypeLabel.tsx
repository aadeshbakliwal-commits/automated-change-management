import styled from 'styled-components';
import { PALETTE } from '@zendesk-ui/react-components';

// Change types are called out consistently across the prototype as a colored
// dot followed by the type label (Standard = green, Normal = blue,
// Emergency = red, Minor = yellow, Operational = purple).
export const getChangeTypeDotColor = (type: string): string => {
  if (type.includes('Emergency')) return PALETTE.red[600];
  if (type.includes('Normal')) return PALETTE.blue[600];
  if (type.includes('Standard')) return PALETTE.green[600];
  if (type.includes('Minor')) return PALETTE.yellow[600];
  if (type.includes('Operational')) return PALETTE.purple[600];
  return PALETTE.grey[600];
};

const Wrapper = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const Dot = styled.span<{ $color: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${(p) => p.$color};
  flex-shrink: 0;
`;

interface ChangeTypeLabelProps {
  type: string;
  className?: string;
}

export default function ChangeTypeLabel({ type, className }: ChangeTypeLabelProps) {
  return (
    <Wrapper className={className}>
      <Dot $color={getChangeTypeDotColor(type)} />
      {type}
    </Wrapper>
  );
}
