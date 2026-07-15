import { useState } from "react";
import styled from "styled-components";
import {
  Avatar,
  Button,
  LG,
  MD,
  PALETTE,
  SM,
  Stepper,
  Tag,
  ThemeProvider,
  ToggleButton,
  Well,
} from "@zendesk-ui/react-components";

import BotSparkleIcon from "@zendeskgarden/svg-icons/src/16/bot-sparkle-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import UserSoloIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";

import { getStageTagColors } from "../components/stageColors";
import CustomTasksPanel, {
  type Task,
} from "../components/ticket/CustomTasksPanel";
import { DRAFT_TASK_PHASES } from "../components/ticket/draftTaskPhases";
import {
  TasksWidget,
  type TasksWidgetState,
} from "../components/ticket/WorkflowWidgets";

const IMPLEMENTATION_TASK_IDS = [4, 5, 9, 8, 10, 11, 12, 13];
const STAGES = [
  "Draft",
  "Pending approval",
  "Scheduled",
  "Implementation",
  "Review",
  "Closed",
] as const;

const INITIAL_TASKS: Task[] = DRAFT_TASK_PHASES.Implementation.map(
  (task, index): Task => ({
    id: IMPLEMENTATION_TASK_IDS[index],
    ...task,
    completed: index === 0,
    isAdHoc: false,
    stage: "Implementation",
    ...(task.title === "Deploy API changes to staging"
      ? {
          linkedTicket: {
            ticketNumber: "#702",
            status: "Pending",
            assignee: {
              name: "Sam Rodriguez",
              avatarUrl: "https://i.pravatar.cc/24?u=sam",
            },
          },
        }
      : {}),
  }),
);

// Scheduled-stage summary: before implementation starts, the requester sees how
// the planned tasks are distributed by who (or what) will do them.
interface Person {
  name: string;
  avatarUrl: string;
}

const PEOPLE: Person[] = [
  { name: "Sam Rodriguez", avatarUrl: "https://i.pravatar.cc/24?u=sam" },
  { name: "Priya Patel", avatarUrl: "https://i.pravatar.cc/24?u=priya" },
  { name: "Alex Chen", avatarUrl: "https://i.pravatar.cc/24?u=alex" },
];
const AI_TASK_COUNT = 3;
const SINGLE_TASK_COUNT = 2;

type CategoryTone = "ai" | "people" | "single";

interface SummaryCategory {
  key: CategoryTone;
  label: string;
  sub: string;
  count: number;
  Icon: typeof BotSparkleIcon;
  people?: Person[];
}

const TONES: Record<
  CategoryTone,
  { soft: string; fg: string; bar: string; dot: string }
> = {
  ai: {
    soft: PALETTE.blue[100],
    fg: PALETTE.blue[700],
    bar: PALETTE.blue[600],
    dot: PALETTE.blue[600],
  },
  people: {
    soft: PALETTE.green[100],
    fg: PALETTE.green[700],
    bar: PALETTE.green[600],
    dot: PALETTE.green[600],
  },
  single: {
    soft: PALETTE.grey[200],
    fg: PALETTE.grey[700],
    bar: PALETTE.grey[500],
    dot: PALETTE.grey[500],
  },
};

const SUMMARY_CATEGORIES: SummaryCategory[] = [
  {
    key: "ai",
    label: "Assigned to AI",
    sub: "Handled automatically",
    count: AI_TASK_COUNT,
    Icon: BotSparkleIcon,
  },
  {
    key: "people",
    label: "Assigned to teammates",
    sub: "Across the team",
    count: PEOPLE.length,
    Icon: UserGroupIcon,
    people: PEOPLE,
  },
  {
    key: "single",
    label: "Unassigned single tasks",
    sub: "On the shared list",
    count: SINGLE_TASK_COUNT,
    Icon: UserSoloIcon,
  },
];

const TOTAL_TASKS = SUMMARY_CATEGORIES.reduce(
  (sum, category) => sum + category.count,
  0,
);

const Page = styled.main`
  min-height: 100vh;
  padding: 24px;
  background: ${PALETTE.grey[100]};
  box-sizing: border-box;
`;

const Frame = styled.div`
  display: flex;
  width: 100%;
  max-width: 1280px;
  height: calc(100vh - 96px);
  min-height: 600px;
  margin: 0 auto;
  overflow: hidden;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(10, 13, 14, 0.08);
`;

const MainArea = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
`;

const PageHeader = styled.header`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  min-height: 64px;
  padding: 12px 20px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  box-sizing: border-box;
`;

const Title = styled(LG).attrs({ tag: "h1" })`
  margin: 0 0 4px;
  color: ${PALETTE.grey[900]};
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ChangeId = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const StageBand = styled.div`
  flex-shrink: 0;
  padding: 24px 32px 20px;
  background: linear-gradient(
    180deg,
    ${PALETTE.grey[100]} 0%,
    ${PALETTE.white} 100%
  );
  border-bottom: 1px solid ${PALETTE.grey[300]};

  [data-garden-id="accordions.step_icon"] {
    box-shadow: 0 0 16px 8px ${PALETTE.white};
  }
`;

