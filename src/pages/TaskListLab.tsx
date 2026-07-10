import styled from "styled-components";
import { PALETTE, ThemeProvider, Well } from "@zendesk-ui/react-components";
import CheckCircleIcon from "@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react";
import { getStageTagColors } from "../components/stageColors";

// Exploration page — static, read-only task list shown in the Draft stage, so
// the requester can see up front what's planned and implemented across the
// change's phases. Three layout variations.

interface Task {
  title: string;
  description: string;
}

interface Phase {
  label: string;
  // Maps to the shared stage-color palette.
  colorKey: string;
  tasks: Task[];
}

// Tasks are planned for the phases where work actually happens — Implementation,
// Review, and Rollback. Phase labels use the prototype's real stage tags
// (see getStageTagColors).
const PHASES: Phase[] = [
  {
    label: "Implementation",
    colorKey: "Implementation",
    tasks: [
      {
        title: "Complete pre-deployment testing",
        description:
          "Verify all test cases pass in staging — unit, integration, and end-to-end flows.",
      },
      {
        title: "Deploy API changes to staging",
        description:
          "Deploy the updated authentication endpoints to staging for final validation.",
      },
      {
        title: "Deploy to production",
        description: "Execute the deployment runbook and monitor for errors.",
      },
    ],
  },
  {
    label: "Review",
    colorKey: "Review",
    tasks: [
      {
        title: "Update runbook documentation",
        description:
          "Document changes to authentication endpoints and token formats for downstream consumers.",
      },
      {
        title: "Notify stakeholders",
        description: "Send a deployment notification to all affected teams.",
      },
    ],
  },
  {
    // Contingency tasks derived from the change's backout plan.
    label: "Rolled back",
    colorKey: "Rolled back",
    tasks: [
      {
        title: "Disable OAuth 2.0 feature flag",
        description:
          "Flip auth.oauth2.enabled to false in LaunchDarkly to revert to OAuth 1.0.",
      },
      {
        title: "Run database rollback scripts",
        description:
          "Execute db/rollback/oauth_v1_revert.sql to restore the previous auth schema.",
      },
      {
        title: "Verify authentication restored",
        description:
          "Confirm login, token refresh, and logout work on OAuth 1.0 after rollback.",
      },
    ],
  },
];

const TASK_TOTAL = PHASES.reduce((n, p) => n + p.tasks.length, 0);

/* --------------------------------------------------------------------------
 * Page scaffold
 * ------------------------------------------------------------------------ */

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
  font-family: "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
`;

const Inner = styled.div`
  max-width: 760px;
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
  margin: 0 0 32px;
  max-width: 620px;
`;

// Each variation is a lab annotation (title + description) above the widget it
// documents.
const VariationSection = styled.section`
  margin-bottom: 40px;
`;

const CardTitle = styled.h2`
  font-size: 15px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px;
`;

const CardDesc = styled.p`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin: 0 0 16px;
`;

// The task list rendered as a widget — a Garden Well, matching the ticket's
// Tasks card so it drops onto the page the same way.
const Widget = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
  box-shadow:
    0 1px 3px rgba(47, 57, 65, 0.08),
    0 4px 12px rgba(47, 57, 65, 0.06);
`;

// Header shared across variations: "Tasks" + total count.
const ListHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 16px;
`;

const ListTitle = styled.span`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
`;

const ListCount = styled.span`
  font-size: 13px;
  color: ${PALETTE.grey[600]};
`;

// Phase status tag using the shared stage palette.
const PhaseTag = styled.span<{ $key: string }>`
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
  background: ${(p) => getStageTagColors(p.$key).background};
  color: ${(p) => getStageTagColors(p.$key).color};
`;

/* --------------------------------------------------------------------------
 * Variation 1 — Numbered steps grouped by phase
 * ------------------------------------------------------------------------ */

const PhaseBlock = styled.div`
  & + & {
    margin-top: 24px;
  }
`;

const PhaseHead = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
`;

const StepRow = styled.div`
  display: flex;
  gap: 12px;
  padding: 10px 0;

  & + & {
    border-top: 1px solid ${PALETTE.grey[200]};
  }
`;

const StepNum = styled.span`
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[300]};
  color: ${PALETTE.grey[700]};
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StepBody = styled.div`
  min-width: 0;
`;

const StepTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const StepDesc = styled.div`
  font-size: 13px;
  line-height: 18px;
  color: ${PALETTE.grey[600]};
  margin-top: 2px;
