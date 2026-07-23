import { useState } from "react";
import styled from "styled-components";
import {
  Button,
  LG,
  MD,
  PALETTE,
  SM,
  Tag,
  Well,
} from "@zendesk-ui/react-components";

import { getStageTagColors } from "../stageColors";
import { DRAFT_TASK_PHASES, DRAFT_PREVIEW_PHASES } from "./draftTaskPhases";

// The Draft-stage plan derives from the same phase data as the Tasks side panel,
// so task details and counts stay in sync.
export interface PlannedPhase {
  phase: string;
  count: number;
}

export function getDraftPlannedPhases(): PlannedPhase[] {
  return DRAFT_PREVIEW_PHASES.filter((phase) => phase !== "Draft")
    .map((phase) => ({ phase, count: DRAFT_TASK_PHASES[phase]?.length ?? 0 }))
    .filter((entry) => entry.count > 0);
}

const Widget = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const HeaderBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const HorizontalTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

const Subtitle = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const ShowAllToggle = styled(Button)`
  flex-shrink: 0;
`;

const CollapsedGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;

  @media (max-width: 800px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 520px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const CollapsedTile = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  width: 100%;
  padding: 16px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  background: ${PALETTE.white};
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.1s ease-in-out,
    background-color 0.1s ease-in-out;

  &:hover {
    border-color: ${PALETTE.grey[400]};
    background: ${PALETTE.grey[100]};
  }

  &:focus-visible {
    outline: none;
    border-color: ${PALETTE.blue[600]};
    box-shadow: 0 0 0 3px ${PALETTE.blue[200]};
  }
`;

const PhaseGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 20px;

  @media (max-width: 800px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const PhaseCard = styled.div`
  min-width: 0;
  padding: 20px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  background: ${PALETTE.white};
`;

const PhaseHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

const PhaseCount = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const TaskItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const TaskNumber = styled.span`
  display: inline-flex;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[900]};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
`;

const TaskBody = styled.div`
  min-width: 0;
`;

const TaskTitle = styled(MD).attrs({ tag: "p" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
`;

const TaskDescription = styled(SM).attrs({ tag: "p" })`
  margin: 4px 0 0;
  color: ${PALETTE.grey[700]};
  line-height: 18px;
`;

export function DraftTaskPlanWidget({
  plannedPhases,
}: {
  plannedPhases?: PlannedPhase[];
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const phases = plannedPhases ?? getDraftPlannedPhases();
  const phasePlans = phases.map((entry) => ({
    ...entry,
    tasks: DRAFT_TASK_PHASES[entry.phase] ?? [],
  }));
  const totalTasks = phasePlans.reduce(
    (sum, entry) => sum + entry.tasks.length,
    0,
  );

  return (
    <Widget>
      <HeaderBar>
        <HorizontalTitleGroup>
          <LG style={{ margin: 0 }}>Planned tasks</LG>
          <Subtitle>
            {totalTasks} {totalTasks === 1 ? "task" : "tasks"} · {phases.length}{" "}
            {phases.length === 1 ? "step" : "steps"}
          </Subtitle>
        </HorizontalTitleGroup>
        <ShowAllToggle
          isBasic
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          {isExpanded ? "Hide all" : "Show all"}
        </ShowAllToggle>
      </HeaderBar>
      {isExpanded ? (
        <PhaseGrid>
          {phasePlans.map((entry) => (
            <PhaseCard key={entry.phase}>
              <PhaseHeader>
                <Tag size="medium" style={getStageTagColors(entry.phase)}>
                  <span>{entry.phase}</span>
                </Tag>
                <PhaseCount>
                  {entry.tasks.length}{" "}
                  {entry.tasks.length === 1 ? "task" : "tasks"}
                </PhaseCount>
              </PhaseHeader>
              {entry.tasks.map((task, index) => (
                <TaskItem key={task.title}>
                  <TaskNumber>{index + 1}</TaskNumber>
                  <TaskBody>
                    <TaskTitle>{task.title}</TaskTitle>
                    <TaskDescription>{task.description}</TaskDescription>
                  </TaskBody>
                </TaskItem>
              ))}
            </PhaseCard>
          ))}
        </PhaseGrid>
      ) : (
        <CollapsedGrid>
          {phasePlans.map((entry) => (
            <CollapsedTile
              key={entry.phase}
              type="button"
              aria-label={`Show ${entry.phase} tasks`}
              onClick={() => setIsExpanded(true)}
            >
              <Tag size="medium" style={getStageTagColors(entry.phase)}>
                <span>{entry.phase}</span>
              </Tag>
              <PhaseCount>
                {entry.tasks.length}{" "}
                {entry.tasks.length === 1 ? "task" : "tasks"}
              </PhaseCount>
            </CollapsedTile>
          ))}
        </CollapsedGrid>
      )}
    </Widget>
  );
}
