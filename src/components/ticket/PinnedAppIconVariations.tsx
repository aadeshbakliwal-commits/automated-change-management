import styled, { css } from "styled-components";
import {
  DEFAULT_THEME,
  SM,
  ToggleIconButton,
  getColor,
} from "@zendesk-ui/react-components";
import DocumentSearchIcon from "@zendeskgarden/svg-icons/src/16/document-search-stroke.svg?react";
import MessageIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-plain-stroke.svg?react";
import StampIcon from "@zendeskgarden/svg-icons/src/16/stamp-stroke.svg?react";
import CheckIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import PinFillIcon from "../../icons/central-icon-system/pin-fill.svg?react";
import type { PinSimulation } from "./pinSimulations";

// The rail's own geometry, matching AppsBar.
const RAIL_WIDTH = 48;
const RAIL_PADDING = DEFAULT_THEME.space.xs;

const surface = (p: { theme: object }) =>
  getColor({ theme: p.theme, variable: "background.default" });

const borderDefault = (p: { theme: object }) =>
  getColor({ theme: p.theme, variable: "border.default" });

const borderSubtle = (p: { theme: object }) =>
  getColor({ theme: p.theme, variable: "border.subtle" });

const foregroundSubtle = (p: { theme: object }) =>
  getColor({ theme: p.theme, variable: "foreground.subtle" });

const foregroundPrimary = (p: { theme: object }) =>
  getColor({ theme: p.theme, variable: "foreground.primary" });

type AppDefinition = {
  id: string;
  label: string;
  Icon: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
};

const APPS: AppDefinition[] = [
  {
    id: "change-management",
    label: "Change management",
    Icon: DocumentSearchIcon,
  },
  { id: "approvals", label: "Approvals", Icon: StampIcon },
  { id: "tasks", label: "Tasks", Icon: CheckIcon },
  { id: "comments", label: "Comments", Icon: MessageIcon },
];

// The two sections that can be pinned into the Details tab today.
const PINNED_APP_IDS = ["approvals", "tasks"];

const NOTE =
  "Pinned apps drop below a short rule at the end of the rail and keep the pin badge, so grouping and badge say the same thing twice. Reads through blur and greyscale, but the icons move as they are pinned.";

const Layout = styled.div<{ $simulation: PinSimulation }>`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.xs};
  max-width: 280px;

  ${(p) =>
    p.$simulation === "blur" &&
    css`
      filter: blur(1.4px);
    `}
  ${(p) =>
    p.$simulation === "contrast" &&
    css`
      filter: contrast(0.35);
    `}
  ${(p) =>
    p.$simulation === "grayscale" &&
    css`
      filter: grayscale(1);
    `}
`;

const Note = styled(SM).attrs({ tag: "p" })`
  margin: 0;
  color: ${foregroundSubtle};
`;

// The rail sits against the right edge of the ticket, so the preview keeps it
// there: an indicator that works in isolation can still get lost in place.
const RailFrame = styled.div`
  display: flex;
  justify-content: flex-end;
  min-height: 208px;
  overflow: hidden;
  background: ${surface};
  border: 1px solid ${borderSubtle};
  border-radius: ${DEFAULT_THEME.borderRadii.lg};
`;

const Rail = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${DEFAULT_THEME.space.sm};
  box-sizing: border-box;
  width: ${RAIL_WIDTH}px;
  padding: ${RAIL_PADDING};
  border-left: 1px solid ${borderDefault};
`;

// Short enough to read as a break inside the column rather than a second edge
// running alongside the rail's own border.
const RailDivider = styled.div`
  flex-shrink: 0;
  width: 16px;
  height: 1px;
  background: ${borderDefault};
`;

const ButtonBox = styled.div`
  position: relative;
  display: flex;
`;

const SmallPinBadge = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: ${surface};
  color: ${foregroundPrimary};
  pointer-events: none;

  svg {
    width: 13px;
    height: 13px;
  }
`;

function AppEntry({
  app,
  isPinned,
}: {
  app: AppDefinition;
  isPinned: boolean;
}) {
  return (
    <ButtonBox>
      <ToggleIconButton
        aria-label={isPinned ? `${app.label}, pinned` : app.label}
        isBasic
        isPill={false}
        size="small"
        isPressed={false}
        onClick={(e) => e.preventDefault()}
      >
        <app.Icon />
      </ToggleIconButton>
      {isPinned && (
        <SmallPinBadge aria-hidden="true">
          <PinFillIcon />
        </SmallPinBadge>
      )}
    </ButtonBox>
  );
}

interface PinnedAppIconVariationsProps {
  isPinned: boolean;
  simulation: PinSimulation;
}

export default function PinnedAppIconVariations({
  isPinned,
  simulation,
}: PinnedAppIconVariationsProps) {
  const isPinnedApp = (app: AppDefinition) => PINNED_APP_IDS.includes(app.id);
  const pinnedApps = isPinned ? APPS.filter(isPinnedApp) : [];
  const railApps = isPinned ? APPS.filter((app) => !isPinnedApp(app)) : APPS;

  return (
    <Layout $simulation={simulation}>
      <RailFrame>
        <Rail>
          {railApps.map((app) => (
            <AppEntry key={app.id} app={app} isPinned={false} />
          ))}
          {pinnedApps.length > 0 && <RailDivider aria-hidden="true" />}
          {pinnedApps.map((app) => (
            <AppEntry key={app.id} app={app} isPinned />
          ))}
        </Rail>
      </RailFrame>
      <Note>{NOTE}</Note>
    </Layout>
  );
}
