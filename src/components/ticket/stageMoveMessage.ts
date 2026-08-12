// Advancing a stage rearranges the Details tab on the reader's behalf, often
// while they're looking at the stepper rather than the cards. These are the
// words that report it, shared by the ticket and the lab that tries
// alternatives to it, so the two can't drift apart.

// Long enough to read the message, short enough that it doesn't sit over the
// cards it is talking about.
export const MOVE_TOAST_DISMISS_MS = 5500;

// How arriving at each stage is described. A forward step is something the
// reader submitted, so the message uses the words their button, modal, and
// failure toast already used. Stepping backwards submits nothing, so those fall
// back to "moved to".
export const STAGE_ARRIVAL: Record<string, string> = {
  Approvals: "submitted for approval",
  Scheduled: "submitted to Scheduled",
  Implementation: "submitted to Implementation",
  Review: "submitted to Review",
  Closed: "submitted to Closed",
};

// Oxford comma, per the content standards.
function formatSectionList(labels: string[]) {
  if (labels.length < 3) return labels.join(" and ");
  return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
}

/**
 * One line per destination rather than per section: three sections leaving for
 * the same panel is one move to read, not three near-identical lines.
 */
export function buildMoveLines(moves: { label: string; home: string }[]) {
  const destinations = new Map<string, string[]>();

  moves.forEach(({ label, home }) => {
    destinations.set(home, [...(destinations.get(home) ?? []), label]);
  });

  return [...destinations].map(
    ([home, labels]) => `${formatSectionList(labels)} moved to ${home}`,
  );
}