`;

function VariationNumbered() {
  return (
    <VariationSection>
      <CardTitle>1 — Numbered steps grouped by phase</CardTitle>
      <CardDesc>
        Each phase is a heading with a stage tag; its tasks are numbered like a
        procedure. Mirrors the playbook's "Implementation steps" treatment.
      </CardDesc>
      <Widget>
        <ListHeader>
          <ListTitle>Tasks</ListTitle>
          <ListCount>{TASK_TOTAL} planned</ListCount>
        </ListHeader>
        {PHASES.map((phase) => (
        <PhaseBlock key={phase.label}>
          <PhaseHead>
            <PhaseTag $key={phase.colorKey}>{phase.label}</PhaseTag>
          </PhaseHead>
          {phase.tasks.map((task, i) => (
            <StepRow key={task.title}>
              <StepNum>{i + 1}</StepNum>
              <StepBody>
                <StepTitle>{task.title}</StepTitle>
                <StepDesc>{task.description}</StepDesc>
              </StepBody>
            </StepRow>
          ))}
        </PhaseBlock>
        ))}
      </Widget>
    </VariationSection>
  );
}

/* --------------------------------------------------------------------------
 * Variation 2 — Vertical timeline of phases
 * ------------------------------------------------------------------------ */

const Timeline = styled.div`
  position: relative;
`;

const TimelineRow = styled.div`
  position: relative;
  padding: 0 0 24px 28px;

  /* Connector line down the left rail. */
  &::before {
    content: "";
    position: absolute;
    left: 7px;
    top: 4px;
    bottom: 0;
    width: 2px;
    background: ${PALETTE.grey[200]};
  }

  &:last-child::before {
    display: none;
  }
`;

const TimelineDot = styled.span<{ $key: string }>`
  position: absolute;
  left: 0;
  top: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: ${(p) => getStageTagColors(p.$key).background};
  border: 2px solid ${(p) => getStageTagColors(p.$key).color};
`;

const TimelinePhaseLabel = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 10px;
`;

const TimelineTask = styled.div`
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 6px 0;

  svg {
    width: 15px;
    height: 15px;
    color: ${PALETTE.grey[500]};
    flex-shrink: 0;
    margin-top: 1px;
  }
`;

const TimelineTaskTitle = styled.span`
  font-size: 14px;
  color: ${PALETTE.grey[900]};
`;

function VariationTimeline() {
  return (
    <VariationSection>
      <CardTitle>2 — Phase timeline</CardTitle>
      <CardDesc>
        A vertical timeline of phases with their tasks nested under each
        milestone, so the order of work across phases reads top to bottom.
      </CardDesc>
      <Widget>
        <ListHeader>
          <ListTitle>Tasks</ListTitle>
          <ListCount>{TASK_TOTAL} planned</ListCount>
        </ListHeader>
        <Timeline>
        {PHASES.map((phase) => (
          <TimelineRow key={phase.label}>
            <TimelineDot $key={phase.colorKey} />
            <TimelinePhaseLabel>{phase.label}</TimelinePhaseLabel>
            {phase.tasks.map((task) => (
              <TimelineTask key={task.title}>
                <CheckCircleIcon />
                <TimelineTaskTitle>{task.title}</TimelineTaskTitle>
              </TimelineTask>
            ))}
          </TimelineRow>
        ))}
        </Timeline>
      </Widget>
    </VariationSection>
  );
}

/* --------------------------------------------------------------------------
 * Variation 3 — Phase board (one column per phase)
 * ------------------------------------------------------------------------ */

const Board = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  align-items: start;
`;

const BoardCol = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const BoardColHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
`;

const BoardColCount = styled.span`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
`;

function VariationColumns() {
  return (
    <VariationSection>
      <CardTitle>3 — Phase board</CardTitle>
      <CardDesc>
        One column per phase — Implementation, Review, and rollback — with each
        phase's tasks stacked beneath its tag, so the plan reads across the
        phases that have work.
      </CardDesc>
      <Widget>
        <ListHeader>
          <ListTitle>Tasks</ListTitle>
          <ListCount>{TASK_TOTAL} planned</ListCount>
        </ListHeader>
        <Board>
          {PHASES.map((phase) => (
            <BoardCol key={phase.label}>
              <BoardColHead>
                <PhaseTag $key={phase.colorKey}>{phase.label}</PhaseTag>
                <BoardColCount>{phase.tasks.length}</BoardColCount>
              </BoardColHead>
              {phase.tasks.map((task, i) => (
                <StepRow key={task.title}>
                  <StepNum>{i + 1}</StepNum>
                  <StepBody>
                    <StepTitle>{task.title}</StepTitle>
                    <StepDesc>{task.description}</StepDesc>
                  </StepBody>
                </StepRow>
              ))}
            </BoardCol>
          ))}
        </Board>
      </Widget>
    </VariationSection>
  );
}

export default function TaskListLab() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Task list — read-only exploration</PageTitle>
          <PageSub>
            A static, read-only view of every task grouped by phase, shown in the
            Draft stage so the requester sees what's planned and implemented for
            each phase before submitting. Three layout variations. Standalone lab
            page — the prototype is unchanged.
          </PageSub>
          <VariationNumbered />
          <VariationTimeline />
          <VariationColumns />
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
