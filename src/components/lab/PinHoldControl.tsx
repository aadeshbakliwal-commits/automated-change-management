import styled from "styled-components";
import { DEFAULT_THEME, Tooltip } from "@zendesk-ui/react-components";

import WidgetIconButton from "../ticket/WidgetIconButton";
import PinIcon from "../../icons/central-icon-system/pin-stroke.svg?react";
import PinFillIcon from "../../icons/central-icon-system/pin-fill.svg?react";
import UnpinIcon from "../../icons/central-icon-system/pin-off-stroke.svg?react";

/**
 * An alternative pin control that splits the two decisions a reader can make
 * about a card into two buttons.
 *
 * The pin fills or empties to say whether the section is held for every stage,
 * and is offered on every pinned card. Releasing is a different question, and
 * only makes sense for a card the reader put there — a card the stage placed
 * has nowhere to go, so it isn't offered.
 */

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xxs};
`;

export default function PinHoldControl({
  section,
  isHeld,
  onToggleHold,
  onUnpin,
}: {
  // Names the section in the accessible labels, lowercase: "tasks".
  section: string;
  isHeld?: boolean;
  onToggleHold: () => void;
  // Left out for a card the stage placed, which the reader can't release.
  onUnpin?: () => void;
}) {
  return (
    <Row>
      <Tooltip
        content={isHeld ? "Stop keeping for all stages" : "Keep for all stages"}
      >
        <WidgetIconButton
          aria-label={
            isHeld
              ? `Stop keeping ${section} for all stages`
              : `Keep ${section} for all stages`
          }
          aria-pressed={isHeld}
          onClick={(event) => {
            event.stopPropagation();
            onToggleHold();
          }}
        >
          {isHeld ? <PinFillIcon /> : <PinIcon />}
        </WidgetIconButton>
      </Tooltip>

      {onUnpin && (
        <Tooltip content="Unpin">
          <WidgetIconButton
            aria-label={`Unpin ${section}`}
            onClick={(event) => {
              event.stopPropagation();
              onUnpin();
            }}
          >
            <UnpinIcon />
          </WidgetIconButton>
        </Tooltip>
      )}
    </Row>
  );
}
