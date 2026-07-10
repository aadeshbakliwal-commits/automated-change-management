import styled from "styled-components";
import { DEFAULT_THEME, PALETTE, getColor } from "@zendesk-ui/react-components";
import WarningIcon from "@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react";

// Shared risk indicator: a tag tinted by risk level with a leading warning
// icon. Used everywhere a Risk / Risk level is shown so the treatment stays
// consistent — a strong (saturated) background with light text and icon.
const RISK_TOKENS: Record<string, { hue: string; shade: number }> = {
  High: { hue: DEFAULT_THEME.colors.dangerHue, shade: 700 },
  Medium: { hue: DEFAULT_THEME.colors.warningHue, shade: 700 },
  Low: { hue: "kale", shade: 700 },
};

// Normalize any casing ("low", "LOW", "Low") to Title case for lookup + display.
const normalize = (level: string) =>
  level ? level.charAt(0).toUpperCase() + level.slice(1).toLowerCase() : level;

const getRiskToken = (level: string) => {
  const key = normalize(level);
  return getColor({
    theme: DEFAULT_THEME,
    hue: RISK_TOKENS[key]?.hue ?? "grey",
    shade: RISK_TOKENS[key]?.shade ?? 600,
  });
};

const Pill = styled.span<{ $r: string; $size: "small" | "medium" }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border-radius: 6px;
  background: ${(p) => getRiskToken(p.$r)};
  color: ${PALETTE.white};
  font-weight: 600;
  white-space: nowrap;
  padding: ${(p) => (p.$size === "small" ? "0 6px" : "1px 8px")};
  font-size: ${(p) => (p.$size === "small" ? "11px" : "12px")};
  line-height: ${(p) => (p.$size === "small" ? "16px" : "18px")};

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
  return (
    <Pill $r={level} $size={size} className={className}>
      <WarningIcon aria-hidden />
      {children ?? normalize(level)}
    </Pill>
  );
}
