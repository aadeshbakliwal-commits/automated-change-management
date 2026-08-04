import { useLayoutEffect, useRef } from "react";

// Garden's Combobox scrolls its input into view whenever the selection changes,
// mount included. In a side panel that's a no-op, but on a page it drags
// everything to the approver field — on open, and again on every approver
// added. The field is already in view; it's the page around it that shouldn't
// move.
export default function StillOnSelect({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const input = ref.current?.querySelector("input");
    if (!input) return;

    const original = input.scrollIntoView;
    input.scrollIntoView = () => {};
    return () => {
      input.scrollIntoView = original;
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
