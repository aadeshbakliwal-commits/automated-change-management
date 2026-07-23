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

const IconSlot = styled.span`
  position: relative;
  display: inline-flex;
  width: 16px;
  height: 16px;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[700]};

  & > svg {
    width: 16px;
    height: 16px;
  }
`;

const AutomationSparkle = styled.span<{ $completed: boolean }>`
  position: absolute;
  top: ${({ $completed }) => ($completed ? "4px" : "3px")};
  left: ${({ $completed }) => ($completed ? "4px" : "3px")};
  display: inline-flex;
  width: ${({ $completed }) => ($completed ? "8px" : "10px")};
  height: ${({ $completed }) => ($completed ? "8px" : "10px")};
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
  isTooltipVisible,
}: {
  completed: boolean;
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
        <IconSlot aria-hidden="true">
          {completed ? <CircleFillIcon /> : <CircleStrokeIcon />}
          <AutomationSparkle $completed={completed}>
            <SparkleIcon />
          </AutomationSparkle>
        </IconSlot>
      </ReadOnlyIconButton>
    </Tooltip>
  );
}
