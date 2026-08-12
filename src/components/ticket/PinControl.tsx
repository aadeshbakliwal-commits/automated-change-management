import { Tooltip } from "@zendesk-ui/react-components";
import WidgetIconButton from "./WidgetIconButton";
import UnpinIcon from "../../icons/central-icon-system/pin-off-stroke.svg?react";

// The release control in a pinned card's header. Pinning is offered by the side
// panel the section came from, so the card itself only ever offers to let it go.
export default function PinControl({
  section,
  onUnpin,
}: {
  // Names the section in the accessible label, lowercase: "tasks", "schedule".
  section: string;
  onUnpin?: () => void;
}) {
  if (!onUnpin) return null;

  return (
    <Tooltip content="Unpin">
      <WidgetIconButton
        aria-label={`Unpin ${section}`}
        // Widget headers sit inside cards that answer to a click of their own,
        // so the pin never lets one through.
        onClick={(event) => {
          event.stopPropagation();
          onUnpin();
        }}
      >
        <UnpinIcon />
      </WidgetIconButton>
    </Tooltip>
  );
}
