import { useState } from "react";
import styled from "styled-components";
import {
  MD,
  PALETTE,
  Progress,
  SM,
  Stepper,
  Tag,
  Timeline,
} from "@zendesk-ui/react-components";
import CheckIcon from "@zendeskgarden/svg-icons/src/16/check-lg-stroke.svg?react";
import { getStageTagColors } from "../components/stageColors";

// Exploration page — 3 polished treatments of the change status progression,
// all driven by the shared status color palette (getStageTagColors). This page
// is intentionally standalone (route: /lab/status-stepper) and is NOT wired into
// the prototype, so nothing here affects the live flows.

const STATUSES = [
  "Draft",
  "Pending approval",
  "Scheduled",
  "Implemented",
  "Closed",
];

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
  font-family:
    "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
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
  max-width: 640px;
`;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 32px;
`;

const ControlLabel = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${PALETTE.grey[700]};
  margin-right: 4px;
`;

const StatusButton = styled.button<{ $active: boolean; $tint: string; $fg: string }>`
  border: 1px solid ${(p) => (p.$active ? p.$fg : PALETTE.grey[300])};
  background: ${(p) => (p.$active ? p.$tint : PALETTE.white)};
  color: ${(p) => (p.$active ? p.$fg : PALETTE.grey[700])};
  font-weight: ${(p) => (p.$active ? 600 : 400)};
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: ${(p) => p.$fg};
  }
`;

const SectionHeading = styled.h2`
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: ${PALETTE.grey[600]};
  margin: 40px 0 4px;
`;

const SectionNote = styled.p`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin: 0 0 20px;
  max-width: 640px;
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
  margin: 0 0 28px;
`;

/* --------------------------------------------------------------------------
 * Variation 1 — Connected nodes with a colored progress track
 * ------------------------------------------------------------------------ */

const NodesRow = styled.div`
  display: flex;
  align-items: flex-start;
`;

const NodeCol = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`;

const Connector = styled.div<{ $done: boolean; $color: string }>`
  position: absolute;
  top: 15px;
  left: -50%;
  width: 100%;
  height: 3px;
  border-radius: 2px;
  background: ${(p) => (p.$done ? p.$color : PALETTE.grey[300])};
`;

const Node = styled.div<{
  $state: "done" | "current" | "todo";
  $color: string;
  $tint: string;
}>`
  position: relative;
  z-index: 1;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;

  ${(p) =>
    p.$state === "done"
      ? `background: ${p.$color}; color: ${PALETTE.white};`
      : p.$state === "current"
        ? `background: ${PALETTE.white}; color: ${p.$color}; border: 2px solid ${p.$color}; box-shadow: 0 0 0 4px ${p.$tint};`
        : `background: ${PALETTE.white}; color: ${PALETTE.grey[600]}; border: 2px solid ${PALETTE.grey[300]};`}

  svg {
    width: 16px;
    height: 16px;
  }
`;

const NodeLabel = styled.div<{ $state: "done" | "current" | "todo"; $color: string }>`
  margin-top: 12px;
  font-size: 12px;
  text-align: center;
  line-height: 16px;
  color: ${(p) =>
    p.$state === "current"
      ? p.$color
      : p.$state === "done"
        ? PALETTE.grey[800]
        : PALETTE.grey[600]};
  font-weight: ${(p) => (p.$state === "current" ? 600 : 400)};
`;

function VariationNodes({ current }: { current: number }) {
  return (
    <NodesRow>
      {STATUSES.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        const { color, background } = getStageTagColors(
          STATUSES[Math.min(current, STATUSES.length - 1)],
        );
        const stepColors = getStageTagColors(label);
        const connectorColor = getStageTagColors(STATUSES[current]).color;
        return (
          <NodeCol key={label}>
            {i > 0 && <Connector $done={i <= current} $color={connectorColor} />}
            <Node
              $state={state}
              $color={state === "done" ? stepColors.color : color}
              $tint={background}
            >
              {state === "done" ? <CheckIcon /> : i + 1}
            </Node>
            <NodeLabel $state={state} $color={color}>
              {label}
            </NodeLabel>
          </NodeCol>
        );
      })}
    </NodesRow>
  );
}

/* --------------------------------------------------------------------------
 * Variation 2 — Chevron ribbon (process flow)
 * ------------------------------------------------------------------------ */

const Ribbon = styled.div`
  display: flex;
  gap: 3px;
`;

const Chevron = styled.div<{
  $state: "done" | "current" | "todo";
  $color: string;
  $tint: string;
  $first: boolean;
  $last: boolean;
}>`
  flex: 1;
  min-width: 0;
  padding: 12px 8px 12px ${(p) => (p.$first ? "16px" : "24px")};
  font-size: 12px;
  font-weight: ${(p) => (p.$state === "todo" ? 400 : 600)};
  line-height: 16px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${(p) =>
    p.$state === "current"
      ? `background: ${p.$color}; color: ${PALETTE.white};`
      : p.$state === "done"
        ? `background: ${p.$tint}; color: ${p.$color};`
        : `background: ${PALETTE.grey[100]}; color: ${PALETTE.grey[600]};`}

  clip-path: ${(p) =>
    p.$first
      ? "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%)"
      : p.$last
        ? "polygon(0 0, 100% 0, 100% 100%, 0 100%, 14px 50%)"
        : "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%, 14px 50%)"};
`;

