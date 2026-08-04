import styled from "styled-components";
import { LG, PALETTE, getColor } from "@zendesk-ui/react-components";

import MessageIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-plain-stroke.svg?react";
import StampIcon from "@zendeskgarden/svg-icons/src/16/stamp-stroke.svg?react";
import CheckIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import CalendarIcon from "@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react";

// The heading of a card pinned into the Details tab. Each section is marked
// with the icon the apps dock gives it, so a card and the button that put it
// there read as the same thing. The schedule has no dock button of its own and
// takes the calendar it shares with the scheduling screens.
export type WidgetSection = "approvals" | "tasks" | "comments" | "schedule";

const SECTION_ICONS = {
  approvals: StampIcon,
  tasks: CheckIcon,
  comments: MessageIcon,
  schedule: CalendarIcon,
} as const;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.xs};
  min-width: 0;
`;

// The tinted chip the scheduling and policy cards give their icons, sized down
// to sit beside a card heading rather than a page section title. Every section
// takes the same blue the pin marker uses, so the pinning language reads as one
// thing rather than a colour per card.
const IconSlot = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: ${(p) => p.theme.borderRadii.md};
  background: ${PALETTE.blue[100]};
  color: ${(p) =>
    getColor({ theme: p.theme, variable: "foreground.primary" })};

  svg {
    width: 16px;
    height: 16px;
  }
`;

export default function WidgetTitle({
  section,
  children,
}: {
  section: WidgetSection;
  children: React.ReactNode;
}) {
  const Icon = SECTION_ICONS[section];

  return (
    <Row>
      <IconSlot aria-hidden="true">
        <Icon />
      </IconSlot>
      <LG style={{ margin: 0 }}>{children}</LG>
    </Row>
  );
}
