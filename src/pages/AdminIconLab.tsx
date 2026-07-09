import { useState } from "react";
import styled, { css } from "styled-components";
import { ThemeProvider, PALETTE, getColor } from "@zendesk-ui/react-components";

// Exploration page — picking the nav icon for a top-level "Change management"
// item in the Admin Center left rail (the Flora chrome menu). It renders a
// faithful replica of the real admin nav rail (@zendesk-ui/navigation) — the
// real <Nav> can't be embedded here because <Product> forces a 100vw×100vh
// grid — then lets us swap the Change-management icon live and compare
// candidates side by side. Standalone lab page (route: /lab/admin-icon), NOT
// wired into the prototype.
//
// Rail spec mirrored from @zendesk-ui/navigation:
//   rail width  = space.base*14 = 56px
//   item height = space.base*12 = 48px
//   highlight   = space.base*8  = 32px, radius borderRadii.lg = 12px
//   icon        = 20px, color foreground.subtle
//   current     = background.emphasis (offset) pill + foreground.onEmphasis
//
// flora-check (icons only): every icon comes from @zendesk-ui/assets/20px.

/* Rail item icons — the real Admin Center nav set (matches AdminNav.tsx). */
import HomeIcon from "@zendesk-ui/assets/icons/20px/home-fill.svg?react";
import BuildingIcon from "@zendesk-ui/assets/icons/20px/building-fill.svg?react";
import PeopleIcon from "@zendesk-ui/assets/icons/20px/people-fill.svg?react";
import PaperPlaneIcon from "@zendesk-ui/assets/icons/20px/paper-plane-fill.svg?react";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react";
import MonitorIcon from "@zendesk-ui/assets/icons/20px/monitor-fill.svg?react";
import FlowIcon from "@zendesk-ui/assets/icons/20px/flow-fill.svg?react";
import SquareGridIcon from "@zendesk-ui/assets/icons/20px/square-grid-circle-fill.svg?react";
import LaptopPhoneIcon from "@zendesk-ui/assets/icons/20px/laptop-phone-fill.svg?react";
import CheckSquareIcon from "@zendesk-ui/assets/icons/20px/check-square-fill.svg?react";
import RocketIcon from "@zendesk-ui/assets/icons/20px/rocket-fill.svg?react";

/* Change-management icon candidates. flow-fill is deliberately excluded — it's
 * already the "Objects and rules" icon in the same rail. */
import SquarePencilIcon from "@zendesk-ui/assets/icons/20px/square-pencil-fill.svg?react";
import HistoryIcon from "@zendesk-ui/assets/icons/20px/history-fill.svg?react";
import WrenchIcon from "@zendesk-ui/assets/icons/20px/wrench-fill.svg?react";
import ShapesIcon from "@zendesk-ui/assets/icons/20px/shapes-fill.svg?react";
import SproutIcon from "@zendesk-ui/assets/icons/20px/sprout-fill.svg?react";
import FlagIcon from "@zendesk-ui/assets/icons/20px/flag-fill.svg?react";

type IconCmp = React.ComponentType<React.SVGProps<SVGSVGElement>>;

interface Candidate {
  id: string;
  name: string; // asset filename
  Icon: IconCmp;
  rationale: string;
}

const CANDIDATES: Candidate[] = [
  {
    id: "square-pencil",
    name: "square-pencil-fill",
    Icon: SquarePencilIcon,
    rationale: "Edit / modify — the literal act of making a change. (recommended)",
  },
  {
    id: "history",
    name: "history-fill",
    Icon: HistoryIcon,
    rationale: "Change history & audit trail — every change, tracked over time.",
  },
  {
    id: "wrench",
    name: "wrench-fill",
    Icon: WrenchIcon,
    rationale: "Maintenance & configuration — hands-on system changes.",
  },
  {
    id: "shapes",
    name: "shapes-fill",
    Icon: ShapesIcon,
    rationale: "Transformation — reshaping the environment in a controlled way.",
  },
  {
    id: "sprout",
    name: "sprout-fill",
    Icon: SproutIcon,
    rationale: "Controlled, low-risk evolution and growth.",
  },
  {
    id: "flag",
    name: "flag-fill",
    Icon: FlagIcon,
    rationale: "Change milestones & rollout gates.",
  },
];

