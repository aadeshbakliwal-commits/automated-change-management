import styled from "styled-components";
import {
  Button,
  PALETTE,
  Progress,
  SM,
  Well,
} from "@zendesk-ui/react-components";

import WidgetTitle, { type WidgetSection } from "./WidgetTitle";

// A card the reader can't pin or unpin: the heading, how far the section has
// got, and the action that opens the panel holding the rest of it.
const Row = styled(Well)`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: ${(p) => p.theme.space.sm};
  padding: 12px 20px;
  color: ${PALETTE.grey[900]};
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
`;

const Meter = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export interface WidgetSummaryRowProps {
  section: WidgetSection;
  title: string;
  summary?: string;
  progress?: { value: number; total: number };
  actionLabel: string;
  onAction?: () => void;
  // Passing the open state turns the action into a disclosure for the panel it
  // opens. The button then stays put in both states rather than disappearing
  // under the reader — keyboard focus survives the press, and the panel can be
  // closed from the same control that opened it.
  isActionExpanded?: boolean;
  expandedActionLabel?: string;
  actionControlsId?: string;
}

export default function WidgetSummaryRow({
  section,
  title,
  summary,
  progress,
  actionLabel,
  onAction,
  isActionExpanded,
  expandedActionLabel,
  actionControlsId,
}: WidgetSummaryRowProps) {
  const percent =
    progress && progress.total > 0
      ? Math.round((progress.value / progress.total) * 100)
      : 0;

  return (
    <Row>
      <TitleGroup>
        <WidgetTitle section={section}>{title}</WidgetTitle>
        {summary && (
          <Meter>
            {progress && (
              <div style={{ width: "40px" }}>
                <Progress value={percent} size="medium" aria-label={summary} />
              </div>
            )}
            <SM style={{ margin: 0, color: PALETTE.grey[700] }}>{summary}</SM>
          </Meter>
        )}
      </TitleGroup>
      {onAction && (
        <Button
          isBasic
          aria-expanded={isActionExpanded}
          // The panel is only in the DOM while it's open, so the reference is
          // only valid then. Closed, aria-expanded carries the state alone.
          aria-controls={isActionExpanded ? actionControlsId : undefined}
          onClick={onAction}
        >
          {isActionExpanded && expandedActionLabel
            ? expandedActionLabel
            : actionLabel}
        </Button>
      )}
    </Row>
  );
}
