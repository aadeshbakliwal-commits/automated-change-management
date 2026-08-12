import { useState } from "react";
import styled from "styled-components";
import {
  Button,
  LG,
  MD,
  PALETTE,
  SM,
  Tag,
  Tooltip,
  Well,
} from "@zendesk-ui/react-components";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-single-fill.svg?react";

import { getStageTagColors } from "../stageColors";
import { useVisionMode } from "../VisionModeContext";
import {
  DRAFT_TASK_PHASES,
  DRAFT_TASK_PHASE_CHECKLISTS,
  DRAFT_PREVIEW_PHASES,
} from "./draftTaskPhases";
import { AUTOMATED_TASK_TOOLTIP } from "./taskAutomation";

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
  /* The gap the other cards leave between a title and its count. */
  gap: 16px;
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
  /* A button doesn't inherit the border-box the layout assumes, so without this
     its padding and border widen it past the grid track and the tiles overlap. */
  box-sizing: border-box;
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

// The step's tag, count, and the name of the checklist it runs, kept in one
// block so a step without a named checklist still clears the task list by the
// same gap.
const PhaseIntro = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
`;

const PhaseHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PhaseCount = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const ChecklistTitle = styled(MD).attrs({ tag: "p" })`
  margin: 0 0 2px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const ChecklistDescription = styled(SM).attrs({ tag: "p" })`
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
  position: relative;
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

const TaskNumberAutomationMarker = styled.span`
  position: absolute;
  top: -5px;
  right: -5px;
  display: inline-flex;
  width: 16px;
  height: 16px;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.purple[900]};

  svg {
    width: 16px;
    height: 16px;
  }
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
  defaultExpanded = false,
  plannedPhases,
  showAutomationMarkers = false,
}: {
  defaultExpanded?: boolean;
  plannedPhases?: PlannedPhase[];
  showAutomationMarkers?: boolean;
}) {
  const isVisionMode = useVisionMode();
  const shouldShowAutomationMarkers =
    showAutomationMarkers || isVisionMode;
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const phases = plannedPhases ?? getDraftPlannedPhases();
  const phasePlans = phases.map((entry) => ({
    ...entry,
    tasks: DRAFT_TASK_PHASES[entry.phase] ?? [],
    checklist: DRAFT_TASK_PHASE_CHECKLISTS[entry.phase],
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
              <PhaseIntro>
                <PhaseHeader>
                  <Tag size="medium" style={getStageTagColors(entry.phase)}>
                    <span>{entry.phase}</span>
                  </Tag>
                  <PhaseCount>
                    {entry.tasks.length}{" "}
                    {entry.tasks.length === 1 ? "task" : "tasks"}
                  </PhaseCount>
                </PhaseHeader>
                {entry.checklist && (
                  <div>
                    <ChecklistTitle>{entry.checklist.title}</ChecklistTitle>
                    <ChecklistDescription>
                      {entry.checklist.description}
                    </ChecklistDescription>
                  </div>
                )}
              </PhaseIntro>
              {entry.tasks.map((task, index) => (
                <TaskItem key={task.title}>
                  {shouldShowAutomationMarkers && task.isAutomated ? (
                    <Tooltip content={AUTOMATED_TASK_TOOLTIP} isLabel>
                      <TaskNumber role="img" tabIndex={0}>
                        {index + 1}
                        <TaskNumberAutomationMarker aria-hidden="true">
                          <SparkleIcon />
                        </TaskNumberAutomationMarker>
                      </TaskNumber>
                    </Tooltip>
                  ) : (
                    <TaskNumber>{index + 1}</TaskNumber>
                  )}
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
