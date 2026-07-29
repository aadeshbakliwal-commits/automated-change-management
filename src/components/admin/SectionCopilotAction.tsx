import type { MouseEvent } from "react";
import styled, { css } from "styled-components";
import {
  Button,
  DEFAULT_THEME,
  PALETTE,
  Tooltip,
} from "@zendesk-ui/react-components";

/**
 * The pill surface every admin copilot entry point shares: a soft grey chip
 * that lights up under the pointer, with the glow following the cursor.
 */
export const copilotGlowSurface = css`
  && {
    --glow-x: 50%;
    --glow-y: 50%;
    position: relative;
    overflow: hidden;
    border: 0;
    border-radius: ${DEFAULT_THEME.borderRadii.full};
    background: rgba(100, 104, 100, 0.08);
    box-shadow: none;
    color: ${PALETTE.grey[900]};
    transition: background 600ms ease-out;
  }

  &&::before {
    position: absolute;
    left: var(--glow-x);
    top: var(--glow-y);
    width: ${DEFAULT_THEME.space.base * 30}px;
    height: ${DEFAULT_THEME.space.base * 30}px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(141, 89, 177, 0.4) 0%,
      rgba(141, 89, 177, 0.16) 100%
    );
    content: "";
    opacity: 0;
    pointer-events: none;
    filter: blur(${DEFAULT_THEME.space.base * 4}px);
    transform: translate(-50%, -50%);
    transition: opacity 600ms ease-out;
  }

  &&:hover {
    background: rgba(100, 104, 100, 0.08);
    box-shadow: none;
  }

  &&:hover::before {
    opacity: 0.5;
    transition: opacity 300ms ease-in;
  }

  &&:active {
    background: rgba(141, 89, 177, 0.24);
  }

  &&:active::before {
    opacity: 1;
    transform: translate(-50%, -50%) scale(4);
    transition:
      transform 600ms ease-out,
      opacity 600ms ease-out;
  }
`;

/** Anchors the glow to the pointer rather than the centre of the button. */
export function handleCopilotGlowMouseMove(event: MouseEvent<HTMLButtonElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--glow-x",
    `${event.clientX - rect.left}px`,
  );
  event.currentTarget.style.setProperty(
    "--glow-y",
    `${event.clientY - rect.top}px`,
  );
}

const SectionCopilotButton = styled(Button)<{ $isCompact?: boolean }>`
  ${copilotGlowSurface}

  && {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: ${({ $isCompact }) =>
      $isCompact ? DEFAULT_THEME.space.lg : DEFAULT_THEME.space.xl};
    min-width: 0;
    padding: 0
      ${({ $isCompact }) =>
        $isCompact
          ? DEFAULT_THEME.space.sm
          : `${DEFAULT_THEME.space.base * 4}px`};
    font-size: ${({ $isCompact }) =>
      $isCompact ? DEFAULT_THEME.fontSizes.sm : DEFAULT_THEME.fontSizes.md};
    font-weight: ${DEFAULT_THEME.fontWeights.regular};
    white-space: nowrap;
  }

  && > span {
    position: relative;
    z-index: 1;
  }
`;

/**
 * Hands a part of the playbook to the admin copilot. The tooltip names the part
 * so every one of these can read "Edit" without the buttons blurring together.
 */
export default function SectionCopilotAction({
  label,
  disabled,
  onClick,
  isCompact = false,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  isCompact?: boolean;
}) {
  return (
    <Tooltip content={label} isLabel>
      <SectionCopilotButton
        isBasic
        size="small"
        $isCompact={isCompact}
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        onMouseMove={handleCopilotGlowMouseMove}
      >
        <span>Edit</span>
      </SectionCopilotButton>
    </Tooltip>
  );
}
