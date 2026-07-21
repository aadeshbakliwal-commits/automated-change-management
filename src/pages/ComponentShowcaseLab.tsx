import { useState } from "react";
import styled from "styled-components";
import {
  Code,
  LG,
  MD,
  PALETTE,
  SM,
  ThemeProvider,
  ToggleButton,
  XXL,
} from "@zendesk-ui/react-components";

import type { ScheduleTimelineVariant } from "../components/ScheduleWindowTimeline";
import { ChangeRequestsListContent } from "../components/ChangeRequestsList";
import AttachmentTileGrid from "../components/ticket/AttachmentTileGrid";
import { DEFAULT_ATTACHMENT_TILES } from "../components/ticket/attachmentTileData";
import {
  ApprovalRequestWidget,
  ApprovalRequestsWidget,
  ScheduleWidget,
  TasksWidget,
  type ApprovalRequestWidgetLayout,
  type ApprovalRequestsWidgetLayout,
  type TasksWidgetState,
} from "../components/ticket/WorkflowWidgets";
import {
  DraftTaskPlanWidget,
  getDraftPlannedPhases,
} from "../components/ticket/DraftTaskPlanWidget";
import { MOCK_APPROVALS } from "../components/ticket/approvalsData";
import type { ApprovalDraft } from "../components/ticket/ApprovalRequestsList";
import {
  PolicyProcessingPreview,
  type PolicyProcessingState,
} from "./PolicyUploadErrorLab";

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
`;

const Inner = styled.div`
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
`;

const PageHeader = styled.header`
  margin-bottom: 40px;
`;

const PageTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0 0 8px;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  max-width: 760px;
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const Section = styled.section`
  margin-bottom: 48px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 16px;
`;

const SectionCopy = styled.div`
  min-width: 0;
`;

const SectionTitle = styled(LG).attrs({ tag: "h2" })`
  margin: 0 0 4px;
  color: ${PALETTE.grey[900]};
`;

const SectionDescription = styled(MD)`
  max-width: 720px;
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const Source = styled(SM)`
  margin: 8px 0 0;
  color: ${PALETTE.grey[600]};
`;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

const ControlLabel = styled(SM)`
  margin: 0 4px 0 0;
  color: ${PALETTE.grey[700]};
  font-weight: 600;
`;

const Preview = styled.div`
  padding: 24px;
  overflow: hidden;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
`;

const PolicyPreview = styled(Preview)`
  padding: 32px 40px 48px;
`;

const ScreenPreview = styled(Preview)`
  height: 720px;
  padding: 0;
`;

const DEFAULT_APPROVAL_DRAFT: ApprovalDraft = {
  approvers: MOCK_APPROVALS.slice(0, 3).map((approval) => ({
    name: approval.title,
    isGroup: approval.isGroup ?? false,
  })),
  subject: "Approval to proceed with this change",
  description:
    "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling.",
};

const scheduleLabels: Record<ScheduleTimelineVariant, string> = {
  clear: "Clear",
  others: "Other changes",
  conflict: "Conflict",
};

type ScheduleTimingState = "upcoming" | "progress" | "overdue";

const scheduleTimingLabels: Record<ScheduleTimingState, string> = {
  upcoming: "Upcoming",
  progress: "In progress",
  overdue: "Overdue",
};

const scheduleTimingReadouts: Record<
  ScheduleTimingState,
  { headline: string; value: string; now: number }
> = {
  upcoming: { headline: "Starts in", value: "2 days", now: 0.1 },
  progress: { headline: "Ends in", value: "2 days", now: 0.74 },
  overdue: { headline: "Overdue by", value: "3 hours", now: 0.92 },
};

const taskStateLabels: Record<TasksWidgetState, string> = {
  todo: "To do",
  progress: "Progressed (3/8)",
  done: "All done",
  empty: "Empty",
};

const allPlannedTaskPhases = getDraftPlannedPhases();
const plannedTaskExamples = [
  { label: "Basic · 3 planned steps", phases: allPlannedTaskPhases },
  { label: "1 planned step", phases: allPlannedTaskPhases.slice(0, 1) },
  { label: "2 planned steps", phases: allPlannedTaskPhases.slice(0, 2) },
];

const policyLabels: Record<PolicyProcessingState, string> = {
  loading: "Loading",
  "wrong-document": "Wrong document",
  error: "Processing failed",
};