const StageBandInner = styled.div`
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
`;

const Workspace = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 32px;
  background: ${PALETTE.grey[100]};
  box-sizing: border-box;
`;

const WidgetWrap = styled.div`
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
`;

const StageControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto 16px;
`;

const ControlLabel = styled(SM)`
  margin: 0 4px 0 0;
  color: ${PALETTE.grey[700]};
  font-weight: 600;
`;

const VariationStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
`;

const VariationLabel = styled(SM)`
  display: block;
  margin: 0 0 8px;
  color: ${PALETTE.grey[700]};
  font-weight: 700;
`;

/* Shared widget shell mirrors WorkflowWidgets' WidgetWell + header. */
const Widget = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
`;

const WidgetHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const IconChip = styled.div<{ $soft: string; $fg: string }>`
  display: flex;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: ${(props) => props.$soft};
  color: ${(props) => props.$fg};

  svg {
    width: 18px;
    height: 18px;
  }
`;

const AvatarStack = styled.div`
  display: flex;
  align-items: center;

  & > * + * {
    margin-left: -6px;
  }

  [data-garden-id="avatars.avatar"] {
    box-shadow: 0 0 0 2px ${PALETTE.white};
  }
`;

function PeopleAvatars({ people }: { people: Person[] }) {
  return (
    <AvatarStack>
      {people.map((person) => (
        <Avatar key={person.name} size="extrasmall">
          <img alt={person.name} src={person.avatarUrl} />
        </Avatar>
      ))}
    </AvatarStack>
  );
}

/* -------------------------------------------------------------------------
 * Variation 1 — Breakdown rows
 * Each assignment type is a row: icon chip, label + subtitle, count on the
 * right (people row swaps the count for an avatar stack). Closest to the
 * DraftTaskPlanWidget step-row pattern.
 * ---------------------------------------------------------------------- */

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
`;

const RowText = styled.div`
  flex: 1;
  min-width: 0;
`;

const RowTitle = styled(MD)`
  margin: 0;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const RowSub = styled(SM)`
  margin: 2px 0 0;
  color: ${PALETTE.grey[600]};
`;

const RowEnd = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
`;

const CountValue = styled(LG)`
  margin: 0;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
`;

function SummaryRows({ onViewAll }: { onViewAll?: () => void }) {
  return (
    <Widget>
      <WidgetHeader>
        <TitleGroup>
          <LG style={{ margin: 0 }}>Tasks</LG>
          <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
            {TOTAL_TASKS} planned
          </SM>
        </TitleGroup>
        {onViewAll && (
          <Button isBasic onClick={onViewAll}>
            View all
          </Button>
        )}
      </WidgetHeader>
      <Rows>
        {SUMMARY_CATEGORIES.map((category) => {
          const tone = TONES[category.key];
          const Icon = category.Icon;
          return (
            <Row key={category.key}>
              <IconChip $soft={tone.soft} $fg={tone.fg}>
                <Icon />
              </IconChip>
              <RowText>
                <RowTitle>{category.label}</RowTitle>
                <RowSub>{category.sub}</RowSub>
              </RowText>
              <RowEnd>
                {category.people && <PeopleAvatars people={category.people} />}
                <CountValue>{category.count}</CountValue>
              </RowEnd>
            </Row>
          );
        })}
      </Rows>
    </Widget>
  );
}

/* -------------------------------------------------------------------------
 * Variation 2 — Metric tiles
 * Three compact tiles side by side. Number-forward, quick to scan.
 * ---------------------------------------------------------------------- */

const Tiles = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const Tile = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
`;

const TileTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const TileNumber = styled.div`
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
  color: ${PALETTE.grey[900]};
`;

const TileLabel = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

function SummaryTiles({ onViewAll }: { onViewAll?: () => void }) {
  return (
    <Widget>
      <WidgetHeader>
        <LG style={{ margin: 0 }}>Tasks</LG>
        {onViewAll && (
          <Button isBasic onClick={onViewAll}>
            View all
          </Button>
        )}
      </WidgetHeader>
      <Tiles>
        {SUMMARY_CATEGORIES.map((category) => {
          const tone = TONES[category.key];
          const Icon = category.Icon;
          return (
            <Tile key={category.key}>
              <TileTop>
                <IconChip $soft={tone.soft} $fg={tone.fg}>
                  <Icon />
                </IconChip>
                <TileNumber>{category.count}</TileNumber>
              </TileTop>
              <TileLabel>{category.label}</TileLabel>
            </Tile>
          );
        })}
      </Tiles>
    </Widget>
  );
}

/* -------------------------------------------------------------------------
 * Variation 3 — Stacked bar + legend
 * A proportional bar shows the split at a glance; the legend lists each
 * category with its count (and avatars for teammates). Mirrors the
 * TasksWidget progress + linked-ticket avatar patterns.
 * ---------------------------------------------------------------------- */

const StackBar = styled.div`
  display: flex;
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: ${PALETTE.grey[200]};
`;

