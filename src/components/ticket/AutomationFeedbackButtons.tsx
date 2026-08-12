import { useState } from "react";
import styled from "styled-components";
import { PALETTE, SM } from "@zendesk-ui/react-components";
import ThumbsUpIcon from "@zendeskgarden/svg-icons/src/16/thumbs-up-stroke.svg?react";
import ThumbsDownIcon from "@zendeskgarden/svg-icons/src/16/thumbs-down-stroke.svg?react";

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid ${PALETTE.grey[200]};
`;

const FeedbackButton = styled.button<{ $active?: boolean; $variant: "up" | "down" }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid ${PALETTE.grey[300]};
  background: ${(p) =>
    p.$active
      ? p.$variant === "up"
        ? PALETTE.green[100]
        : PALETTE.red[100]
      : PALETTE.white};
  color: ${PALETTE.grey[700]};
  font-size: 12px;
  cursor: pointer;

  &:hover {
    background: ${PALETTE.grey[100]};
  }

  svg { width: 14px; height: 14px; }
`;

interface AutomationFeedbackButtonsProps {
  recommendationId: string;
}

export default function AutomationFeedbackButtons({
  recommendationId,
}: AutomationFeedbackButtonsProps) {
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const storageKey = `acm-feedback-${recommendationId}`;

  const handleFeedback = (value: "up" | "down") => {
    setFeedback(value);
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // ignore
    }
  };

  return (
    <Row>
      <SM style={{ color: PALETTE.grey[600], margin: 0, flex: 1 }}>
        Was this helpful?
      </SM>
      <FeedbackButton
        type="button"
        $variant="up"
        $active={feedback === "up"}
        onClick={() => handleFeedback("up")}
        aria-label="Helpful"
      >
        <ThumbsUpIcon />
        Yes
      </FeedbackButton>
      <FeedbackButton
        type="button"
        $variant="down"
        $active={feedback === "down"}
        onClick={() => handleFeedback("down")}
        aria-label="Not helpful"
      >
        <ThumbsDownIcon />
        No
      </FeedbackButton>
    </Row>
  );
}
