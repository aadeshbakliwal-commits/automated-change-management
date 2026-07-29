import { useState } from "react";
import styled from "styled-components";
import {
  Accordion,
  Anchor,
  Button,
  Checkbox,
  DEFAULT_THEME,
  Field,
  IconButton,
  LG,
  MD,
  PALETTE,
  Progress,
  SM,
  Stepper,
  Tag,
  ThemeProvider,
  Tooltip,
  Well,
  XXL,
} from "@zendesk-ui/react-components";
import CheckIcon from "@zendeskgarden/svg-icons/src/16/check-lg-stroke.svg?react";
import CheckCircleFillIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
// Same split the task panel uses: a solid open circle you can act on, and the
// dashed one for a task that is not available yet.
import CircleIcon from "@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react";
import CircleDashedIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";
import SparkleSingleIcon from "@zendesk-ui/assets/icons/20px/sparkle-single-fill.svg?react";
import { SEQUENTIAL_TASK_LOCKED_TOOLTIP } from "../components/ticket/taskAssignment";
import { DRAFT_TASK_PHASES } from "../components/ticket/draftTaskPhases";

// Standalone lab for the Implementation-phase Tasks card. The live card repeats
// the side panel almost line for line, so each variation here answers "what do
// I do next?" with a different amount of the full list.
// Route: /lab/implementation-tasks. Nothing in the product is touched.

type LabTask = {
  title: string;
  description: string;
  isAutomated?: boolean;
  completed: boolean;
};

// One of four done, so every variation has history, a current task, and enough
// queued behind it to show what a truncated card hides.
const TASKS: LabTask[] = DRAFT_TASK_PHASES.Implementation.map(
  (task, index) => ({ ...task, completed: index < 1 }),
);

const doneTasks = TASKS.filter((task) => task.completed);
const openTasks = TASKS.filter((task) => !task.completed);
const nextTask = openTasks[0];
const lastDoneTask = doneTasks[doneTasks.length - 1];
const completedCount = doneTasks.length;
const totalCount = TASKS.length;
const percentage = Math.round((completedCount / totalCount) * 100);
const manualOpenCount = openTasks.filter((task) => !task.isAutomated).length;
const automatedOpenCount = openTasks.length - manualOpenCount;
// Everything queued behind the next task, for the collapsed variation.
const laterTasks = openTasks.slice(1);

/* ── Page scaffolding ──────────────────────────────────────── */

const Page = styled.div`
  min-height: 100vh;
  padding: ${DEFAULT_THEME.space.xl} ${DEFAULT_THEME.space.lg} 80px;
  background: ${PALETTE.grey[100]};
`;

const Inner = styled.div`
  max-width: 880px;
  margin: 0 auto;
`;

const PageTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0 0 ${DEFAULT_THEME.space.xs};
  color: ${PALETTE.grey[900]};
`;

const PageIntro = styled(MD).attrs({ tag: "p" })`
  margin: 0 0 ${DEFAULT_THEME.space.lg};
  max-width: 680px;
  color: ${PALETTE.grey[700]};
  line-height: 20px;
`;

const Variation = styled.section`
  margin-bottom: ${DEFAULT_THEME.space.xl};
`;

const VariationHeader = styled.div`
  margin-bottom: ${DEFAULT_THEME.space.sm};
`;

const VariationName = styled(LG).attrs({ tag: "h2" })`
  margin: 0 0 ${DEFAULT_THEME.space.xxs};
  color: ${PALETTE.grey[900]};
`;

const VariationNote = styled(SM).attrs({ tag: "p" })`
  margin: 0;
  max-width: 680px;
  color: ${PALETTE.grey[700]};
  line-height: 18px;
`;

/* ── Shared card pieces ────────────────────────────────────── */
// Card, header, progress, and "View all" mirror the live TasksWidget so the
// variations differ only in how the task list itself is presented.

const Card = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

const CardTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
`;

