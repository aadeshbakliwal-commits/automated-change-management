import { cloneElement, type ReactElement } from "react";
import { createGlobalStyle } from "styled-components";

/**
 * While the page is armed, everything under the pointer is pickable, so the
 * arrow from the picker button replaces the cursor across the whole region
 * rather than only over parts the code knows about.
 */
export const CopilotTargetStyles = createGlobalStyle`
  [data-copilot-picking],
  [data-copilot-picking] * {
    cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M3.68921 4.96392L9.08016 20.3265C9.38205 21.1868 10.5835 21.2274 10.9428 20.3895L13.6203 14.1453C13.7214 13.9094 13.9094 13.7214 14.1453 13.6203L20.3895 10.9428C21.2274 10.5835 21.1868 9.38205 20.3265 9.08016L4.96392 3.68921C4.17261 3.41153 3.41153 4.17261 3.68921 4.96392Z" fill="white" stroke="%23230d3f" stroke-width="2.05556" stroke-linejoin="round"/></svg>') 5 5, pointer !important;
  }

  /* Text selection would fight the drag-free click the picker relies on. */
  [data-copilot-picking] {
    user-select: none;
  }
`;

/**
 * Names a part of the page for the picker. Anything unnamed is labelled by the
 * text it shows, so this is only needed where that would read badly.
 */
export function copilotLabelProps(target: { id: string; label: string }) {
  return {
    "data-copilot-id": target.id,
    "data-copilot-label": target.label,
  };
}

/**
 * Renders no element of its own — the child keeps its place in the layout and
 * just carries the name the picker should show.
 */
export default function CopilotTargetable({
  target,
  children,
}: {
  target: { id: string; label: string };
  children: ReactElement;
}) {
  return cloneElement(children, copilotLabelProps(target));
}
