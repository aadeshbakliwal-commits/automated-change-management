import styled from "styled-components";
import { getColor, PALETTE, Tag } from "@zendesk-ui/react-components";

/** Keeps the count on the same baseline as the tab's own label. */
export const TabLabel = styled.span`
  display: inline-flex;
  align-items: center;
`;

const CountTag = styled(Tag)<{ $active: boolean }>`
  && {
    margin-left: 8px;
    background-color: ${(p) =>
      p.$active
        ? getColor({ theme: p.theme, variable: "foreground.primary" })
        : PALETTE.grey[200]};
    color: ${(p) => (p.$active ? PALETTE.white : PALETTE.grey[800])};
  }
`;

/** How many rows sit behind a tab, shown as a pill beside its label. */
export default function TabCount({
  count,
  active,
}: {
  count: number;
  active: boolean;
}) {
  return (
    <CountTag size="small" hue="grey" isPill $active={active}>
      <span>{count}</span>
    </CountTag>
  );
}
