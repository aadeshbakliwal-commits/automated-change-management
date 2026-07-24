import styled from "styled-components";
import { IconButton, PALETTE, Tooltip } from "@zendesk-ui/react-components";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-single-fill.svg?react";
import CircleFillIcon from "@zendeskgarden/svg-icons/src/16/circle-fill.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";

import {
  AUTOMATED_TASK_TOOLTIP,
  COMPLETED_AUTOMATED_TASK_TOOLTIP,
} from "./taskAutomation";

const ReadOnlyIconButton = styled(IconButton)`
  cursor: default;
  opacity: 0.6;
`;

const IconSlot = styled.span<{ $iconSize: 16 | 20 }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[700]};

  && {
    width: ${({ $iconSize }) => $iconSize}px;
    height: ${({ $iconSize }) => $iconSize}px;
  }

  && > svg {
    width: ${({ $iconSize }) => $iconSize}px;
    height: ${({ $iconSize }) => $iconSize}px;
  }
`;

const AutomationSparkle = styled.span<{
  $completed: boolean;
  $iconSize: 16 | 20;
}>`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: inline-flex;
  width: ${({ $completed, $iconSize }) =>
    $iconSize === 20
      ? $completed
        ? "10px"
        : "12px"
      : $completed
        ? "8px"
        : "10px"};
  height: ${({ $completed, $iconSize }) =>
    $iconSize === 20
      ? $completed
        ? "10px"
        : "12px"
      : $completed
        ? "8px"
        : "10px"};
  align-items: center;
  justify-content: center;
  color: ${({ $completed }) =>
    $completed ? PALETTE.white : PALETTE.grey[800]};

  svg {
    width: 100%;
    height: 100%;
  }
`;

export default function AutomatedTaskCompletionControl({
  completed,
  iconSize = 16,
  isTooltipVisible,
}: {
  completed: boolean;
  iconSize?: 16 | 20;
  isTooltipVisible?: boolean;
}) {
  const tooltip = completed
    ? COMPLETED_AUTOMATED_TASK_TOOLTIP
    : AUTOMATED_TASK_TOOLTIP;

  return (
    <Tooltip
      content={tooltip}
      isLabel
      isVisible={isTooltipVisible ? true : undefined}
    >
      <ReadOnlyIconButton
        isBasic
        size="small"
        aria-disabled="true"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <IconSlot $iconSize={iconSize} aria-hidden="true">
          {completed ? (
            iconSize === 20 ? (
              <CircleFillIcon viewBox="0.5 0.5 15 15" />
            ) : (
              <CircleFillIcon />
            )
          ) : (
            <CircleStrokeIcon />
          )}
          <AutomationSparkle $completed={completed} $iconSize={iconSize}>
            <SparkleIcon />
          </AutomationSparkle>
        </IconSlot>
      </ReadOnlyIconButton>
    </Tooltip>
  );
}
