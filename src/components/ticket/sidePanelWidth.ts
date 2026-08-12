import { useEapMode } from "../EapModeContext";

// Every app in the rail opens a 360px panel. Tasks and Approvals carry the
// densest content of the set — nested task rows, approver groups — so EAP gives
// those two a wider column and leaves the rest of the rail alone.
export const SIDE_PANEL_WIDTH = 360;
export const WIDE_SIDE_PANEL_WIDTH = 460;

export function useSidePanelWidth(): number {
  return useEapMode() ? WIDE_SIDE_PANEL_WIDTH : SIDE_PANEL_WIDTH;
}