/* --------------------------------------------------------------------------
 * Chrome nav rail replica (faithful to @zendesk-ui/navigation)
 * ------------------------------------------------------------------------ */

const Rail = styled.nav`
  width: 56px;
  flex-shrink: 0;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: ${({ theme }) => getColor({ theme, variable: "background.subtle" })};
`;

const NavItemWrap = styled.div`
  position: relative;
  width: 100%;

  &:hover [data-tip] {
    opacity: 1;
    visibility: visible;
  }
`;

const navContent = css`
  width: 32px;
  height: 32px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => getColor({ theme, variable: "foreground.subtle" })};
  transition:
    background-color 0.1s ease-in-out,
    color 0.1s ease-in-out;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const NavButton = styled.button<{ $current?: boolean }>`
  height: 48px;
  width: 100%;
  border: none;
  background: none;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  > span {
    ${navContent};
  }

  &:hover > span {
    background: ${({ theme }) =>
      getColor({
        theme,
        variable: "background.emphasis",
        transparency: theme.opacity[100],
      })};
  }

  ${({ $current, theme }) =>
    $current &&
    css`
      > span,
      &:hover > span {
        background: ${getColor({
          theme,
          variable: "background.emphasis",
          dark: { offset: -200 },
          light: { offset: 200 },
        })};
        color: ${getColor({ theme, variable: "foreground.onEmphasis" })};
      }
    `}
`;

// Tooltip to the right — the real rail labels items via a Garden Tooltip
// (placement "end").
const NavTip = styled.span`
  position: absolute;
  left: calc(100% + 8px);
  top: 50%;
  transform: translateY(-50%);
  background: ${PALETTE.grey[900]};
  color: ${PALETTE.white};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  padding: 6px 8px;
  border-radius: 4px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  z-index: 20;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
`;

const NavSeparator = styled.div`
  width: 24px;
  height: 1px;
  margin: 8px 0;
  background: ${({ theme }) => getColor({ theme, variable: "border.default" })};
`;

function RailItem({
  label,
  Icon,
  current,
}: {
  label: string;
  Icon: IconCmp;
  current?: boolean;
}) {
  return (
    <NavItemWrap>
      <NavButton type="button" $current={current} aria-current={current}>
        <span>
          <Icon />
        </span>
      </NavButton>
      <NavTip data-tip>{label}</NavTip>
    </NavItemWrap>
  );
}

const RAIL_TOP: { label: string; Icon: IconCmp }[] = [
  { label: "Home", Icon: HomeIcon },
  { label: "IT assets", Icon: BuildingIcon },
  { label: "People", Icon: PeopleIcon },
  { label: "Channels", Icon: PaperPlaneIcon },
  { label: "AI agents", Icon: SparkleIcon },
  { label: "Workspaces", Icon: MonitorIcon },
  { label: "Objects and rules", Icon: FlowIcon },
  { label: "Apps", Icon: SquareGridIcon },
  { label: "IT asset management", Icon: LaptopPhoneIcon },
  { label: "IT service management", Icon: CheckSquareIcon },
];

function ChromeRail({ changeIcon }: { changeIcon: IconCmp }) {
  return (
    <Rail>
      {RAIL_TOP.map((item) => (
        <RailItem key={item.label} label={item.label} Icon={item.Icon} />
      ))}
      <RailItem label="Change management" Icon={changeIcon} current />
      <NavSeparator />
      <RailItem label="APIs" Icon={RocketIcon} />
    </Rail>
  );
}

/* --------------------------------------------------------------------------
 * Page scaffold (mirrors the other lab pages)
 * ------------------------------------------------------------------------ */

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
  font-family: "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
`;

const Inner = styled.div`
  max-width: 960px;
  margin: 0 auto;
`;

const PageTitle = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin: 0 0 8px;
`;

const PageSub = styled.p`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[700]};
  margin: 0 0 24px;
  max-width: 680px;
`;

const Card = styled.section`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
`;

const CardTitle = styled.h2`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin: 0 0 2px;
`;

const CardDesc = styled.p`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin: 0 0 24px;
  max-width: 680px;
`;

// A framed "chrome" — the rail beside a light content stub so it reads as the
// Admin Center shell.
const ChromeFrame = styled.div`
  display: flex;
  height: 560px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  overflow: hidden;
