import type { ComponentType, SVGProps } from "react";
import styled from "styled-components";
import {
  DEFAULT_THEME,
  MD,
  PALETTE,
  SM,
  ThemeProvider,
  Well,
} from "@zendesk-ui/react-components";
import ArrowsRepeatIcon from "../icons/central-icon-system/arrows-repeat-fill.svg?react";
import ArrowsRepeatRightLeftIcon from "../icons/central-icon-system/arrows-repeat-right-left-fill.svg?react";
import ArrowsRepeatLeftRightIcon from "../icons/central-icon-system/arrows-repeat-left-right-fill.svg?react";
import ArrowsRepeatCircleIcon from "../icons/central-icon-system/arrows-repeat-circle-fill.svg?react";
import ArrowRotateLeftRightIcon from "../icons/central-icon-system/arrow-rotate-left-right-fill.svg?react";
import ArrowRotateRightLeftIcon from "../icons/central-icon-system/arrow-rotate-right-left-fill.svg?react";
import ArrowRotateClockwiseIcon from "../icons/central-icon-system/arrow-rotate-clockwise-fill.svg?react";
import ArrowRotateCounterClockwiseIcon from "../icons/central-icon-system/arrow-rotate-counter-clockwise-fill.svg?react";
import ArrowRefreshIcon from "../icons/central-icon-system/arrow-refresh-fill.svg?react";
import SwitchArrowsIcon from "../icons/central-icon-system/arrow-right-left-fill.svg?react";
import GitPullRequestIcon from "../icons/central-icon-system/git-pull-request-fill.svg?react";
import GitBranchesIcon from "../icons/central-icon-system/git-branches-fill.svg?react";
import RewriteIcon from "../icons/central-icon-system/rewrite-2-fill.svg?react";
import ReorderIcon from "../icons/central-icon-system/reorder-fill.svg?react";
import TacticsOneIcon from "../icons/central-icon-system/tactics-1-fill.svg?react";
import TacticsTwoIcon from "../icons/change-management-game-plan-fill.svg?react";

// Change management nav icon — Central Icon System candidates only.
//
// Every glyph on this page is a real, exported icon from the Central Icon
// System v1.24 library (node 7-118), filled style. Nothing is hand-drawn.
// These are the change-relevant options from that library — the swap / repeat
// / rotate / refresh family — shown in a dark navigation context and as size
// comparisons so we can pick one. Standalone lab; the live prototype is
// untouched. Route: /lab/change-icon-v2.

type CentralIconCandidate = {
  id: string;
  name: string;
  figmaName: string;
  nodeId: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const CENTRAL_ICON_CANDIDATES: CentralIconCandidate[] = [
  {
    id: "repeat",
    name: "Repeat loop",
    figmaName: "arrows-repeat",
    nodeId: "9842:24951",
    Icon: ArrowsRepeatIcon,
  },
  {
    id: "right-left",
    name: "Repeat right–left",
    figmaName: "arrows-repeat-right-left",
    nodeId: "5579:2715",
    Icon: ArrowsRepeatRightLeftIcon,
  },
  {
    id: "left-right",
    name: "Repeat left–right",
    figmaName: "arrows-repeat-left-right",
    nodeId: "5579:3239",
    Icon: ArrowsRepeatLeftRightIcon,
  },
  {
    id: "circle",
    name: "Repeat circle",
    figmaName: "arrows-repeat-circle",
    nodeId: "8231:24833",
    Icon: ArrowsRepeatCircleIcon,
  },
  {
    id: "rotate-left-right",
    name: "Rotate left–right",
    figmaName: "arrow-rotate-left-right",
    nodeId: "5579:4267",
    Icon: ArrowRotateLeftRightIcon,
  },
  {
    id: "rotate-right-left",
    name: "Rotate right–left",
    figmaName: "arrow-rotate-right-left",
    nodeId: "5580:4746",
    Icon: ArrowRotateRightLeftIcon,
  },
  {
    id: "rotate-clockwise",
    name: "Rotate clockwise",
    figmaName: "arrow-rotate-clockwise",
    nodeId: "5579:3314",
    Icon: ArrowRotateClockwiseIcon,
  },
  {
    id: "rotate-counter-clockwise",
    name: "Rotate counter-clockwise",
    figmaName: "arrow-rotate-counter-clockwise",
    nodeId: "9875:24824",
    Icon: ArrowRotateCounterClockwiseIcon,
  },
  {
    id: "refresh",
    name: "Refresh / renew",
    figmaName: "arrow, refresh, renew",
    nodeId: "7516:65592",
    Icon: ArrowRefreshIcon,
  },
];

const ADDITIONAL_ICON_CANDIDATES: CentralIconCandidate[] = [
  {
    id: "switch-arrows",
    name: "Switch arrows",
    figmaName: "arrow-right-left, sort 1, switch horizontal",
    nodeId: "5579:1913",
    Icon: SwitchArrowsIcon,
  },
  {
    id: "pull-request",
    name: "Pull request",
    figmaName: "git-pull-request",
    nodeId: "5723:59718",
    Icon: GitPullRequestIcon,
  },
  {
    id: "branches",
    name: "Branches",
    figmaName: "git-branches",
    nodeId: "5723:60076",
    Icon: GitBranchesIcon,
  },
  {
    id: "rewrite",
    name: "Rewrite",
    figmaName: "rewrite-2, write-again, text-edit",
    nodeId: "11322:25732",
    Icon: RewriteIcon,
  },
  {
    id: "reorder",
    name: "Reorder",
    figmaName: "reorder",
    nodeId: "9171:34267",
    Icon: ReorderIcon,
  },
  {
    id: "tactics-one",
    name: "Tactics 1",
    figmaName: "tactics-1, game-plan, prototype, play",
    nodeId: "9091:25635",
    Icon: TacticsOneIcon,
  },
  {
    id: "tactics-two",
    name: "Tactics 2",
    figmaName: "tactics-2, game-plan, prototype, play",
    nodeId: "75:93 · 11027:26792",
    Icon: TacticsTwoIcon,
  },
];

/* ── Styles ───────────────────────────────────────────────────────────── */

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
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px;
`;

const PageSub = styled.p`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[700]};
  margin: 0 0 ${DEFAULT_THEME.space.lg};
  max-width: 760px;
