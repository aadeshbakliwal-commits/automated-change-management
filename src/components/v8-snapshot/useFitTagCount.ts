import { useLayoutEffect, useState, type RefObject } from "react";

// Garden's Combobox only accepts a fixed numeric `maxTags`, so to render "as
// many tags as fit, then + N more" we measure the trigger's width and estimate
// how many of the selected tags fit on one line. The count is fed back into
// `maxTags`, and Garden renders the "+ N more" overflow chip for the rest.

// Rough rendered width of one selection tag: avatar + gap + label text +
// horizontal padding. Capped because Garden truncates very long labels.
const estimateTagWidth = (label: string) => Math.min(240, label.length * 6.5 + 48);

// Space kept clear on the right of the trigger for the caret / editable input.
const CARET_RESERVE = 44;
// Width to keep free for the "+ N more" chip when there is overflow.
const MORE_RESERVE = 72;
// Gap between adjacent tags.
const TAG_GAP = 4;
const TRIGGER_SELECTOR = '[data-garden-id="dropdowns.combobox.trigger"]';

export function useFitTagCount(
  labels: string[],
  containerRef: RefObject<HTMLElement | null>,
): number {
  const [count, setCount] = useState(labels.length);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const compute = () => {
      const width = el.clientWidth;
      if (!width) return;

      const available = width - CARET_RESERVE;
      let used = 0;
      let fit = 0;

      for (let i = 0; i < labels.length; i += 1) {
        const tagWidth = estimateTagWidth(labels[i]) + TAG_GAP;
        // Leave room for the "+ N more" chip unless this is the last tag.
        const reserve = i < labels.length - 1 ? MORE_RESERVE : 0;
        if (used + tagWidth > available - reserve) break;
        used += tagWidth;
        fit += 1;
      }

      // If even one tag plus the overflow chip cannot fit, allow Garden to
      // collapse every selected tag into a single "+ N more" chip.
      setCount(fit);
    };

    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(el);
    return () => observer.disconnect();
  }, [labels, containerRef]);

  // The width estimate above is optimistic for wide labels. Once Garden has
  // rendered the tags, drop one at a time while they still wrap: the trigger
  // has a fixed height and `overflow: auto`, so a wrapped row turns it into a
  // scroll container that swallows the page's scroll.
  useLayoutEffect(() => {
    if (count === 0) return;

    const trigger = containerRef.current?.querySelector(TRIGGER_SELECTOR);
    if (!trigger) return;

    if (trigger.scrollHeight > trigger.clientHeight + 1) {
      setCount(count - 1);
    }
  });

  return count;
}
