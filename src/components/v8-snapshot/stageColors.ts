import { PALETTE } from "@zendesk-ui/react-components";

// Stage/status tags across the prototype use a light background with a
// stronger (saturated) text color. Keyed by the visible stage label so both
// the change-request list and the ticket views can share one source of truth.
export interface StageTagColors {
  background: string;
  color: string;
}

export function getStageTagStyle(
  label: string,
): StageTagColors | undefined {
  return label === "Draft" ? undefined : getStageTagColors(label);
}

export function getStageTagColors(label: string): StageTagColors {
  switch (label) {
    case "Pending approval":
      return { background: PALETTE.blue[100], color: PALETTE.blue[700] };
    case "Scheduled":
      return { background: PALETTE.purple[100], color: PALETTE.purple[700] };
    case "Implementation":
    case "Implemented":
      return { background: PALETTE.yellow[200], color: PALETTE.yellow[800] };
    case "Review":
      return { background: PALETTE.kale[100], color: PALETTE.kale[700] };
    case "Closed":
      return { background: PALETTE.green[100], color: PALETTE.green[700] };
    case "Rolled back":
      return { background: PALETTE.orange[100], color: PALETTE.orange[700] };
    case "Canceled":
    case "Cancelled":
      return { background: PALETTE.red[100], color: PALETTE.red[700] };
    case "Draft":
    default:
      return { background: PALETTE.grey[100], color: PALETTE.grey[800] };
  }
}
