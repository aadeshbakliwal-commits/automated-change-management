import styled from "styled-components";
import { DEFAULT_THEME, PALETTE, getColor } from "@zendesk-ui/react-components";

// Shared risk indicator: a small outlined pill tinted by risk level. Used
// everywhere a Risk / Risk level is shown so the treatment stays consistent.
const RISK_TOKENS: Record<string, { hue: string; shade: number }> = {
  High: { hue: DEFAULT_THEME.colors.dangerHue, shade: 700 },
  Medium: { hue: DEFAULT_THEME.colors.warningHue, shade: 700 },
  Low: { hue: DEFAULT_THEME.colors.successHue, shade: 700 },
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
  border-radius: 6px;
  background: ${PALETTE.white};
  border: ${(p) => (p.$size === "small" ? "1px" : "1.5px")} solid
    ${(p) => getRiskToken(p.$r)};
  color: ${(p) => getRiskToken(p.$r)};
  font-weight: 600;
  white-space: nowrap;
  padding: ${(p) => (p.$size === "small" ? "0 6px" : "0 8px")};
  font-size: ${(p) => (p.$size === "small" ? "11px" : "12px")};
  line-height: ${(p) => (p.$size === "small" ? "14px" : "18px")};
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
      {children ?? normalize(level)}
    </Pill>
  );
}