const CardTitle = styled(LG).attrs({ tag: "h3" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const ProgressRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ProgressTrack = styled.div`
  width: 40px;
`;

const MetaText = styled(SM).attrs({ tag: "span" })`
  color: ${PALETTE.grey[700]};
  white-space: nowrap;
`;

// The live widget puts the title, progress, and action on one row.
function CardTopRow({ showViewAll = true }: { showViewAll?: boolean }) {
  return (
    <CardHeader>
      <CardTitleGroup>
        <CardTitle>Tasks</CardTitle>
        <ProgressRow>
          <ProgressTrack>
            <Progress value={percentage} size="medium" />
          </ProgressTrack>
          <MetaText>
            {completedCount} of {totalCount} done
          </MetaText>
        </ProgressRow>
      </CardTitleGroup>
      {showViewAll && <Button isBasic>View all</Button>}
    </CardHeader>
  );
}

const TaskTitle = styled(MD).attrs({ tag: "p" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const TaskDescription = styled(SM).attrs({ tag: "p" })`
  margin: ${DEFAULT_THEME.space.xxs} 0 0;
  color: ${PALETTE.grey[700]};
  line-height: 18px;
`;

const AutomationTag = styled(Tag)`
  flex-shrink: 0;
`;

const AutomationGlyph = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xxs};

  svg {
    width: 12px;
    height: 12px;
  }
`;

function AutomatedTag() {
  return (
    <AutomationTag size="small">
      <AutomationGlyph>
        <SparkleSingleIcon aria-hidden="true" />
        Runs automatically
      </AutomationGlyph>
    </AutomationTag>
  );
}

/* ── 1. Next task only ─────────────────────────────────────── */

const NextTaskRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${DEFAULT_THEME.space.sm};
  padding: ${DEFAULT_THEME.space.sm};
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
`;

const NextTaskBody = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const LastDoneLine = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xxs};
  margin-bottom: ${DEFAULT_THEME.space.xs};
  color: ${PALETTE.grey[600]};

  svg {
    width: 12px;
    height: 12px;
    color: ${PALETTE.green[700]};
  }
`;

function NextOnlyVariation() {
  return (
    <Card>
      <CardTopRow />

      <LastDoneLine>
        <CheckIcon aria-hidden="true" />
        <SM style={{ margin: 0 }}>Last done: {lastDoneTask.title}</SM>
      </LastDoneLine>

      <NextTaskRow>
        <Field>
          <Checkbox>
            <Field.Label hidden>Complete {nextTask.title}</Field.Label>
          </Checkbox>
        </Field>
        <NextTaskBody>
          <TaskTitle>{nextTask.title}</TaskTitle>
          <TaskDescription>{nextTask.description}</TaskDescription>
        </NextTaskBody>
        {nextTask.isAutomated && <AutomatedTag />}
      </NextTaskRow>
    </Card>
  );
}

/* ── 2. Full checklist ─────────────────────────────────────── */

const ChecklistRow = styled.div<{ $done?: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: ${DEFAULT_THEME.space.sm};
  padding: ${DEFAULT_THEME.space.xs} 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};
  opacity: ${({ $done }) => ($done ? 0.6 : 1)};

  &:last-child {
    border-bottom: none;
  }
`;

const StrikeTitle = styled(TaskTitle)<{ $done?: boolean }>`
  text-decoration: ${({ $done }) => ($done ? "line-through" : "none")};
`;

function FullChecklistVariation() {
  return (
    <Card>
      <CardTopRow showViewAll={false} />

      {TASKS.map((task) => (
        <ChecklistRow key={task.title} $done={task.completed}>
          <Field>
            <Checkbox defaultChecked={task.completed}>
              <Field.Label hidden>Complete {task.title}</Field.Label>
            </Checkbox>
          </Field>
          <NextTaskBody>
            <StrikeTitle $done={task.completed}>{task.title}</StrikeTitle>
            {!task.completed && (
              <TaskDescription>{task.description}</TaskDescription>
            )}
          </NextTaskBody>
          {task.isAutomated && <AutomatedTag />}
        </ChecklistRow>
      ))}
    </Card>
  );
}

/* ── 3. Vertical stepper ───────────────────────────────────── */
// Three steps only — what just finished, what is happening now, and what
// follows. The side panel still holds the complete list.

// Between a task and the line under it.
const STEP_GAP = DEFAULT_THEME.space.xs;

const StepperCard = styled(Card)`
  ol {
    margin: 0;
  }

  /* The step marker is the task list's completion control, so drop Garden's
     numbered chip and let the icon button sit in its place. */
  [data-garden-id="accordions.step_icon"] {
    background: transparent;
    color: inherit;
    overflow: visible;

    > * {
      flex-shrink: 0;
    }
  }

  /* Garden collapses every step's content but the active one, and no step here
     is active — each one shows its task. Keeping them open also settles where
     the connector sits, since Garden draws it as this block's left border:
     with no padding under the text, the block is the text, so the task ends up
     centred between the two markers. */
  [data-garden-id="accordions.step_content"] {
    grid-template-rows: 1fr;
    padding-bottom: 0;
    min-width: 0;
  }

  /* A finished step is not waiting on anything, so nothing runs from it into
     the task in progress: the line starts at the work still to do. */
  [data-garden-id="accordions.step"][data-state="done"]
    [data-garden-id="accordions.step_content"] {
    border-left: none;
  }
`;

// Keeps the automation tag on the task's line rather than above or below it.
const StepTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
`;

const StepDescription = styled(TaskDescription)`
  margin-top: ${STEP_GAP};
`;

// Closes out the sequence under the last task shown.
const StepperMore = styled(SM).attrs({ tag: "p" })`
  margin: ${STEP_GAP} 0 0;
  color: ${PALETTE.grey[700]};
`;

const previousTask = lastDoneTask;
const followingTask = openTasks[1];
// Everything past the three steps the card shows.
const remainingAfterStepper = Math.max(openTasks.length - 2, 0);

// The side panel's completion controls stand in for the step numbers: with only
// three steps shown, numbers would read 1-2-3 and contradict each task's real
// position in the phase. Each marker carries that task's real state — done,
// open, or waiting on the task above it.
function StepControl({
  task,
  state,
}: {
  task: LabTask;
  state: "done" | "todo" | "locked";
}) {
  if (state === "done") {
    return (
      <IconButton
        isBasic
        size="small"
        disabled
        aria-label={`${task.title} is complete`}
      >
        <CheckCircleFillIcon />
      </IconButton>
    );
  }

  if (state === "locked") {
    return (
      <Tooltip content={SEQUENTIAL_TASK_LOCKED_TOOLTIP}>
        <IconButton
          isBasic
          size="small"
          onClick={(event) => event.preventDefault()}
          aria-label={SEQUENTIAL_TASK_LOCKED_TOOLTIP}
          style={{ cursor: "default", opacity: 0.6 }}
        >
          <CircleDashedIcon />
        </IconButton>
      </Tooltip>
    );
  }

  return (
    <IconButton
      isBasic
      size="small"
      aria-label={`Mark ${task.title} as complete`}
    >
      <CircleIcon />
    </IconButton>
  );
}

function StepperVariation() {
  const steps = [
    {
      key: "previous",
      stage: "Previous",
      task: previousTask,
      state: "done" as const,
    },
    { key: "now", stage: "Now", task: nextTask, state: "todo" as const },
    {
      key: "next",
      stage: "Next",
      task: followingTask,
      state: "locked" as const,
    },
  ].filter((step) => step.task);

  return (
    <StepperCard>
      <CardTopRow />

      {/* Garden swaps in its own check for any step before activeIndex, which
          would override the markers, so no step is marked active. The label
          names where the step sits in the sequence and the task itself goes in
          the content, the way the request wizard is built. */}
      <Stepper activeIndex={-1}>
        {steps.map((step) => (
          <Stepper.Step key={step.key} data-state={step.state}>
            <Stepper.Label
              icon={<StepControl task={step.task} state={step.state} />}
            >
              {step.stage}
            </Stepper.Label>
            <Stepper.Content>
              <StepTitleRow>
                <StrikeTitle $done={step.state === "done"}>
                  {step.task.title}
                </StrikeTitle>
                {step.key === "now" && step.task.isAutomated && (
                  <AutomatedTag />
                )}
              </StepTitleRow>
              {step.key === "now" && (
                <StepDescription>{step.task.description}</StepDescription>
              )}
              {step.key === "next" && remainingAfterStepper > 0 && (
                <StepperMore>
                  +{remainingAfterStepper} more{" "}
                  {remainingAfterStepper === 1 ? "task" : "tasks"}
                </StepperMore>
              )}
            </Stepper.Content>
          </Stepper.Step>
        ))}
      </Stepper>
    </StepperCard>
  );
}

/* ── 4. Split by who acts ──────────────────────────────────── */

const SplitRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
  margin-bottom: ${DEFAULT_THEME.space.sm};
`;

const YoursCallout = styled.div`
  padding: ${DEFAULT_THEME.space.sm};
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-left: 3px solid ${PALETTE.blue[600]};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
`;

const AutomatedNote = styled(SM).attrs({ tag: "p" })`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xxs};
  margin: ${DEFAULT_THEME.space.xs} 0 0;
  color: ${PALETTE.grey[600]};

  svg {
    width: 12px;
    height: 12px;
  }
`;

function SplitByOwnerVariation() {
  const nextManualTask = openTasks.find((task) => !task.isAutomated);

  return (
    <Card>
      <CardTopRow />

      <SplitRow>
        <Tag size="medium" hue="blue">
          <span>{manualOpenCount} for you</span>
        </Tag>
        <Tag size="medium">
          <span>{automatedOpenCount} automatic</span>
        </Tag>
      </SplitRow>

      {nextManualTask && (
        <YoursCallout>
          <MetaText>Your next task</MetaText>
          <TaskTitle style={{ marginTop: 4 }}>
            {nextManualTask.title}
          </TaskTitle>
          <TaskDescription>{nextManualTask.description}</TaskDescription>
          <div style={{ marginTop: DEFAULT_THEME.space.sm }}>
            <Button isPrimary size="small">
              Mark done
            </Button>
          </div>
        </YoursCallout>
      )}

      <AutomatedNote>
        <SparkleSingleIcon aria-hidden="true" />
        {automatedOpenCount} task runs automatically. No action needed.
      </AutomatedNote>
    </Card>
  );
}

/* ── 5. Collapsed summary ──────────────────────────────────── */

const SummaryLine = styled(MD).attrs({ tag: "p" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const AccordionCard = styled(Card)`
  padding-bottom: ${DEFAULT_THEME.space.xs};
`;

function CollapsedVariation() {
  return (
    <AccordionCard>
      <CardTopRow showViewAll={false} />

      <SummaryLine>
        Up next: <strong>{nextTask.title}</strong>
      </SummaryLine>
      <TaskDescription>{nextTask.description}</TaskDescription>

      <Accordion
        level={4}
        isBare
        isCompact
        isCollapsible
        defaultExpandedSections={[]}
      >
        <Accordion.Section>
          <Accordion.Header>
            <Accordion.Label>
              Show {laterTasks.length} more{" "}
              {laterTasks.length === 1 ? "task" : "tasks"}
            </Accordion.Label>
          </Accordion.Header>
          <Accordion.Panel>
            {laterTasks.map((task) => (
              <ChecklistRow key={task.title}>
                <Field>
                  <Checkbox>
                    <Field.Label hidden>Complete {task.title}</Field.Label>
                  </Checkbox>
                </Field>
                <NextTaskBody>
                  <TaskTitle>{task.title}</TaskTitle>
                </NextTaskBody>
                {task.isAutomated && <AutomatedTag />}
              </ChecklistRow>
            ))}
          </Accordion.Panel>
        </Accordion.Section>
      </Accordion>
    </AccordionCard>
  );
}

/* ── Page ──────────────────────────────────────────────────── */

const VARIATIONS = [
  {
    id: "next-only",
    name: "1. Next task only",
    note: "Shows the last completed task, the one task to do now, and overall progress. The full list stays in the side panel, so nothing is repeated.",
    render: () => <NextOnlyVariation />,
  },
  {
    id: "full-checklist",
    name: "2. Full checklist",
    note: "Puts every task inline with checkboxes and drops the side panel entirely. Completed tasks collapse to a struck-through title.",
    render: () => <FullChecklistVariation />,
  },
  {
    id: "stepper",
    name: "3. Vertical stepper",
    note: "A Flora stepper cut down to previous, now, and next, so the card reads as position in a sequence rather than a second copy of the list.",
    render: () => <StepperVariation />,
  },
  {
    id: "split-by-owner",
    name: "4. Split by who acts",
    note: "Separates what you have to do from what runs automatically, and promotes your next manual task with its own action.",
    render: () => <SplitByOwnerVariation />,
  },
  {
    id: "collapsed",
    name: "5. Collapsed summary",
    note: "One line for what is next, with the rest behind a disclosure. The smallest resting state for a phase that is mostly automated.",
    render: () => <CollapsedVariation />,
  },
];

export default function ImplementationTasksLab() {
  const [showPanelHint, setShowPanelHint] = useState(true);

  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageTitle>Implementation tasks card</PageTitle>
          <PageIntro>
            Five directions for the Tasks card during Implementation, the phase
            where the agent has the most to do. The live card repeats the side
            panel, so each variation shows a different amount of the list and
            leans on progress instead.{" "}
            {showPanelHint && (
              <Anchor
                href="#"
                onClick={(event) => {
                  event.preventDefault();
                  setShowPanelHint(false);
                }}
              >
                Hide note
              </Anchor>
            )}
          </PageIntro>

          {VARIATIONS.map((variation) => (
            <Variation key={variation.id} id={variation.id}>
              <VariationHeader>
                <VariationName>{variation.name}</VariationName>
                <VariationNote>{variation.note}</VariationNote>
              </VariationHeader>
              {variation.render()}
            </Variation>
          ))}

          <Tooltip content="Sample data comes from DRAFT_TASK_PHASES.Implementation">
            <MetaText tabIndex={0}>About this data</MetaText>
          </Tooltip>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