function VariationChevron({ current }: { current: number }) {
  return (
    <Ribbon>
      {STATUSES.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        const { color, background } = getStageTagColors(label);
        return (
          <Chevron
            key={label}
            $state={state}
            $color={color}
            $tint={background}
            $first={i === 0}
            $last={i === STATUSES.length - 1}
          >
            {label}
          </Chevron>
        );
      })}
    </Ribbon>
  );
}

/* --------------------------------------------------------------------------
 * Variation 3 — Status hero + segmented bar
 * ------------------------------------------------------------------------ */

const HeroRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
`;

const HeroPill = styled.div<{ $color: string; $tint: string }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  background: ${(p) => p.$tint};
  color: ${(p) => p.$color};
  font-size: 16px;
  font-weight: 600;

  &::before {
    content: "";
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${(p) => p.$color};
  }
`;

const StepCount = styled.span`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
`;

const SegBar = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
`;

const Segment = styled.div<{ $state: "done" | "current" | "todo"; $color: string }>`
  flex: 1;
  height: 8px;
  border-radius: 4px;
  background: ${(p) =>
    p.$state === "todo" ? PALETTE.grey[200] : p.$color};
  opacity: ${(p) => (p.$state === "done" ? 0.55 : 1)};
`;

const NextHint = styled.div<{ $color: string }>`
  font-size: 13px;
  color: ${PALETTE.grey[700]};
  display: flex;
  align-items: center;
  gap: 6px;

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${(p) => p.$color};
  }
`;

function VariationHero({ current }: { current: number }) {
  const currentLabel = STATUSES[current];
  const { color, background } = getStageTagColors(currentLabel);
  const next = STATUSES[current + 1];
  return (
    <>
      <HeroRow>
        <HeroPill $color={color} $tint={background}>
          {currentLabel}
        </HeroPill>
        <StepCount>
          Step {current + 1} of {STATUSES.length}
        </StepCount>
      </HeroRow>
      <SegBar>
        {STATUSES.map((label, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <Segment
              key={label}
              $state={state}
              $color={getStageTagColors(label).color}
            />
          );
        })}
      </SegBar>
      {next ? (
        <NextHint $color={getStageTagColors(next).color}>
          Next: {next}
        </NextHint>
      ) : (
        <NextHint $color={color}>Final status reached</NextHint>
      )}
    </>
  );
}

/* --------------------------------------------------------------------------
 * Variation 4 — Native Flora Stepper with a status accent
 * ------------------------------------------------------------------------ */

const StepLabelText = styled.span<{ $state: "done" | "current" | "todo"; $color: string }>`
  color: ${(p) =>
    p.$state === "current"
      ? p.$color
      : p.$state === "done"
        ? PALETTE.grey[800]
        : PALETTE.grey[600]};
  font-weight: ${(p) => (p.$state === "current" ? 600 : 400)};
`;

function VariationStepper({ current }: { current: number }) {
  return (
    <Stepper isHorizontal activeIndex={current}>
      {STATUSES.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        const { color } = getStageTagColors(label);
        return (
          <Stepper.Step key={label}>
            <Stepper.Label>
              {state === "current" ? (
                <Tag hue={undefined} size="small" style={getStageTagColors(label)}>
                  <span>{label}</span>
                </Tag>
              ) : (
                <StepLabelText $state={state} $color={color}>
                  {label}
                </StepLabelText>
              )}
            </Stepper.Label>
          </Stepper.Step>
        );
      })}
    </Stepper>
  );
}

/* --------------------------------------------------------------------------
 * Variation 5 — Flora Tag + Progress
 * ------------------------------------------------------------------------ */

const ProgressHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const TagWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

function VariationTagProgress({ current }: { current: number }) {
  const percent = Math.round((current / (STATUSES.length - 1)) * 100);
  const currentLabel = STATUSES[current];
  return (
    <>
      <ProgressHeader>
        <Tag size="large" style={getStageTagColors(currentLabel)}>
          <span>{currentLabel}</span>
        </Tag>
        <div style={{ flex: 1 }}>
          <Progress
            value={percent}
            size="medium"
            aria-label={`Status ${current + 1} of ${STATUSES.length}`}
          />
        </div>
        <SM style={{ color: PALETTE.grey[700], margin: 0, whiteSpace: "nowrap" }}>
          {current + 1} of {STATUSES.length}
        </SM>
      </ProgressHeader>
      <TagWrap>
        {STATUSES.map((label, i) => {
          const isReached = i <= current;
          return (
            <Tag
              key={label}
              size="small"
              style={
                isReached
                  ? getStageTagColors(label)
                  : { background: PALETTE.grey[100], color: PALETTE.grey[600] }
              }
            >
              <span>{label}</span>
            </Tag>
          );
        })}
      </TagWrap>
    </>
  );
}

/* --------------------------------------------------------------------------
 * Variation 6 — Flora Timeline (vertical)
 * ------------------------------------------------------------------------ */

const TimelineDot = styled.span<{ $state: "done" | "current" | "todo"; $color: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;

  ${(p) =>
    p.$state === "done"
      ? `background: ${p.$color}; color: ${PALETTE.white};`
      : p.$state === "current"
        ? `background: ${PALETTE.white}; border: 2px solid ${p.$color}; color: ${p.$color};`
        : `background: ${PALETTE.white}; border: 2px solid ${PALETTE.grey[300]};`}

  svg {
    width: 12px;
    height: 12px;
  }

  &::after {
    content: "";
    ${(p) =>
      p.$state === "current"
        ? `width: 8px; height: 8px; border-radius: 50%; background: ${p.$color};`
        : ""}
  }
`;