export default function ComponentShowcaseLab() {
  const [draftApprovalLayout, setDraftApprovalLayout] =
    useState<ApprovalRequestWidgetLayout>("stepped");
  const [approvalLayout, setApprovalLayout] =
    useState<ApprovalRequestsWidgetLayout>("stepped");
  const [scheduleVariant, setScheduleVariant] =
    useState<ScheduleTimelineVariant>("conflict");
  const [scheduleTiming, setScheduleTiming] =
    useState<ScheduleTimingState>("upcoming");
  const [taskState, setTaskState] = useState<TasksWidgetState>("todo");
  const [plannedTaskExampleIndex, setPlannedTaskExampleIndex] = useState(0);
  const [policyState, setPolicyState] =
    useState<PolicyProcessingState>("wrong-document");
  const plannedTaskExample = plannedTaskExamples[plannedTaskExampleIndex];

  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageHeader>
            <PageTitle>Change management component lab</PageTitle>
            <PageDescription>
              Shared production components and their supported variations. These
              previews import the same components used in the prototype, so
              component updates appear here automatically.
            </PageDescription>
          </PageHeader>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Change requests empty state</SectionTitle>
                <SectionDescription>
                  Initial state for an account with no change requests.
                </SectionDescription>
                <Source>
                  Source: <Code>ChangeRequestsListContent</Code> and{" "}
                  <Code>ChangeRequestsEmptyState</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <ScreenPreview>
              <ChangeRequestsListContent
                initialData={[]}
                onSelectRequest={() => undefined}
                onCreateRequest={() => undefined}
              />
            </ScreenPreview>
          </Section>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Approval request</SectionTitle>
                <SectionDescription>
                  Draft-stage summary of the approval request configured by the
                  requester. Compare the sequential workflow with the condensed
                  approver list.
                </SectionDescription>
                <Source>
                  Source: <Code>ApprovalRequestWidget</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <Controls aria-label="Approval request variations">
              <ControlLabel>Layout</ControlLabel>
              {(["stepped", "single"] as const).map((layout) => (
                <ToggleButton
                  key={layout}
                  size="small"
                  isPressed={draftApprovalLayout === layout}
                  onClick={() => setDraftApprovalLayout(layout)}
                >
                  {layout === "stepped" ? "Multistep" : "Single step"}
                </ToggleButton>
              ))}
            </Controls>
            <Preview>
              <ApprovalRequestWidget
                approvalDraft={DEFAULT_APPROVAL_DRAFT}
                layout={draftApprovalLayout}
                onLayoutChange={setDraftApprovalLayout}
                onEdit={() => undefined}
              />
            </Preview>
          </Section>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Attachment tiles</SectionTitle>
                <SectionDescription>
                  Compact Flora tiles for previewable and unsupported files.
                  Preview appears only when the file type supports it.
                </SectionDescription>
                <Source>
                  Source: <Code>AttachmentTileGrid</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <Preview>
              <AttachmentTileGrid
                files={DEFAULT_ATTACHMENT_TILES}
                onPreview={() => undefined}
                onDownload={() => undefined}
              />
            </Preview>
          </Section>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Approval requests</SectionTitle>
                <SectionDescription>
                  Pending-approval summary with progress, approver states, and
                  the 2-step workflow. Switch to the flat layout to compare all
                  approvers at once.
                </SectionDescription>
                <Source>
                  Source: <Code>ApprovalRequestsWidget</Code> and{" "}
                  <Code>ApprovalSummary</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <Controls aria-label="Approval requests variations">
              <ControlLabel>Layout</ControlLabel>
              {(["stepped", "single"] as const).map((layout) => (
                <ToggleButton
                  key={layout}
                  size="small"
                  isPressed={approvalLayout === layout}
                  onClick={() => setApprovalLayout(layout)}
                >
                  {layout === "stepped" ? "Multistep" : "Single step"}
                </ToggleButton>
              ))}
            </Controls>
            <Preview>
              <ApprovalRequestsWidget
                layout={approvalLayout}
                onLayoutChange={setApprovalLayout}
                subject={DEFAULT_APPROVAL_DRAFT.subject}
                description={DEFAULT_APPROVAL_DRAFT.description}
                onViewAll={() => undefined}
              />
            </Preview>
          </Section>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Schedule</SectionTitle>
                <SectionDescription>
                  Calendar context and timing for a scheduled change. Compare
                  clear, overlapping, and conflicting windows before, during,
                  and after the planned time.
                </SectionDescription>
                <Source>
                  Source: <Code>ScheduleWidget</Code> and{" "}
                  <Code>ScheduleWindowTimeline</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <Controls aria-label="Schedule variations">
              <ControlLabel>Calendar state</ControlLabel>
              {(Object.keys(scheduleLabels) as ScheduleTimelineVariant[]).map(
                (variant) => (
                  <ToggleButton
                    key={variant}
                    size="small"
                    isPressed={scheduleVariant === variant}
                    onClick={() => setScheduleVariant(variant)}
                  >
                    {scheduleLabels[variant]}
                  </ToggleButton>
                ),
              )}
            </Controls>
            <Controls aria-label="Schedule timing variations">
              <ControlLabel>Timing</ControlLabel>
              {(Object.keys(scheduleTimingLabels) as ScheduleTimingState[]).map(
                (timing) => (
                  <ToggleButton
                    key={timing}
                    size="small"
                    isPressed={scheduleTiming === timing}
                    onClick={() => setScheduleTiming(timing)}
                  >
                    {scheduleTimingLabels[timing]}
                  </ToggleButton>
                ),
              )}
            </Controls>
            <Preview>
              <ScheduleWidget
                variant={scheduleVariant}
                headline={scheduleTimingReadouts[scheduleTiming].headline}
                headlineValue={scheduleTimingReadouts[scheduleTiming].value}
                now={scheduleTimingReadouts[scheduleTiming].now}
                onVariantChange={setScheduleVariant}
                onOpenCalendar={() => undefined}
              />
            </Preview>
          </Section>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Tasks</SectionTitle>
                <SectionDescription>
                  Implementation work across empty, to-do, progressed, and
                  completed states. The widget shows up to 3 tasks; the Tasks
                  side panel remains the full-list view.
                </SectionDescription>
                <Source>
                  Source: <Code>TasksWidget</Code> and{" "}
                  <Code>DRAFT_TASK_PHASES</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <Controls aria-label="Tasks variations">
              <ControlLabel>State</ControlLabel>
              {(Object.keys(taskStateLabels) as TasksWidgetState[]).map(
                (state) => (
                  <ToggleButton
                    key={state}
                    size="small"
                    isPressed={taskState === state}
                    onClick={() => setTaskState(state)}
                  >
                    {taskStateLabels[state]}
                  </ToggleButton>
                ),
              )}
            </Controls>
            <Preview>
              <TasksWidget
                tasks={[]}
                phase="Implementation"
                state={taskState}
                maxVisible={3}
                onStateChange={setTaskState}
                onViewAll={() => undefined}
              />
            </Preview>
          </Section>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Planned tasks (Draft)</SectionTitle>
                <SectionDescription>
                  Full-width Draft summary of how many tasks are planned for
                  each upcoming step. Selecting a step opens the Tasks side
                  panel with that status preselected.
                </SectionDescription>
                <Source>
                  Source: <Code>DraftTaskPlanWidget</Code> and{" "}
                  <Code>DRAFT_TASK_PHASES</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <Controls role="group" aria-label="Planned tasks variations">
              <ControlLabel>Variation</ControlLabel>
              {plannedTaskExamples.map((example, index) => (
                <ToggleButton
                  key={example.label}
                  size="small"
                  isPressed={plannedTaskExampleIndex === index}
                  onClick={() => setPlannedTaskExampleIndex(index)}
                >
                  {example.label}
                </ToggleButton>
              ))}
            </Controls>
            <Preview>
              <DraftTaskPlanWidget
                plannedPhases={plannedTaskExample.phases}
                onOpenTasks={() => undefined}
                onViewAll={() => undefined}
              />
            </Preview>
          </Section>

          <Section>
            <SectionHeader>
              <SectionCopy>
                <SectionTitle>Policy processing</SectionTitle>
                <SectionDescription>
                  Change-policy ingestion after upload. Compare the loading
                  state with wrong-document and processing-failure outcomes.
                </SectionDescription>
                <Source>
                  Source: <Code>PolicyProcessingPreview</Code>
                </Source>
              </SectionCopy>
            </SectionHeader>
            <Controls aria-label="Policy processing variations">
              <ControlLabel>State</ControlLabel>
              {(Object.keys(policyLabels) as PolicyProcessingState[]).map(
                (state) => (
                  <ToggleButton
                    key={state}
                    size="small"
                    isPressed={policyState === state}
                    onClick={() => setPolicyState(state)}
                  >
                    {policyLabels[state]}
                  </ToggleButton>
                ),
              )}
            </Controls>
            <PolicyPreview>
              <PolicyProcessingPreview state={policyState} />
            </PolicyPreview>
          </Section>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