const StackSegment = styled.div<{ $color: string; $flex: number }>`
  flex: ${(props) => props.$flex};
  background: ${(props) => props.$color};

  & + & {
    box-shadow: -2px 0 0 ${PALETTE.white};
  }
`;

const Legend = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
`;

const LegendRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const LegendDot = styled.span<{ $color: string }>`
  width: 10px;
  height: 10px;
  flex-shrink: 0;
  border-radius: 50%;
  background: ${(props) => props.$color};
`;

const LegendLabel = styled(MD)`
  flex: 1;
  min-width: 0;
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const LegendCount = styled(MD)`
  margin: 0;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
`;

function SummaryStacked({ onViewAll }: { onViewAll?: () => void }) {
  return (
    <Widget>
      <WidgetHeader>
        <TitleGroup>
          <LG style={{ margin: 0 }}>Tasks</LG>
          <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
            {TOTAL_TASKS} planned
          </SM>
        </TitleGroup>
        {onViewAll && (
          <Button isBasic onClick={onViewAll}>
            View all
          </Button>
        )}
      </WidgetHeader>
      <StackBar>
        {SUMMARY_CATEGORIES.map((category) => (
          <StackSegment
            key={category.key}
            $color={TONES[category.key].bar}
            $flex={category.count}
          />
        ))}
      </StackBar>
      <Legend>
        {SUMMARY_CATEGORIES.map((category) => (
          <LegendRow key={category.key}>
            <LegendDot $color={TONES[category.key].dot} />
            <LegendLabel>{category.label}</LegendLabel>
            {category.people && <PeopleAvatars people={category.people} />}
            <LegendCount>{category.count}</LegendCount>
          </LegendRow>
        ))}
      </Legend>
    </Widget>
  );
}

const SUMMARY_VARIATIONS: {
  label: string;
  render: (onViewAll: () => void) => React.ReactNode;
}[] = [
  {
    label: "Variation 1 — Breakdown rows",
    render: (onViewAll) => <SummaryRows onViewAll={onViewAll} />,
  },
  {
    label: "Variation 2 — Metric tiles",
    render: (onViewAll) => <SummaryTiles onViewAll={onViewAll} />,
  },
  {
    label: "Variation 3 — Stacked bar + legend",
    render: (onViewAll) => <SummaryStacked onViewAll={onViewAll} />,
  },
];

type LabStage = "Draft" | "Implementation";

export default function TaskVisionLab() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [taskState, setTaskState] = useState<TasksWidgetState>("todo");
  const [stage, setStage] = useState<LabStage>("Draft");
  const [panelResetKey, setPanelResetKey] = useState(0);

  const toggleTask = (taskId: number) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const viewAllTasks = () => {
    setPanelResetKey((currentKey) => currentKey + 1);
  };

  const activeIndex = stage === "Draft" ? 0 : 3;

  return (
    <ThemeProvider>
      <Page aria-label="Task vision lab">
        <StageControls aria-label="Stage">
          <ControlLabel>Stage</ControlLabel>
          {(["Draft", "Implementation"] as LabStage[]).map((option) => (
            <ToggleButton
              key={option}
              size="small"
              isPressed={stage === option}
              onClick={() => setStage(option)}
            >
              {option}
            </ToggleButton>
          ))}
        </StageControls>
        <Frame>
          <MainArea>
            <PageHeader>
              <div>
                <Title>VPN gateway firmware update</Title>
                <Meta>
                  <ChangeId>CHG-1270</ChangeId>
                  <Tag size="medium" style={getStageTagColors(stage)}>
                    <span>{stage}</span>
                  </Tag>
                </Meta>
              </div>
            </PageHeader>
            <StageBand>
              <StageBandInner>
                <Stepper isHorizontal activeIndex={activeIndex}>
                  {STAGES.map((stageLabel) => (
                    <Stepper.Step key={stageLabel}>
                      <Stepper.Label>{stageLabel}</Stepper.Label>
                    </Stepper.Step>
                  ))}
                </Stepper>
              </StageBandInner>
            </StageBand>
            <Workspace>
              <WidgetWrap>
                {stage === "Draft" ? (
                  <VariationStack>
                    {SUMMARY_VARIATIONS.map((variation) => (
                      <div key={variation.label}>
                        <VariationLabel>{variation.label}</VariationLabel>
                        {variation.render(viewAllTasks)}
                      </div>
                    ))}
                  </VariationStack>
                ) : (
                  <TasksWidget
                    tasks={tasks}
                    phase="Implementation"
                    state={taskState}
                    maxVisible={3}
                    onStateChange={setTaskState}
                    onViewAll={viewAllTasks}
                    onTaskToggle={toggleTask}
                  />
                )}
              </WidgetWrap>
            </Workspace>
          </MainArea>
          <CustomTasksPanel
            key={panelResetKey}
            tasks={tasks}
            setTasks={setTasks}
            currentStage="Implementation"
            initialPreviewPhase="Implementation"
          />
        </Frame>
      </Page>
    </ThemeProvider>
  );
}