function VariationTimeline({ current }: { current: number }) {
  return (
    <Timeline>
      {STATUSES.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        const { color } = getStageTagColors(label);
        return (
          <Timeline.Item
            key={label}
            icon={
              <TimelineDot $state={state} $color={color}>
                {state === "done" ? <CheckIcon /> : null}
              </TimelineDot>
            }
          >
            <Timeline.Content>
              <MD
                style={{
                  margin: 0,
                  fontWeight: state === "current" ? 600 : 400,
                  color: state === "current" ? color : PALETTE.grey[800],
                }}
              >
                {label}
              </MD>
              <SM style={{ margin: 0, color: PALETTE.grey[600] }}>
                {state === "done"
                  ? "Completed"
                  : state === "current"
                    ? "In progress"
                    : "Upcoming"}
              </SM>
            </Timeline.Content>
          </Timeline.Item>
        );
      })}
    </Timeline>
  );
}

export default function StatusStepperLab() {
  const [current, setCurrent] = useState(2);

  return (
    <Page>
      <Inner>
        <PageTitle>Status progression — design exploration</PageTitle>
        <PageSub>
          Three higher-fidelity treatments for the change status stepper, all
          driven by the shared status color palette. Use the controls to preview
          how each reflects the current status. This is a standalone lab page —
          the prototype is unchanged.
        </PageSub>

        <Controls>
          <ControlLabel>Current status</ControlLabel>
          {STATUSES.map((label, i) => {
            const { color, background } = getStageTagColors(label);
            return (
              <StatusButton
                key={label}
                $active={i === current}
                $tint={background}
                $fg={color}
                onClick={() => setCurrent(i)}
              >
                {label}
              </StatusButton>
            );
          })}
        </Controls>

        <Card>
          <CardTitle>1 — Connected nodes with a colored progress track</CardTitle>
          <CardDesc>
            Numbered circles connected by a track. Completed statuses fill with
            their color and a check, the current status gets a colored ring and
            soft halo, upcoming stay neutral.
          </CardDesc>
          <VariationNodes current={current} />
        </Card>

        <Card>
          <CardTitle>2 — Chevron ribbon</CardTitle>
          <CardDesc>
            A process ribbon where each status is a chevron. Completed statuses
            use their light tint, the current status is a solid color block, and
            upcoming statuses stay muted grey.
          </CardDesc>
          <VariationChevron current={current} />
        </Card>

        <Card>
          <CardTitle>3 — Status hero with a segmented bar</CardTitle>
          <CardDesc>
            Leads with a prominent current-status pill and a step counter, backed
            by a segmented progress bar and a hint for the next status. Best when
            the current status matters most.
          </CardDesc>
          <VariationHero current={current} />
        </Card>

        <SectionHeading>Flora / Garden native components</SectionHeading>
        <SectionNote>
          These use real Flora components (Stepper, Progress, Tag, Timeline)
          rather than custom-styled elements, with the status palette applied as
          an accent.
        </SectionNote>

        <Card>
          <CardTitle>4 — Native Flora Stepper with a status accent</CardTitle>
          <CardDesc>
            The standard Flora horizontal Stepper. The current status is rendered
            as a colored Tag inside its label; completed and upcoming steps use
            the Stepper's built-in states.
          </CardDesc>
          <VariationStepper current={current} />
        </Card>

        <Card>
          <CardTitle>5 — Flora Tag and Progress</CardTitle>
          <CardDesc>
            A large current-status Tag paired with a Flora Progress bar and a
            step counter, plus a row of per-status Tags — reached statuses colored,
            upcoming ones neutral.
          </CardDesc>
          <VariationTagProgress current={current} />
        </Card>

        <Card>
          <CardTitle>6 — Flora Timeline</CardTitle>
          <CardDesc>
            The Flora Timeline component with a colored status marker per item:
            a check for completed statuses, a ring for the current one, and a
            neutral outline for upcoming statuses.
          </CardDesc>
          <VariationTimeline current={current} />
        </Card>
      </Inner>
    </Page>
  );
}