`;

const SectionLabel = styled.h2`
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${PALETTE.grey[600]};
  margin: 0 0 ${DEFAULT_THEME.space.md};
`;

const CandidateGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${DEFAULT_THEME.space.md};

  @media (max-width: 720px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 480px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const AdditionalSection = styled.section`
  margin-top: ${DEFAULT_THEME.space.xl};
`;

const CandidateCard = styled(Well)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: ${DEFAULT_THEME.space.md};
`;

const CandidateName = styled(MD).attrs({ tag: "h3" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const CandidateMeta = styled(SM).attrs({ tag: "p" })`
  min-height: ${DEFAULT_THEME.space.xl};
  margin: ${DEFAULT_THEME.space.xxs} 0 ${DEFAULT_THEME.space.md};
  color: ${PALETTE.grey[600]};
  line-height: 16px;
`;

const NavSample = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72px;
  border-radius: ${DEFAULT_THEME.borderRadii.lg};
  background: ${PALETTE.grey[900]};
  color: ${PALETTE.white};
`;

const NavButton = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${DEFAULT_THEME.space.xl};
  height: ${DEFAULT_THEME.space.xl};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
  background: ${PALETTE.grey[700]};
`;

const SizeRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${DEFAULT_THEME.space.md};
  min-height: ${DEFAULT_THEME.space.xxl};
  margin-top: ${DEFAULT_THEME.space.md};
  color: ${PALETTE.grey[900]};
`;

const IconBox = styled.span<{ $size: number }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${(p) => p.$size}px;
  height: ${(p) => p.$size}px;
  flex-shrink: 0;

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  svg [fill]:not([fill="none"]),
  svg path {
    fill: currentColor;
  }
`;

function CentralIcon({
  Icon,
  size,
}: {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  size: number;
}) {
  return (
    <IconBox $size={size} aria-hidden="true">
      <Icon preserveAspectRatio="xMidYMid meet" />
    </IconBox>
  );
}

export default function ChangeIconLabV2() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Change management icon — library candidates</PageTitle>
          <PageSub>
            Every icon below is a real, exported glyph from the{" "}
            <strong>Central Icon System v1.24</strong> library (node 7-118),
            filled style — nothing is hand-drawn. The first set covers swap,
            repeat, rotate, and refresh. The second set contains the additional
            workflow alternatives selected from Figma. Each is shown in a dark
            navigation context at 20px and as 32px / 20px size comparisons.
          </PageSub>

          <SectionLabel>
            Arrow and cycle options — {CENTRAL_ICON_CANDIDATES.length} candidates
          </SectionLabel>
          <CandidateGrid aria-label="Arrow and cycle icon candidates">
            {CENTRAL_ICON_CANDIDATES.map(({ id, name, figmaName, nodeId, Icon }) => (
              <CandidateCard key={id}>
                <CandidateName>{name}</CandidateName>
                <CandidateMeta>
                  {figmaName}
                  <br />
                  Node {nodeId}
                </CandidateMeta>
                <NavSample aria-hidden="true">
                  <NavButton>
                    <CentralIcon Icon={Icon} size={20} />
                  </NavButton>
                </NavSample>
                <SizeRow aria-hidden="true">
                  <CentralIcon Icon={Icon} size={32} />
                  <CentralIcon Icon={Icon} size={20} />
                </SizeRow>
              </CandidateCard>
            ))}
          </CandidateGrid>

          <AdditionalSection>
            <SectionLabel>
              Additional workflow alternatives — {ADDITIONAL_ICON_CANDIDATES.length}{" "}
              candidates
            </SectionLabel>
            <CandidateGrid aria-label="Additional workflow icon candidates">
              {ADDITIONAL_ICON_CANDIDATES.map(
                ({ id, name, figmaName, nodeId, Icon }) => (
                  <CandidateCard key={id}>
                    <CandidateName>{name}</CandidateName>
                    <CandidateMeta>
                      {figmaName}
                      <br />
                      Node {nodeId}
                    </CandidateMeta>
                    <NavSample aria-hidden="true">
                      <NavButton>
                        <CentralIcon Icon={Icon} size={20} />
                      </NavButton>
                    </NavSample>
                    <SizeRow aria-hidden="true">
                      <CentralIcon Icon={Icon} size={32} />
                      <CentralIcon Icon={Icon} size={20} />
                    </SizeRow>
                  </CandidateCard>
                ),
              )}
            </CandidateGrid>
          </AdditionalSection>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
