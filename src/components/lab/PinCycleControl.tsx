import { Tooltip } from "@zendesk-ui/react-components";

import WidgetIconButton from "../ticket/WidgetIconButton";
import PinIcon from "../../icons/central-icon-system/pin-stroke.svg?react";
import PinFillIcon from "../../icons/central-icon-system/pin-fill.svg?react";

/**
 * An alternative pin control that walks one button through the three places a
 * card can be in: here for this stage, here for every stage, and gone.
 *
 * The icon says where the card stands — an outline pin for this stage, a filled
 * one once it's held for every stage — and the tooltip says where the next
 * click takes it. Every card carries it, so a card the stage placed can be
 * unpinned the same way as one the reader pinned.
 */
export default function PinCycleControl({
  section,
  isHeld,
  onAdvance,
}: {
  // Names the section in the accessible label, lowercase: "tasks".
  section: string;
  isHeld?: boolean;
  onAdvance: () => void;
}) {
  const next = isHeld
    ? { tooltip: "Unpin", label: `Unpin ${section}` }
    : {
        tooltip: "Pin for every stage",
        label: `Pin ${section} for every stage`,
      };

  return (
    <Tooltip content={next.tooltip}>
      <WidgetIconButton
        aria-label={next.label}
        onClick={(event) => {
          event.stopPropagation();
          onAdvance();
        }}
      >
        {isHeld ? <PinFillIcon /> : <PinIcon />}
      </WidgetIconButton>
    </Tooltip>
  );
}
