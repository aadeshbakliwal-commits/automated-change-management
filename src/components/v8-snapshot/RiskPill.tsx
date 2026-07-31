import styled from "styled-components";
import { Tag } from "@zendesk-ui/react-components";
import WarningIcon from "@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react";

// Final shared risk treatment. The neutral Low tag keeps risk visually distinct
// from change and playbook statuses; Medium and High retain warning semantics.
const RISK_HUES: Record<string, string> = {
  Low: "grey",
  Medium: "yellow",
  High: "red",
};

// Normalize any casing ("low", "LOW", "Low") to Title case for lookup + display.
const normalize = (level: string) =>
  level ? level.charAt(0).toUpperCase() + level.slice(1).toLowerCase() : level;

const Content = styled.span<{ $size: "small" | "medium" }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;

  svg {
    width: ${(p) => (p.$size === "small" ? "11px" : "12px")};
    height: ${(p) => (p.$size === "small" ? "11px" : "12px")};
    flex-shrink: 0;
  }
`;

export default function RiskPill({
  level,
  children,
  size = "medium",
  className,
}: {
  level: string;
  children?: React.ReactNode;
  size?: "small" | "medium";
  className?: string;
}) {
  const normalizedLevel = normalize(level);

  return (
    <Tag
      size={size}
      hue={RISK_HUES[normalizedLevel] ?? "grey"}
      className={className}
    >
      <Content $size={size}>
        <WarningIcon aria-hidden="true" />
        {children ?? normalizedLevel}
      </Content>
    </Tag>
  );
}
