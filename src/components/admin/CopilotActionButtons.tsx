import { useState } from 'react';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const ActionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-start;
  justify-content: flex-end;
  width: 100%;
`;

const ActionPill = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 10px 16px;
  background: rgba(100, 104, 100, 0.08);
  border: none;
  border-radius: 99px;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  cursor: pointer;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  transition: background 600ms ease-out;
  --glow-x: 0px;
  --glow-y: 0px;

  &::before {
    content: '';
    position: absolute;
    width: 120px;
    height: 120px;
    background: radial-gradient(
      circle,
      rgba(141, 89, 177, 0.4) 0%,
      rgba(141, 89, 177, 0.16) 100%
    );
    border-radius: 50%;
    opacity: 0;
    pointer-events: none;
    filter: blur(16px);
    left: var(--glow-x);
    top: var(--glow-y);
    transform: translate(-50%, -50%);
    transition: opacity 600ms ease-out;
  }

  &:hover::before {
    opacity: 0.5;
    transition: opacity 300ms ease-in;
  }

  &:active {
    background: rgba(141, 89, 177, 0.24);
  }

  &:active::before {
    opacity: 1;
    transform: translate(-50%, -50%) scale(4);
    transition: transform 600ms ease-out, opacity 600ms ease-out;
  }

  span {
    position: relative;
    z-index: 1;
  }
`;

interface Action {
  label: string;
  onClick: () => void;
}

interface CopilotActionButtonsProps {
  actions: Action[];
}

export default function CopilotActionButtons({ actions }: CopilotActionButtonsProps) {
  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    (e.currentTarget as HTMLButtonElement).style.setProperty('--glow-x', `${x}px`);
    (e.currentTarget as HTMLButtonElement).style.setProperty('--glow-y', `${y}px`);
  };

  return (
    <ActionsRow>
      {actions.map((action, index) => (
        <ActionPill
          key={index}
          onClick={action.onClick}
          onMouseMove={handleMouseMove}
        >
          <span>{action.label}</span>
        </ActionPill>
      ))}
    </ActionsRow>
  );
}
