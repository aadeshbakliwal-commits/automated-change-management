import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { PALETTE } from "@zendeskgarden/react-theming";
import type { CopilotTarget } from "./CopilotTargetContext";

/** Long labels are truncated so the chip stays readable next to the box. */
const MAX_LABEL = 44;

const HoverBox = styled.div`
  position: fixed;
  z-index: 9998;
  border: 2px solid ${PALETTE.purple[700]};
  border-radius: 6px;
  background: rgba(146, 86, 177, 0.1);
  pointer-events: none;
`;

const HoverLabel = styled.span`
  position: fixed;
  z-index: 9999;
  max-width: 320px;
  padding: 2px 8px;
  border-radius: 4px;
  background: ${PALETTE.purple[700]};
  color: ${PALETTE.white};
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
`;

const SelectedBox = styled.div`
  position: fixed;
  z-index: 9997;
  border: 2px solid ${PALETTE.purple[400]};
  border-radius: 6px;
  pointer-events: none;
`;

/**
 * The copilot never picks itself, and picking is confined to the armed region
 * so the nav and header stay clickable.
 */
function isPickable(node: EventTarget | null): node is HTMLElement {
  if (!(node instanceof HTMLElement)) return false;
  if (node.closest("[data-copilot-panel]")) return false;
  if (!node.closest("[data-copilot-picking]")) return false;

  const { width, height } = node.getBoundingClientRect();

  // Spacers and zero-height wrappers are not worth attaching to.
  return width > 8 && height > 8;
}

/**
 * Curated parts name themselves; everything else is named by the text it
 * shows, which is what the admin just pointed at.
 */
function labelFor(element: HTMLElement) {
  const named = element.getAttribute("data-copilot-label");
  if (named) return named;

  const text = (element.innerText || element.textContent || "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return element.tagName.toLowerCase();

  return text.length > MAX_LABEL
    ? `${text.slice(0, MAX_LABEL).trimEnd()}…`
    : text;
}

/**
 * Draws the inspector highlight over whatever the pointer is on, and keeps a
 * quieter box on the part already attached. Both are drawn as overlays rather
 * than outlines on the elements themselves, so nothing in the page shifts and
 * arbitrary nodes can be highlighted without touching their styles.
 */
export default function CopilotPickerOverlay({
  isPicking,
  selectedTarget,
  onPick,
}: {
  isPicking: boolean;
  selectedTarget: CopilotTarget | null;
  onPick: (target: CopilotTarget) => void;
}) {
  const [hover, setHover] = useState<{ rect: DOMRect; label: string } | null>(
    null,
  );
  const [selectedRect, setSelectedRect] = useState<DOMRect | null>(null);
  const hovered = useRef<HTMLElement | null>(null);

  const clearHover = useCallback(() => {
    hovered.current = null;
    setHover(null);
  }, []);

  useEffect(() => {
    if (!isPicking) {
      clearHover();
      return undefined;
    }

    const track = (event: MouseEvent) => {
      if (!isPickable(event.target)) {
        clearHover();
        return;
      }

      const element = event.target as HTMLElement;
      hovered.current = element;
      setHover({
        rect: element.getBoundingClientRect(),
        label: labelFor(element),
      });
    };

    // Swallow the press as well as the click, so a card underneath never
    // toggles and a button underneath never fires.
    const swallow = (event: MouseEvent) => {
      if (!hovered.current) return;
      event.preventDefault();
      event.stopPropagation();
    };

    const commit = (event: MouseEvent) => {
      const element = hovered.current;
      if (!element) return;

      event.preventDefault();
      event.stopPropagation();

      const label = labelFor(element);
      const owner = element.closest("[data-copilot-id]");
      onPick({
        id: element.getAttribute("data-copilot-id") ?? `element-${Date.now()}`,
        label,
        scope: `“${label}”`,
        // Pointing anywhere inside a named region still edits that region.
        scopeId: owner?.getAttribute("data-copilot-id") ?? undefined,
        element,
      });
    };

    document.addEventListener("mousemove", track, true);
    document.addEventListener("mousedown", swallow, true);
    document.addEventListener("mouseup", swallow, true);
    document.addEventListener("click", commit, true);

    return () => {
      document.removeEventListener("mousemove", track, true);
      document.removeEventListener("mousedown", swallow, true);
      document.removeEventListener("mouseup", swallow, true);
      document.removeEventListener("click", commit, true);
    };
  }, [isPicking, onPick, clearHover]);

  // The attached box has to ride along with the page it is drawn over.
  useLayoutEffect(() => {
    const element = selectedTarget?.element;

    if (!element || !element.isConnected) {
      setSelectedRect(null);
      return undefined;
    }

    const reposition = () => setSelectedRect(element.getBoundingClientRect());
    reposition();

    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);

    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [selectedTarget]);

  if (typeof document === "undefined") return null;

  const labelAbove = hover ? hover.rect.top > 24 : false;

  return createPortal(
    <>
      {selectedRect && (
        <SelectedBox
          style={{
            top: selectedRect.top - 3,
            left: selectedRect.left - 3,
            width: selectedRect.width + 6,
            height: selectedRect.height + 6,
          }}
        />
      )}
      {isPicking && hover && (
        <>
          <HoverBox
            style={{
              top: hover.rect.top - 3,
              left: hover.rect.left - 3,
              width: hover.rect.width + 6,
              height: hover.rect.height + 6,
            }}
          />
          <HoverLabel
            data-testid="copilot-picker-label"
            style={{
              top: labelAbove ? hover.rect.top - 25 : hover.rect.bottom + 7,
              left: hover.rect.left - 3,
            }}
          >
            {hover.label}
          </HoverLabel>
        </>
      )}
    </>,
    document.body,
  );
}