`;

const MainStub = styled.div`
  flex: 1;
  background: ${PALETTE.white};
  border-left: 1px solid ${PALETTE.grey[200]};
  padding: 24px 28px;
`;

const MainHeading = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const MainCrumb = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  margin-bottom: 20px;
`;

const MainSkeleton = styled.div`
  height: 12px;
  border-radius: 6px;
  background: ${PALETTE.grey[200]};
  margin-bottom: 12px;

  &:nth-child(2) {
    width: 70%;
  }
  &:nth-child(3) {
    width: 85%;
  }
  &:nth-child(4) {
    width: 55%;
  }
`;

/* Icon options grid */

const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
`;

const OptionCard = styled.button<{ $active: boolean }>`
  text-align: left;
  cursor: pointer;
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 14px;
  border-radius: 10px;
  background: ${(p) => (p.$active ? PALETTE.blue[100] : PALETTE.white)};
  border: 1px solid
    ${(p) => (p.$active ? PALETTE.blue[400] : PALETTE.grey[300])};
  transition: all 0.12s ease;

  &:hover {
    border-color: ${PALETTE.blue[400]};
  }
`;

// A single dark "current"-state highlight preview for each candidate.
const Swatch = styled.span<{ $current?: boolean }>`
  flex-shrink: 0;
  ${navContent};
  ${({ theme }) => css`
    background: ${getColor({
      theme,
      variable: "background.emphasis",
      dark: { offset: -200 },
      light: { offset: 200 },
    })};
    color: ${getColor({ theme, variable: "foreground.onEmphasis" })};
  `}
`;

const OptionBody = styled.div`
  min-width: 0;
`;

const OptionName = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 2px;
`;

const OptionRationale = styled.div`
  font-size: 12px;
  line-height: 16px;
  color: ${PALETTE.grey[700]};
`;

const OptionCode = styled.code`
  display: inline-block;
  margin-top: 6px;
  font-size: 11px;
  color: ${PALETTE.grey[600]};
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 4px;
  padding: 1px 5px;
`;

export default function AdminIconLab() {
  const [selected, setSelected] = useState(CANDIDATES[0].id);
  const active = CANDIDATES.find((c) => c.id === selected) ?? CANDIDATES[0];

  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Change management — Admin Center nav icon</PageTitle>
          <PageSub>
            Exploring the icon for a top-level “Change management” item in the
            Admin Center left rail (the Flora chrome menu). The rail below is a
            faithful replica of the real{" "}
            <code>@zendesk-ui/navigation</code> nav; hover an item to see its
            label. Pick a candidate to preview it live in the rail. Icons are
            Flora only (<code>@zendesk-ui/assets</code>, 20px).
          </PageSub>

          <Card>
            <CardTitle>In context — the chrome menu</CardTitle>
            <CardDesc>
              The Change management item is shown selected (current state: dark
              pill, white icon). Currently previewing{" "}
              <strong>{active.name}</strong>.
            </CardDesc>
            <ChromeFrame>
              <ChromeRail changeIcon={active.Icon} />
              <MainStub>
                <MainHeading>Change management</MainHeading>
                <MainCrumb>
                  Admin Center · IT service management · Change management
                </MainCrumb>
                <MainSkeleton />
                <MainSkeleton />
                <MainSkeleton />
                <MainSkeleton />
              </MainStub>
            </ChromeFrame>
          </Card>

          <Card>
            <CardTitle>Icon options</CardTitle>
            <CardDesc>
              Six candidates that read as “change” without clashing with icons
              already in the rail (e.g. <code>flow-fill</code> is taken by
              “Objects and rules”). Click one to load it into the rail above.
            </CardDesc>
            <OptionGrid>
              {CANDIDATES.map((c) => (
                <OptionCard
                  key={c.id}
                  type="button"
                  $active={c.id === selected}
                  onClick={() => setSelected(c.id)}
                >
                  <Swatch $current>
                    <c.Icon />
                  </Swatch>
                  <OptionBody>
                    <OptionName>{c.name.replace("-fill", "")}</OptionName>
                    <OptionRationale>{c.rationale}</OptionRationale>
                    <OptionCode>{c.name}</OptionCode>
                  </OptionBody>
                </OptionCard>
              ))}
            </OptionGrid>
          </Card>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
