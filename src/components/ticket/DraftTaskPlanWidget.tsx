import styled from "styled-components";
import {
  Button,
  LG,
  PALETTE,
  SM,
  Tag,
  Well,
} from "@zendesk-ui/react-components";

import { getStageTagColors } from "../stageColors";
import { DRAFT_TASK_PHASES, DRAFT_PREVIEW_PHASES } from "./draftTaskPhases";

// The Draft-stage plan derives from the same phase data the Tasks side panel
// uses, so counts stay in sync with the "View tasks for" dropdown.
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
`;

const Subtitle = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const StepButton = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  color: ${PALETTE.grey[900]};

  & + & {
    margin-top: 8px;
  }

  &:hover {
    border-color: ${PALETTE.grey[400]};
    background: ${PALETTE.grey[100]};
  }

  &:focus-visible {
    outline: 2px solid ${PALETTE.blue[600]};
    outline-offset: 1px;
  }
`;

const StageTagCell = styled.div`
  flex: 1;
  min-width: 0;
`;

const HorizontalSteps = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const HorizontalStepButton = styled(StepButton)`
  flex: 0 1 calc((100% - 16px) / 3);
  min-width: 220px;
  width: auto;

  & + & {
    margin-top: 0;
  }
`;

export function DraftTaskPlanWidget({
  onOpenTasks,
  onViewAll,
  plannedPhases,
}: {
  onOpenTasks?: (phase: string) => void;
  onViewAll?: () => void;
  plannedPhases?: PlannedPhase[];
}) {
  const phases = plannedPhases ?? getDraftPlannedPhases();
  const totalTasks = phases.reduce((sum, entry) => sum + entry.count, 0);

  const openPhase = (phase: string) => {
    onOpenTasks?.(phase);
  };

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
        {onViewAll && (
          <Button isBasic onClick={onViewAll}>
            View all
          </Button>
        )}
      </HeaderBar>
      <HorizontalSteps>
        {phases.map((entry) => (
          <HorizontalStepButton
            key={entry.phase}
            type="button"
            onClick={() => openPhase(entry.phase)}
            aria-label={`View ${entry.count} planned tasks for ${entry.phase}`}
          >
            <StageTagCell>
              <Tag size="medium" style={getStageTagColors(entry.phase)}>
                <span>{entry.phase}</span>
              </Tag>
            </StageTagCell>
            <Tag size="small" hue="grey" isPill>
              <span>{entry.count}</span>
            </Tag>
          </HorizontalStepButton>
        ))}
      </HorizontalSteps>
    </Widget>
  );
}
