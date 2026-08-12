import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Button,
  Field,
  getColor,
  MD,
  Modal,
  Notification,
  Stepper,
  Tag,
  Textarea,
  ThemeProvider,
  ToastProvider,
  ToggleIconButton,
  useToast,
} from "@zendesk-ui/react-components";

const AISummaryIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g fill="currentColor">
      <path
        fillRule="evenodd"
        d="M1.334 5.833c0 .276.298.5.667.5h12c.368 0 .666-.224.666-.5s-.298-.5-.666-.5H2c-.369 0-.667.224-.667.5Zm0-4c0 .276.298.5.667.5h12c.368 0 .666-.224.666-.5s-.298-.5-.666-.5H2c-.369 0-.667.224-.667.5Zm0 8c0 .277.298.5.667.5h7.42c.44-.186.786-.548.95-1h-8.37c-.369 0-.667.224-.667.5Zm5.978 3.501c.133.288.335.546.607.74-.113.155-.333.26-.585.26H2.001c-.369 0-.667-.224-.667-.5s.298-.5.667-.5h5.31Zm4.89-4c-.06.354-.173.69-.33 1h1.164a3.492 3.492 0 0 1-.331-1h-.502Z"
        clipRule="evenodd"
      ></path>
      <path d="M12.231 9.09c.026-.262.41-.262.436 0a3.506 3.506 0 0 0 3.14 3.141c.263.026.263.41 0 .436a3.506 3.506 0 0 0-3.14 3.14c-.026.263-.41.263-.436 0a3.506 3.506 0 0 0-3.14-3.14c-.263-.026-.263-.41 0-.436a3.506 3.506 0 0 0 3.14-3.14Z"></path>
    </g>
  </svg>
);

import ChangeMetadata, { CHANGE_DESCRIPTION } from "./ChangeMetadata";
import { getStageTagStyle } from "../stageColors";
import ScheduleGate from "./ScheduleGate";
import LinkedResourcesPanel from "./LinkedResourcesPanel";
import SupplementalConversation from "./SupplementalConversation";
import StateTransitionControls from "./StateTransitionControls";
import AppsBar from "./AppsBar";
import CustomTasksPanel from "./CustomTasksPanel";
import ApprovalRequestPanel from "./ApprovalRequestPanel";
import ApprovalRequestsList, {
  type ApprovalDraft,
} from "./ApprovalRequestsList";
import { MOCK_APPROVALS } from "./approvalsData";
import OrchestratedWorkspace from "./OrchestratedWorkspace";
import type { AttachmentTileFile } from "./AttachmentTileGrid";
import { getScheduleConflict } from "../scheduleConflicts";
import { DRAFT_TASK_PHASES } from "./draftTaskPhases";
import { useVisionMode } from "../VisionModeContext";
import { useEapMode } from "../EapModeContext";
import RecommendationDetailsPanel from "./RecommendationDetailsPanel";
import AutomationRecommendationsCard from "./AutomationRecommendationsCard";
import AdaptiveExecutionBanner from "./AdaptiveExecutionBanner";
import AiFlowApprovalPortal from "../admin/AiFlowApprovalPortal";
import { getRecommendationsForContext, getRecommendationById } from "../../automation/recommendationEngine";
import { MOCK_ACTION_FLOWS } from "../../automation/mockData";

// Flora exposes these as compound subcomponents of Modal.
const ModalHeader = Modal.Header;
const ModalBody = Modal.Body;
const ModalFooter = Modal.Footer;
const ModalClose = Modal.Close;

export type Stage =
  | "Draft"
  | "Approvals"
  | "Scheduled"
  | "Implementation"
  | "Review"
  | "Closed";

// Display labels for the lifecycle stages. The Stage values above stay stable so
// existing logic keeps working; only the visible names change here.
export const STAGE_LABELS: Record<Stage, string> = {
  Draft: "Draft",
  Approvals: "Pending approval",
  Scheduled: "Scheduled",
  Implementation: "Implementation",
  Review: "Review",
  Closed: "Closed",
};

// Forward transitions that require confirmation after validation passes.
type SubmitAction = "submit" | "approve" | "begin" | "review";

const SUBMIT_STEPS: Record<
  SubmitAction,
  { label: string; body: string; target: Stage }
> = {
  submit: {
    label: "Submit for approval",
    body: "Once you submit this change for approval, you can't undo it.",
    target: "Approvals",
  },
  approve: {
    label: "Submit to scheduled",
    body: "Once you submit this change to scheduled, you can't undo it.",
    target: "Scheduled",
  },
  begin: {
    label: "Submit to implementation",
    body: "This change isn't scheduled to start yet. Once you submit it to implementation, you can't undo it.",
    target: "Implementation",
  },
  review: {
    label: "Submit to review",
    body: "Once you submit this change to review, you can't undo it.",
    target: "Review",
  },
};

export interface LinkedTicket {
  ticketNumber: string;
  status: "Open" | "Pending" | "Solved";
  assignee: {
    name: string;
  };
}

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  isAdHoc: boolean;
  stage?: Stage | null; // Optional - untagged tasks appear in "General tasks"
  completedAt?: Date;
  linkedTicket?: LinkedTicket;
}

export interface Comment {
  id: string;
  author: string;
  timestamp: Date;
  content: string;
  stage?: string;
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;

  /* Flora sizes icon-button glyphs at 20px; this page uses 16px Garden icons, so
     pin them to their native size. The doubled && outranks Flora's own rule. */
  && [data-garden-id="buttons.icon"] {
    width: 16px;
    height: 16px;
  }
`;

const ContentRow = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const RequiredIndicator = styled.span`
  margin-left: 4px;
`;

const MainArea = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

const StickyHeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  z-index: 10;
  background: white;
  flex-shrink: 0;
`;

const ConsolidatedHeader = styled.div`
  padding: 16px 20px 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const HeaderLeft = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const Title = styled.h2`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.default" })};
`;

const MetaInfo = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.subtle" })};
`;

const HeaderRight = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const CenterArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
`;

const ExecutionColumn = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: white;
  min-width: 0;
  position: relative;
`;

const IntelligenceColumn = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: white;
  border-left: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
  position: relative;
  z-index: 0;
`;

const Section = styled.div`
  border-bottom: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};

  &:last-child {
    border-bottom: none;
  }
`;

// Long-list variant for the Implementation card. Repeating the four verified
// playbook tasks keeps the prototype at 20 rows without inventing additional
// task names or workflow content.
const IMPLEMENTATION_TASKS = Array.from({ length: 20 }, (_, index) => {
  const task =
    DRAFT_TASK_PHASES.Implementation[
      index % DRAFT_TASK_PHASES.Implementation.length
    ];

  return {
    id: 10000 + index,
    title: task.title,
    description: task.description,
    completed: false,
    // The first occurrence of each playbook task is the planned task. Further
    // occurrences are independent rows in this long-list variant.
    isAdHoc: false,
    isAdditionalPlanned:
      index >= DRAFT_TASK_PHASES.Implementation.length,
    isAutomated: task.isAutomated,
    linkedTicket: task.linkedTicket,
    stage: "Implementation" as const,
  };
});

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    title: "Review security implications",
    description:
      "Assess OAuth 2.0 implementation for potential vulnerabilities.",
    completed: false,
    isAdHoc: false,
    stage: "Approvals",
  },
  {
    id: 2,
    title: "Obtain security team approval",
    description:
      "Security review completed. Ensure all authentication endpoints are properly secured and follow OAuth 2.0 standards.",
    completed: false,
    isAdHoc: false,
    stage: "Approvals",
  },
  {
    id: 3,
    title: "Schedule deployment window",
    description:
      "Coordinate with DevOps to schedule deployment during approved maintenance window. Confirm rollback procedures are in place.",
    completed: false,
    isAdHoc: false,
    stage: "Scheduled",
  },
  ...IMPLEMENTATION_TASKS,
  ...DRAFT_TASK_PHASES.Review.map((task, index) => ({
    id: 20000 + index,
    title: task.title,
    description: task.description,
    completed: false,
    isAdHoc: false,
    stage: "Review" as const,
  })),
  {
    id: 6,
    title: "Update runbook documentation",
    description:
      "Document any changes to authentication endpoints, token formats, or breaking changes for downstream consumers.",
    completed: false,
    isAdHoc: false,
    stage: null, // No stage - appears in "General tasks"
    linkedTicket: {
      ticketNumber: "#643",
      status: "Open",
      assignee: {
        name: "Chloe Jones",
      },
    },
  },
  {
    id: 7,
    title: "Notify stakeholders",
    description: "Send deployment notification to all affected teams.",
    completed: false,
    isAdHoc: false,
    stage: null, // No stage - cross-cutting concern
  },
  ...DRAFT_TASK_PHASES["Rolled back"].map((task, index) => ({
    id: 30000 + index,
    title: task.title,
    description: task.description,
    completed: false,
    isAdHoc: false,
    stage: null,
  })),
];

const DEFAULT_APPROVAL_SUBJECT = "Approval to proceed with this change";
const DEFAULT_APPROVAL_DESCRIPTION =
  "Review the change details, reason, impact, and risk assessment, then approve the change for scheduling.";

// Approvals are preselected by the playbook, so a Draft always starts with a
// populated approval request (shown on the details tab).
const DEFAULT_APPROVAL_DRAFT: ApprovalDraft = {
  approvers: [
    { name: "Security Team Review", isGroup: true },
    { name: "IT Director Approval", isGroup: false },
    { name: "CAB Review", isGroup: false },
  ],
  subject: DEFAULT_APPROVAL_SUBJECT,
  description: DEFAULT_APPROVAL_DESCRIPTION,
};

// The playbook can stage the approvers instead, so the second group is only
// asked once the first has signed off.
const DEFAULT_SEQUENTIAL_APPROVAL_DRAFT: ApprovalDraft = {
  approvers: DEFAULT_APPROVAL_DRAFT.approvers,
  steps: [
    { id: "step-1", approvers: DEFAULT_APPROVAL_DRAFT.approvers },
    {
      id: "step-2",
      approvers: [
        { name: "Infrastructure Team", isGroup: true },
        { name: "Line Manager", isGroup: false },
      ],
    },
  ],
  subject: DEFAULT_APPROVAL_SUBJECT,
  description: DEFAULT_APPROVAL_DESCRIPTION,
};

interface TicketViewProps {
  onBack?: () => void;
  title?: string;
  description?: string;
  changeId?: string;
  status?: Stage;
  initialApprovalDraft?: ApprovalDraft | null;
  plannedStart?: string;
  plannedEnd?: string;
  initialChangeReason?: string;
  initialChangeImpact?: string;
  initialPriority?: string;
  initialRiskLevel?: string;
  initialAttachments?: AttachmentTileFile[];
}

type PinnableSection = "Approvals" | "Tasks" | "Comments" | "Schedule";

export default function TicketView(props: TicketViewProps) {
  // Toasts render in a portal; keep them above the sticky footer controls.
  return (
    <ThemeProvider>
      <ToastProvider zIndex={100000}>
        <TicketViewBody {...props} />
      </ToastProvider>
    </ThemeProvider>
  );
}

function TicketViewBody({
  onBack,
  title,
  description,
  changeId,
  status,
  initialApprovalDraft = null,
  plannedStart = "2026-05-15T02:00",
  plannedEnd = "2026-05-15T04:00",
  initialChangeReason,
  initialChangeImpact,
  initialPriority,
  initialRiskLevel,
  initialAttachments,
}: TicketViewProps) {
  const { addToast } = useToast();
  const isVisionMode = useVisionMode();
  // EAP ships the Details cards as fixed summary rows: the reader can't pin or
  // unpin anything, so every section keeps the slot its stage gives it and the
  // side panels stay reachable from the dock.
  const isEapMode = useEapMode();
  const [currentStatus, setCurrentStatus] = useState<Stage>(
    status ?? "Approvals",
  );
  const stages: Stage[] = [
    "Draft",
    "Approvals",
    "Scheduled",
    "Implementation",
    "Review",
    "Closed",
  ];
  const currentStageIndex = stages.indexOf(currentStatus as Stage);
  const [selectedTab, setSelectedTab] = useState("details");
  // The stage's own panel is open from the first paint in EAP, so the dock
  // doesn't show for a frame before the effect below swaps it out. A rollback
  // can only happen later in the session, so it isn't a landing state.
  const eapOpensApprovals = isEapMode && currentStatus === "Approvals";
  const eapOpensTasks =
    isEapMode &&
    (currentStatus === "Implementation" || currentStatus === "Review");
  const [isChangeManagementOpen, setIsChangeManagementOpen] = useState(
    !eapOpensApprovals && !eapOpensTasks,
  );
  const [isTasksPanelOpen, setIsTasksPanelOpen] = useState(eapOpensTasks);
  const [isApprovalsPanelOpen, setIsApprovalsPanelOpen] =
    useState(eapOpensApprovals);
  const [isCommentsPanelOpen, setIsCommentsPanelOpen] = useState(false);
  const [isLinkedPanelOpen, setIsLinkedPanelOpen] = useState(false);
  // A section lives in one of two places, never both: pinned into the Details
  // tab, or in its side panel. Each stage lays the tab out for the work it
  // covers, so pinning is a choice about the stage the reader is on and the
  // next stage starts from its own defaults. The schedule is the exception to
  // the panel half: unpinned, it lives on as the Scheduled dates accordion in
  // the context column, which offers it back.
  const [pinOverrides, setPinOverrides] = useState<
    Partial<Record<PinnableSection, boolean>>
  >({});

  const setPinOverride = (section: PinnableSection, pinned: boolean) =>
    setPinOverrides((overrides) => ({ ...overrides, [section]: pinned }));
  // When a pinned widget was last asked to announce itself. The widget only
  // reacts to a request that just came in, so remounting it later — moving
  // between stages, say — doesn't replay the flash.
  const [approvalsHighlightAt, setApprovalsHighlightAt] = useState(0);
  const [tasksHighlightAt, setTasksHighlightAt] = useState(0);
  const [commentsHighlightAt, setCommentsHighlightAt] = useState(0);
  const [scheduleHighlightAt, setScheduleHighlightAt] = useState(0);
  // True when an approval was opened by drilling in from a comment — keeps the
  // Comments dock active and makes the approval panel's back return to comments.
  const [approvalFromComments, setApprovalFromComments] = useState(false);
  const [selectedApprovalId, setSelectedApprovalId] = useState<string | null>(
    null,
  );
  const [approvalDraft, setApprovalDraft] = useState<ApprovalDraft | null>(
    initialApprovalDraft ??
      (isVisionMode
        ? DEFAULT_SEQUENTIAL_APPROVAL_DRAFT
        : DEFAULT_APPROVAL_DRAFT),
  );
  const [showSummary, setShowSummary] = useState(false);
  const [selectedRecommendationId, setSelectedRecommendationId] = useState<string | null>(null);
  const [isRecommendationPanelOpen, setIsRecommendationPanelOpen] = useState(false);
  const [aiFlowApprovalOpen, setAiFlowApprovalOpen] = useState(false);
  const [automationToast, setAutomationToast] = useState<string | null>(null);
  const automationRecommendations = getRecommendationsForContext({
    stage: currentStatus,
    changeType: "Normal",
    hasDatabaseChange: changeId?.includes("DB"),
    hasPendingAiFlow: true,
  });
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const arePhaseTasksComplete = (phase: string) =>
    (DRAFT_TASK_PHASES[phase] ?? []).every((plannedTask) =>
      tasks.some(
        (task) => task.title === plannedTask.title && task.completed,
      ),
    );
  // Draft starts with an empty task list — the requester adds their own tasks,
  // which carry forward as the change moves through the next stages.
  const [draftTasks, setDraftTasks] = useState<Task[]>([]);
  // Review tasks remain open until the user completes them. A closed change
  // continues to render its task history as complete.
  const stageTasks =
    currentStatus === "Closed"
      ? tasks.map((task) => ({ ...task, completed: true }))
      : tasks;
  const [comments, setComments] = useState<Comment[]>([
    {
      id: "1",
      author: "Riley Green",
      timestamp: new Date("2026-05-15T10:30:00"),
      content:
        "Initial assessment looks good. Security team has been notified.",
      stage: "Approvals",
    },
    {
      id: "2",
      author: "Carol Davis",
      timestamp: new Date("2026-05-15T14:15:00"),
      content:
        "Approved from infrastructure perspective. We have capacity for this deployment.",
      stage: "Approvals",
    },
  ]);
  const [readCommentStages, setReadCommentStages] = useState<Set<string>>(
    new Set(),
  );
  const [visibleCommentMarkerStage, setVisibleCommentMarkerStage] = useState<
    string | null
  >(null);
  const [approvalUpdateRead, setApprovalUpdateRead] = useState(false);

  const showChangeManagementPanel = () => {
    setApprovalFromComments(false);
    setSelectedApprovalId(null);
    setIsTasksPanelOpen(false);
    setIsApprovalsPanelOpen(false);
    setIsCommentsPanelOpen(false);
    setIsLinkedPanelOpen(false);
    setIsChangeManagementOpen(true);
  };

  // Every stage lays the Details tab out for the work it covers, so arriving at
  // one hands the placing back to it and drops whatever was chosen at the stage
  // being left. Clearing here rather than in an effect keeps the two in the same
  // render, so the message reports the stage's own layout rather than the one
  // it's replacing.
  const goToStage = (stage: Stage) => {
    setCurrentStatus(stage);
    setPinOverrides({});
  };

  const handleToggleChangeManagement = () => {
    setApprovalFromComments(false);
    if (!isChangeManagementOpen) {
      setIsTasksPanelOpen(false);
      setIsApprovalsPanelOpen(false);
      setIsCommentsPanelOpen(false);
      setIsLinkedPanelOpen(false);
    }
    setIsChangeManagementOpen(!isChangeManagementOpen);
  };

  const handleToggleComments = () => {
    // Coming back from an approval opened via a comment returns to the comments list.
    if (approvalFromComments) {
      if (currentStatus === "Approvals") {
        setApprovalUpdateRead(true);
      }
      setReadCommentStages((readStages) => {
        const next = new Set(readStages);
        next.add(headerStatusLabel);
        return next;
      });
      setApprovalFromComments(false);
      setSelectedApprovalId(null);
      setIsApprovalsPanelOpen(false);
      setIsCommentsPanelOpen(true);
      return;
    }
    // Pinned into Details, the drawer can't open — point at the card instead.
    if (commentsArePinned) {
      setCommentsHighlightAt(Date.now());
      return;
    }
    if (!isCommentsPanelOpen) {
      setVisibleCommentMarkerStage(
        hasUnreadComments ? headerStatusLabel : null,
      );
      if (currentStatus === "Approvals") {
        setApprovalUpdateRead(true);
      }
      setReadCommentStages((readStages) => {
        const next = new Set(readStages);
        next.add(headerStatusLabel);
        return next;
      });
      setIsChangeManagementOpen(false);
      setIsTasksPanelOpen(false);
      setIsApprovalsPanelOpen(false);
      setIsLinkedPanelOpen(false);
    } else {
      setVisibleCommentMarkerStage(null);
    }
    setIsCommentsPanelOpen(!isCommentsPanelOpen);
  };

  // While a section is pinned into the Details tab its dock icon can't open a
  // panel, so it scrolls to the pinned widget and flashes it instead. Bumping
  // the counter is what the widget watches, so repeat clicks replay the flash.
  const handleToggleTasks = () => {
    setApprovalFromComments(false);
    if (tasksArePinned && !isEapMode) {
      setTasksHighlightAt(Date.now());
      return;
    }
    if (!isTasksPanelOpen) {
      setIsChangeManagementOpen(false);
      setIsApprovalsPanelOpen(false);
      setIsCommentsPanelOpen(false);
      setIsLinkedPanelOpen(false);
      setIsTasksPanelOpen(true);
      return;
    }
    setIsTasksPanelOpen(false);
  };

  const handleToggleApprovals = () => {
    setApprovalFromComments(false);
    if (currentStatus === "Approvals") {
      setApprovalUpdateRead(true);
    }
    if (approvalsArePinned && !isEapMode) {
      setApprovalsHighlightAt(Date.now());
      return;
    }
    if (!isApprovalsPanelOpen) {
      setIsChangeManagementOpen(false);
      setIsTasksPanelOpen(false);
      setIsCommentsPanelOpen(false);
      setIsLinkedPanelOpen(false);
      setIsApprovalsPanelOpen(true);
      return;
    }
    setIsApprovalsPanelOpen(false);
  };

  const [startRiskEdit, setStartRiskEdit] = useState(false);
  // Change description is shown (and editable in Draft) both in the details tab
  // and the Change information panel, so it's lifted here to stay in sync.
  const [descriptionValue, setDescriptionValue] = useState(
    description ?? CHANGE_DESCRIPTION,
  );
  // "" means the risk level hasn't been set yet. Shared between the Risk
  // assessment dock and the Details summary well. Drafts created from a playbook
  // arrive with a pre-selected risk level.
  const [riskLevel, setRiskLevel] = useState(initialRiskLevel || "Medium");
  // From Pending approvals onward the risk level must be set — default it to
  // Medium if the change advanced without one being chosen.
  const effectiveRiskLevel =
    currentStatus !== "Draft" && !riskLevel ? "Medium" : riskLevel;
  // Once the change is scheduled (or later) every approver has signed off.
  const stageApprovals =
    currentStatus === "Draft" || currentStatus === "Approvals"
      ? MOCK_APPROVALS
      : MOCK_APPROVALS.map((a) => ({ ...a, status: "approved" as const }));
  // Playbook-defined fields are editable in Draft and read-only afterwards.
  const [changeReason, setChangeReason] = useState(
    initialChangeReason?.trim() ||
      "Move the authentication service from OAuth 1.0 to OAuth 2.0 to meet current security standards and support modern client integrations.",
  );
  const [changeImpact, setChangeImpact] = useState(
    initialChangeImpact?.trim() ||
      "Sign-in and token refresh traffic will move to the OAuth 2.0 flow. API Gateway, Auth Service, and Load Balancer integrations may experience brief authentication errors during rollout.",
  );
  // Turns on required-field validation once the user tries to submit for approvals.
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // Cancellation flow: a canceled change keeps a reason that surfaces in the
  // workspace, and the footer switches to a reopen action.
  const [cancelReason, setCancelReason] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReasonInput, setCancelReasonInput] = useState("");
  const [cancelReasonError, setCancelReasonError] = useState(false);
  const isCanceled = cancelReason != null;

  // Rollback flow: mirrors cancellation. A rollback keeps a reason that surfaces
  // as a warning in the workspace, re-shows the tasks, and switches the footer
  // to the rollback actions.
  const [rollbackReason, setRollbackReason] = useState<string | null>(null);
  const [showRollbackModal, setShowRollbackModal] = useState(false);
  const [rollbackReasonInput, setRollbackReasonInput] = useState("");
  const [rollbackReasonError, setRollbackReasonError] = useState(false);

  const [closedAfterRollback, setClosedAfterRollback] = useState(false);
  // Every forward "Submit to …" step is irreversible, so it's gated behind a
  // confirmation modal (shown only after any validation passes).
  const [pendingSubmit, setPendingSubmit] = useState<SubmitAction | null>(null);
  const isRolledBack = rollbackReason != null && !isCanceled;
  const completedTaskPhases = isRolledBack
    ? currentStatus === "Review"
      ? ["Implementation", "Review"]
      : ["Implementation"]
    : currentStatus === "Closed"
      ? ["Implementation", "Review"]
      : currentStatus === "Review"
        ? ["Implementation"]
        : [];

  // Label shown in the header status tag, reflecting rollback states.
  const headerStatusLabel = isCanceled
    ? "Canceled"
    : closedAfterRollback
      ? "Canceled"
      : isRolledBack
        ? "Rolled back"
        : STAGE_LABELS[currentStatus];
  const hasUnreadComments =
    currentStatus !== "Draft" &&
    currentStatus !== "Closed" &&
    !isCanceled &&
    !closedAfterRollback &&
    (currentStatus === "Approvals"
      ? !approvalUpdateRead
      : !readCommentStages.has(headerStatusLabel));
  const hasUnreadApprovalUpdate =
    currentStatus === "Approvals" && !isCanceled && !approvalUpdateRead;

  // Either section can be pinned at any stage — the stage only decides whether
  // it lands in the slot designed for it or in the ad-hoc slot under the
  // divider. A terminal change has no Details cards to pin into.
  const canPinSections = !isCanceled && !(closedAfterRollback && isRolledBack);
  const canUserPin = canPinSections && !isEapMode;
  const approvalsPinByDefault =
    canPinSections &&
    (currentStatus === "Approvals" ||
      (currentStatus === "Draft" && approvalDraft != null));
  const tasksPinByDefault =
    canPinSections &&
    currentStatus !== "Scheduled" &&
    // Outside EAP the Draft tasks card carries the plan for the steps ahead, so
    // it belongs in the review before submitting rather than off in a panel.
    ((!isEapMode && currentStatus === "Draft") ||
      currentStatus === "Implementation" ||
      currentStatus === "Review" ||
      isRolledBack);
  // Without pinning there's nothing to override: EAP shows each section wherever
  // its stage puts it, and keeps the conversation in its drawer.
  const approvalsArePinned =
    canPinSections &&
    (isEapMode
      ? approvalsPinByDefault
      : (pinOverrides.Approvals ?? approvalsPinByDefault));
  const tasksArePinned =
    canPinSections &&
    (isEapMode
      ? tasksPinByDefault
      : (pinOverrides.Tasks ?? tasksPinByDefault));
  const commentsArePinned =
    !isEapMode && canPinSections && (pinOverrides.Comments ?? false);
  // The stages that give the schedule a slot of their own: Scheduled shows the
  // timeline full width, and a rollback pairs it with linked resources. It
  // stays pinned there until the requester says otherwise; anywhere else it
  // starts unpinned and the Scheduled dates accordion offers it.
  const scheduleHasStageSlot =
    (currentStatus === "Scheduled" ||
      currentStatus === "Implementation" ||
      currentStatus === "Review" ||
      isRolledBack) &&
    (currentStatus === "Scheduled" ||
      (currentStatus !== "Implementation" && currentStatus !== "Review"));
  const schedulePinByDefault = canPinSections && scheduleHasStageSlot;
  const scheduleIsPinned =
    canPinSections &&
    (isEapMode
      ? schedulePinByDefault
      : (pinOverrides.Schedule ?? schedulePinByDefault));
  // Draft and Pending approval work from the requester's own task list; later
  // stages work the playbook's tasks for the current phase.
  const usesDraftTasks =
    currentStatus === "Draft" || currentStatus === "Approvals";

  // EAP opens the panel its stage is about: approvals while the change waits on
  // approvers, tasks while it's being carried out or rolled back. Each stage
  // starts from this default, so closing the panel holds until the change moves
  // on. A terminal change opens nothing — there's no work left to show.
  useEffect(() => {
    // Fast Refresh preserves the four-row task state that existed before the
    // long-list variant was introduced. Fill in its additional rows in place
    // so an already-open Implementation view updates to 20 tasks too.
    if (currentStatus === "Implementation") {
      setTasks((currentTasks) => {
        const variantTasksById = new Map(
          IMPLEMENTATION_TASKS.map((task) => [task.id, task]),
        );
        const normalizedTasks = currentTasks.map((task) => {
          const variantTask = variantTasksById.get(task.id);

          return variantTask
            ? { ...variantTask, completed: task.completed }
            : task;
        });
        const currentIds = new Set(currentTasks.map((task) => task.id));
        const missingTasks = IMPLEMENTATION_TASKS.filter(
          (task) => !currentIds.has(task.id),
        );

        return [...normalizedTasks, ...missingTasks];
      });
    }

    if (!isEapMode || isCanceled || closedAfterRollback) return;
    const stageOpensApprovals = currentStatus === "Approvals";
    const stageOpensTasks =
      currentStatus === "Implementation" ||
      currentStatus === "Review" ||
      isRolledBack;
    if (!stageOpensApprovals && !stageOpensTasks) return;
    setApprovalFromComments(false);
    setSelectedApprovalId(null);
    setIsChangeManagementOpen(false);
    setIsCommentsPanelOpen(false);
    setIsLinkedPanelOpen(false);
    setIsApprovalsPanelOpen(stageOpensApprovals);
    setIsTasksPanelOpen(stageOpensTasks);
  }, [
    isEapMode,
    currentStatus,
    isRolledBack,
    isCanceled,
    closedAfterRollback,
  ]);

  const handleConfirmCancel = () => {
    const reason = cancelReasonInput.trim();
    if (!reason) {
      setCancelReasonError(true);
      return;
    }
    setCancelReason(reason);
    setShowCancelModal(false);
    showChangeManagementPanel();
  };

  const handleConfirmRollback = () => {
    const reason = rollbackReasonInput.trim();
    if (!reason) {
      setRollbackReasonError(true);
      return;
    }
    setRollbackReason(reason);
    setShowRollbackModal(false);
    showChangeManagementPanel();
  };

  const handleConfirmSubmit = () => {
    if (!pendingSubmit) return;
    if (pendingSubmit === "submit") setSubmitAttempted(false);
    const targetStatus = SUBMIT_STEPS[pendingSubmit].target;
    if (targetStatus === "Approvals") {
      setApprovalUpdateRead(false);
    }
    goToStage(targetStatus);
    setPendingSubmit(null);
    showChangeManagementPanel();
  };

  const handleTransition = (action: string) => {
    if (action === "cancel-request") {
      setCancelReasonInput("");
      setCancelReasonError(false);
      setShowCancelModal(true);
      return;
    }

    if (action === "reopen") {
      setCancelReason(null);
      setRollbackReason(null);
      setClosedAfterRollback(false);
      showChangeManagementPanel();
      return;
    }

    if (action === "rollback") {
      setRollbackReasonInput("");
      setRollbackReasonError(false);
      setShowRollbackModal(true);
      return;
    }

    // A rollback can only be finalized after every rollback task is complete.
    if (action === "close") {
      if (!arePhaseTasksComplete("Rolled back")) {
        addToast(
          ({ close }) => (
            <Notification type="error" style={{ maxWidth: 380 }}>
              <Notification.Title>
                Change request couldn't be canceled
              </Notification.Title>
              <Notification.Paragraph>
                Complete all rollback tasks before canceling the change request.
              </Notification.Paragraph>
              <Notification.Close aria-label="Close" onClick={close} />
            </Notification>
          ),
          { placement: "top-end" },
        );
        return;
      }

      setClosedAfterRollback(true);
      showChangeManagementPanel();
      return;
    }

    // Review → Closed: close immediately once validation passes.
    if (action === "complete") {
      const allTasksDone = arePhaseTasksComplete("Review");

      if (allTasksDone) {
        goToStage("Closed");
        showChangeManagementPanel();
        return;
      }

      addToast(
        ({ close }) => (
          <Notification type="error" style={{ maxWidth: 380 }}>
            <Notification.Title>
              Change request couldn't be closed
            </Notification.Title>
            <Notification.Paragraph>
              Complete all tasks before closing the change request.
            </Notification.Paragraph>
            <Notification.Close aria-label="Close" onClick={close} />
          </Notification>
        ),
        { placement: "top-end" },
      );
      return;
    }

    if (action === "submit") {
      setSubmitAttempted(true);

      const isReadyForApprovals =
        changeReason.trim() !== "" &&
        changeImpact.trim() !== "" &&
        riskLevel !== "" &&
        approvalDraft != null;

      if (isReadyForApprovals) {
        setPendingSubmit("submit");
        return;
      }

      addToast(
        ({ close }) => (
          <Notification type="error" style={{ maxWidth: 380 }}>
            <Notification.Title>
              Change request couldn't be submitted for approval
            </Notification.Title>
            <Notification.Paragraph>
              Complete the required fields before submitting for approval.
            </Notification.Paragraph>
            <Notification.Close aria-label="Close" onClick={close} />
          </Notification>
        ),
        { placement: "top-end" },
      );
      return;
    }

    // Scheduled → Implementation: require a valid, conflict-free schedule.
    if (action === "begin") {
      const hasSchedule =
        scheduleData.plannedStart.trim() !== "" &&
        scheduleData.plannedEnd.trim() !== "";

      if (hasSchedule && !scheduleConflict) {
        // No confirmation modal for this step — go straight to implementation.
        goToStage("Implementation");
        showChangeManagementPanel();
        return;
      }

      addToast(
        ({ close }) => (
          <Notification type="error" style={{ maxWidth: 380 }}>
            <Notification.Title>
              Change request couldn't be submitted to implementation
            </Notification.Title>
            <Notification.Paragraph>
              {scheduleConflict
                ? "Resolve the scheduling conflict before starting implementation."
                : "Set a planned start and end before starting implementation."}
            </Notification.Paragraph>
            <Notification.Close aria-label="Close" onClick={close} />
          </Notification>
        ),
        { placement: "top-end" },
      );
      return;
    }

    // Implementation → Review: require every task completed.
    if (action === "review") {
      const allTasksDone = arePhaseTasksComplete("Implementation");

      if (allTasksDone) {
        setPendingSubmit("review");
        return;
      }

      addToast(
        ({ close }) => (
          <Notification type="error" style={{ maxWidth: 380 }}>
            <Notification.Title>
              Change request couldn't be submitted to review
            </Notification.Title>
            <Notification.Paragraph>
              Complete all tasks before submitting for review.
            </Notification.Paragraph>
            <Notification.Close aria-label="Close" onClick={close} />
          </Notification>
        ),
        { placement: "top-end" },
      );
      return;
    }

    // Promote to Scheduled — only once every approver has approved.
    if (action === "approve") {
      const allApproved = MOCK_APPROVALS.every((a) => a.status === "approved");

      if (allApproved) {
        setPendingSubmit("approve");
        return;
      }

      addToast(
        ({ close }) => (
          <Notification type="error" style={{ maxWidth: 380 }}>
            <Notification.Title>
              Change request couldn't be submitted to scheduled
            </Notification.Title>
            <Notification.Paragraph>
              All approvers must approve before this change can be submitted to
              the next step.
            </Notification.Paragraph>
            <Notification.Close aria-label="Close" onClick={close} />
          </Notification>
        ),
        { placement: "top-end" },
      );
    }
  };
  const [startScheduleEdit, setStartScheduleEdit] = useState(false);
  // The requester's planned start/end from the creation wizard (or the saved
  // schedule after editing here) — shared between the side panel and the
  // Details tab so both always show the same schedule and conflict status.
  const [scheduleData, setScheduleData] = useState({ plannedStart, plannedEnd });
  const scheduleConflict = getScheduleConflict(
    scheduleData.plannedStart,
    scheduleData.plannedEnd,
  );

  const handleOpenTasksPanel = () => {
    if (isChangeManagementOpen) {
      setIsChangeManagementOpen(false);
    }
    if (isApprovalsPanelOpen) {
      setIsApprovalsPanelOpen(false);
    }
    if (isCommentsPanelOpen) {
      setIsCommentsPanelOpen(false);
    }
    if (isLinkedPanelOpen) {
      setIsLinkedPanelOpen(false);
    }
    setIsTasksPanelOpen(true);
  };

  const handleOpenApprovalsPanel = () => {
    if (currentStatus === "Approvals") {
      setApprovalUpdateRead(true);
    }
    setIsChangeManagementOpen(false);
    setIsTasksPanelOpen(false);
    setIsCommentsPanelOpen(false);
    setIsLinkedPanelOpen(false);
    setSelectedApprovalId(null);
    setIsApprovalsPanelOpen(true);
  };

  const handleOpenLinkedPanel = () => {
    setIsChangeManagementOpen(false);
    setIsTasksPanelOpen(false);
    setIsApprovalsPanelOpen(false);
    setIsCommentsPanelOpen(false);
    setIsLinkedPanelOpen(true);
  };

  // Pinning moves a section into the Details tab and closes its side panel;
  // unpinning does the reverse, so only one of the two is ever on screen.
  // Pinning can drop the card below the fold, so point at where it landed.
  const handlePinTasks = () => {
    setPinOverride("Tasks", true);
    setIsTasksPanelOpen(false);
    setTasksHighlightAt(Date.now());
  };

  const handleUnpinTasks = () => {
    setPinOverride("Tasks", false);
    handleOpenTasksPanel();
  };

  // The schedule has no panel to open in its place — the Scheduled dates
  // accordion is always in the context column, so unpinning just lets it go.
  const handlePinSchedule = () => {
    setPinOverride("Schedule", true);
    setScheduleHighlightAt(Date.now());
  };

  const handleUnpinSchedule = () => setPinOverride("Schedule", false);

  // Pinned, the schedule has no drawer to open — point at the card instead,
  // the same way the other pinned apps behave.
  const handleShowSchedule = () => setScheduleHighlightAt(Date.now());

  const handlePinApprovals = () => {
    setPinOverride("Approvals", true);
    setIsApprovalsPanelOpen(false);
    setApprovalsHighlightAt(Date.now());
  };

  const handleUnpinApprovals = () => {
    setPinOverride("Approvals", false);
    handleOpenApprovalsPanel();
  };

  const handlePinComments = () => {
    setPinOverride("Comments", true);
    setIsCommentsPanelOpen(false);
    setCommentsHighlightAt(Date.now());
  };

  const handleUnpinComments = () => {
    setPinOverride("Comments", false);
    setIsChangeManagementOpen(false);
    setIsTasksPanelOpen(false);
    setIsApprovalsPanelOpen(false);
    setIsLinkedPanelOpen(false);
    setIsCommentsPanelOpen(true);
  };

  const handleToggleLinkedPanel = () =>
    isLinkedPanelOpen ? setIsLinkedPanelOpen(false) : handleOpenLinkedPanel();

  // Risk lives in the Change Management dock — open it and jump into edit mode.
  const handleOpenRisk = () => {
    setIsTasksPanelOpen(false);
    setIsApprovalsPanelOpen(false);
    setIsCommentsPanelOpen(false);
    setIsLinkedPanelOpen(false);
    setIsChangeManagementOpen(true);
    setStartRiskEdit(true);
  };

  // Schedule date lives in the Change Management dock too.
  const handleOpenSchedule = () => {
    setIsTasksPanelOpen(false);
    setIsApprovalsPanelOpen(false);
    setIsCommentsPanelOpen(false);
    setIsLinkedPanelOpen(false);
    setIsChangeManagementOpen(true);
    setStartScheduleEdit(true);
  };

  return (
    <Container>
      <AdaptiveExecutionBanner
        stage={currentStatus}
        onApplyBranch={() => setAutomationToast("Adaptive branch applied — task list updated")}
      />
      {automationToast && (
        <Notification type="success" style={{ margin: 0, borderRadius: 0 }}>
          {automationToast}
        </Notification>
      )}
      <ContentRow>
        <MainArea>
          {/* Main Content Area */}
          <MainContent>
            <CenterArea>
              {/* ORCHESTRATED WORKSPACE - Tabbed layout with Details, Validation, Timeline */}
              <OrchestratedWorkspace
                headerContent={
                  <StickyHeaderWrapper>
                    <ConsolidatedHeader>
                      <HeaderLeft>
                        <Title>
                          {title ?? "Auth Service Upgrade - Q2 2026"}
                        </Title>
                        <MetaInfo>
                          <span>{changeId ?? "CHG-1234"}</span>
                          <Tag
                            style={getStageTagStyle(headerStatusLabel)}
                            size="medium"
                          >
                            <span>{headerStatusLabel}</span>
                          </Tag>
                        </MetaInfo>
                      </HeaderLeft>
                      <HeaderRight>
                        <ToggleIconButton
                          aria-label={
                            showSummary
                              ? "Hide ticket summary"
                              : "Show ticket summary"
                          }
                          size="small"
                          isPressed={showSummary}
                          onClick={() => setShowSummary(!showSummary)}
                          isPill={false}
                        >
                          <AISummaryIcon />
                        </ToggleIconButton>
                      </HeaderRight>
                    </ConsolidatedHeader>
                  </StickyHeaderWrapper>
                }
                changeId={changeId ?? "CHG-1234"}
                initialAttachments={initialAttachments}
                currentStage={currentStatus as Stage}
                stages={stages}
                cancelReason={cancelReason}
                rollbackReason={rollbackReason}
                closedAfterRollback={closedAfterRollback}
                comments={comments}
                selectedTab={selectedTab}
                setSelectedTab={setSelectedTab}
                showSummary={showSummary}
                onToggleSummary={() => setShowSummary(!showSummary)}
                onSelectApproval={(approvalId) => {
                  if (currentStatus === "Approvals") {
                    setApprovalUpdateRead(true);
                  }
                  setSelectedApprovalId(approvalId);
                  // While pinned the approval drills in inside the Details
                  // widget, so no side panel is involved.
                  if (approvalsArePinned && !isEapMode) {
                    return;
                  }
                  if (isChangeManagementOpen) {
                    setIsChangeManagementOpen(false);
                  }
                  if (isTasksPanelOpen) {
                    setIsTasksPanelOpen(false);
                  }
                  if (isLinkedPanelOpen) {
                    setIsLinkedPanelOpen(false);
                  }
                  // Open the approval in the same side panel — don't stack it
                  // next to the comments panel.
                  if (isCommentsPanelOpen) {
                    setIsCommentsPanelOpen(false);
                  }
                  setIsApprovalsPanelOpen(true);
                }}
                onViewApprovalFromComment={(approvalId) => {
                  if (currentStatus === "Approvals") {
                    setApprovalUpdateRead(true);
                  }
                  setIsChangeManagementOpen(false);
                  setIsTasksPanelOpen(false);
                  setIsLinkedPanelOpen(false);
                  setIsCommentsPanelOpen(false);
                  setSelectedApprovalId(approvalId);
                  setApprovalFromComments(true);
                  setIsApprovalsPanelOpen(true);
                }}
                isApprovalsPinned={approvalsArePinned}
                onUnpinApprovals={
                  isEapMode ? undefined : handleUnpinApprovals
                }
                isSchedulePinned={scheduleIsPinned}
                schedulePinByDefault={schedulePinByDefault}
                onUnpinSchedule={isEapMode ? undefined : handleUnpinSchedule}
                scheduleHighlightAt={scheduleHighlightAt}
                onScheduleChange={setScheduleData}
                isCommentsPinned={commentsArePinned}
                onPinComments={isEapMode ? undefined : handlePinComments}
                onUnpinComments={isEapMode ? undefined : handleUnpinComments}
                commentsHighlightAt={commentsHighlightAt}
                onOpenApprovals={handleOpenApprovalsPanel}
                onToggleApprovals={handleToggleApprovals}
                isApprovalsPanelOpen={isApprovalsPanelOpen}
                approvalsPinByDefault={approvalsPinByDefault}
                tasksPinByDefault={tasksPinByDefault}
                approvalsHighlightAt={approvalsHighlightAt}
                tasksHighlightAt={tasksHighlightAt}
                selectedApprovalId={selectedApprovalId}
                onCloseApproval={() => setSelectedApprovalId(null)}
                isTasksPinned={tasksArePinned}
                pinnedTasksSlot={
                  tasksArePinned ? (
                    <CustomTasksPanel
                      inline
                      currentStage={
                        isRolledBack ? "Rolled back" : currentStatus
                      }
                      completedTaskPhases={completedTaskPhases}
                      tasks={usesDraftTasks ? draftTasks : stageTasks}
                      setTasks={usesDraftTasks ? setDraftTasks : setTasks}
                      readOnly={isCanceled}
                      summaryOnly={isEapMode}
                      onShowAll={handleToggleTasks}
                      isShowingAll={isTasksPanelOpen}
                      onUnpin={isEapMode ? undefined : handleUnpinTasks}
                    />
                  ) : null
                }
                onOpenRisk={handleOpenRisk}
                onOpenSchedule={handleOpenSchedule}
                onOpenLinkedResources={handleToggleLinkedPanel}
                isLinkedPanelOpen={isLinkedPanelOpen}
                onStageSelect={(stage) => {
                  if (
                    stage === "Approvals" &&
                    currentStatus !== "Approvals"
                  ) {
                    setApprovalUpdateRead(false);
                  }
                  goToStage(stage);
                  showChangeManagementPanel();
                }}
                approvalDraft={approvalDraft}
                onSaveApprovalDraft={setApprovalDraft}
                plannedStart={scheduleData.plannedStart}
                plannedEnd={scheduleData.plannedEnd}
                hasScheduleConflict={!!scheduleConflict}
                scheduleConflictName={scheduleConflict?.name}
                riskLevel={effectiveRiskLevel}
                onRiskLevelChange={setRiskLevel}
                description={descriptionValue}
                onDescriptionChange={setDescriptionValue}
                submitAttempted={submitAttempted}
                changeReason={changeReason}
                onChangeReasonChange={setChangeReason}
                changeImpact={changeImpact}
                onChangeImpactChange={setChangeImpact}
                isCommentsOpen={isCommentsPanelOpen}
                showUnreadCommentMarker={
                  isCommentsPanelOpen &&
                  visibleCommentMarkerStage === headerStatusLabel
                }
              />
            </CenterArea>

            {/* Tasks Panel — hidden while the section is pinned into Details.
            In EAP the Details card is only a summary, so the panel still opens
            over it. */}
            {(isEapMode || !tasksArePinned) && isTasksPanelOpen && (
              <CustomTasksPanel
                currentStage={isRolledBack ? "Rolled back" : currentStatus}
                completedTaskPhases={completedTaskPhases}
                tasks={usesDraftTasks ? draftTasks : stageTasks}
                setTasks={usesDraftTasks ? setDraftTasks : setTasks}
                readOnly={isCanceled}
                canPin={canUserPin}
                onPin={handlePinTasks}
              />
            )}

            {/* Approvals Panel — hidden while the section is pinned into Details */}
            {(isEapMode || !approvalsArePinned) &&
              isApprovalsPanelOpen &&
              (selectedApprovalId ? (
                <ApprovalRequestPanel
                  onClose={() => {
                    if (approvalFromComments) {
                      setApprovalFromComments(false);
                      setSelectedApprovalId(null);
                      setIsApprovalsPanelOpen(false);
                      setIsCommentsPanelOpen(true);
                    } else {
                      setSelectedApprovalId(null);
                    }
                  }}
                  approvalId={selectedApprovalId}
                  backLabel={approvalFromComments ? "Comments" : undefined}
                  forceApproved={
                    currentStatus !== "Draft" && currentStatus !== "Approvals"
                  }
                />
              ) : (
                <ApprovalRequestsList
                  onSelectApproval={(id) => setSelectedApprovalId(id)}
                  isDraft={currentStatus === "Draft" && !isCanceled}
                  savedDraft={approvalDraft}
                  onSaveDraft={setApprovalDraft}
                  approvals={stageApprovals}
                  canWithdraw={!isCanceled && currentStatus === "Approvals"}
                  canPin={canUserPin}
                  onPin={handlePinApprovals}
                />
              ))}

          </MainContent>
        </MainArea>

        {/* CONTEXT PANEL (Intelligence Column) - extends to top */}
        {isChangeManagementOpen && (
          <IntelligenceColumn>
            {/* Change Metadata - Basic Info, People, Impact */}
            <Section>
              <ChangeMetadata
                title={title}
                description={descriptionValue}
                priority={initialPriority}
                readOnly={currentStatus !== "Draft" || isCanceled}
              />
            </Section>

            {/* Schedule Gate */}
            <Section>
              <ScheduleGate
                plannedStart={scheduleData.plannedStart}
                plannedEnd={scheduleData.plannedEnd}
                hasConflict={!!scheduleConflict}
                conflictName={scheduleConflict?.name}
                onSave={(start, end) =>
                  setScheduleData({ plannedStart: start, plannedEnd: end })
                }
                startEditing={startScheduleEdit}
                onEditStarted={() => setStartScheduleEdit(false)}
                readOnly={currentStatus !== "Draft" || isCanceled}
                canPin={canUserPin && !scheduleIsPinned}
                onPin={handlePinSchedule}
                isPinned={!isEapMode && scheduleIsPinned}
                onHighlightPinned={() => setScheduleHighlightAt(Date.now())}
              />
            </Section>

            <Section>
              <AutomationRecommendationsCard
                recommendations={automationRecommendations}
                onSelect={(id) => {
                  setSelectedRecommendationId(id);
                  setIsRecommendationPanelOpen(true);
                  if (id === "rec-ai-deploy") setAiFlowApprovalOpen(true);
                }}
                onRunAutomation={() => {
                  setAutomationToast("Automation started — simulating flowstate execution");
                  setTimeout(() => setAutomationToast(null), 4000);
                }}
              />
            </Section>
          </IntelligenceColumn>
        )}

        {isRecommendationPanelOpen && selectedRecommendationId && (
          <RecommendationDetailsPanel
            recommendation={
              getRecommendationById(selectedRecommendationId) ??
              automationRecommendations[0]
            }
            onClose={() => {
              setIsRecommendationPanelOpen(false);
              setSelectedRecommendationId(null);
            }}
            onApproveAiFlow={
              selectedRecommendationId === "rec-ai-deploy"
                ? () => setAiFlowApprovalOpen(true)
                : undefined
            }
          />
        )}

        {aiFlowApprovalOpen && (
          <AiFlowApprovalPortal
            flow={MOCK_ACTION_FLOWS.find((f) => f.id === "flow-ai-deploy")!}
            isOpen
            onClose={() => setAiFlowApprovalOpen(false)}
            onApprove={() => {
              setAiFlowApprovalOpen(false);
              setAutomationToast("AI flow approved and published");
              setTimeout(() => setAutomationToast(null), 4000);
            }}
            onReject={() => setAiFlowApprovalOpen(false)}
          />
        )}

        {/* Linked Resources Panel */}
        {isLinkedPanelOpen && (
          <LinkedResourcesPanel
            isDraft={
              currentStatus === "Draft" || currentStatus === "Approvals"
            }
            readOnly={isCanceled}
          />
        )}

        {/* Apps Dock on far right - extends to top */}
        <AppsBar
          isChangeManagementOpen={isChangeManagementOpen}
          onToggleChangeManagement={handleToggleChangeManagement}
          isCommentsOpen={isCommentsPanelOpen || approvalFromComments}
          onToggleComments={handleToggleComments}
          isTasksPanelOpen={isTasksPanelOpen}
          onToggleTasks={handleToggleTasks}
          isApprovalsPanelOpen={isApprovalsPanelOpen && !approvalFromComments}
          onToggleApprovals={handleToggleApprovals}
          hasCommentsUpdate={hasUnreadComments}
          hasApprovalsUpdate={hasUnreadApprovalUpdate}
          isApprovalsPinned={!isEapMode && approvalsArePinned}
          isTasksPinned={!isEapMode && tasksArePinned}
          isCommentsPinned={!isEapMode && commentsArePinned}
          isSchedulePinned={!isEapMode && scheduleIsPinned}
          onShowSchedule={handleShowSchedule}
        />
      </ContentRow>

      {/* Bottom: State Transition Controls */}
      <StateTransitionControls
        status={
          isCanceled
            ? "Cancelled"
            : closedAfterRollback
              ? "Closed"
              : isRolledBack
                ? "Rollback"
                : currentStatus
        }
        onTransition={handleTransition}
      />

      {showCancelModal && (
        <Modal onClose={() => setShowCancelModal(false)}>
          <ModalHeader isDanger>
            Cancel change request
            <ModalClose aria-label="Close modal" />
          </ModalHeader>
          <ModalBody>
            <MD style={{ marginBottom: 16 }}>
              Canceling stops all remaining work on this change.
            </MD>
            <Field>
              <Field.Label>
                Reason for canceling
                <RequiredIndicator aria-hidden="true">
                  * (required)
                </RequiredIndicator>
              </Field.Label>
              <Textarea
                value={cancelReasonInput}
                rows={4}
                required
                aria-required="true"
                validation={cancelReasonError ? "error" : undefined}
                onChange={(e) => {
                  setCancelReasonInput(e.target.value);
                  if (cancelReasonError) setCancelReasonError(false);
                }}
              />
              {cancelReasonError && (
                <Field.Message validation="error">
                  Enter a reason for canceling
                </Field.Message>
              )}
            </Field>
          </ModalBody>
          <ModalFooter
            style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}
          >
            <Button isBasic onClick={() => setShowCancelModal(false)}>
              Cancel
            </Button>
            <Button isPrimary isDanger onClick={handleConfirmCancel}>
              Cancel change request
            </Button>
          </ModalFooter>
        </Modal>
      )}

      {showRollbackModal && (
        <Modal onClose={() => setShowRollbackModal(false)}>
          <ModalHeader isDanger>
            Roll back this change
            <ModalClose aria-label="Close modal" />
          </ModalHeader>
          <ModalBody>
            <MD style={{ marginBottom: 16 }}>
              Revert this change to its last stable state and reopen its tasks.
            </MD>
            <Field>
              <Field.Label>
                Reason for rolling back
                <RequiredIndicator aria-hidden="true">
                  * (required)
                </RequiredIndicator>
              </Field.Label>
              <Textarea
                value={rollbackReasonInput}
                rows={4}
                required
                aria-required="true"
                validation={rollbackReasonError ? "error" : undefined}
                onChange={(e) => {
                  setRollbackReasonInput(e.target.value);
                  if (rollbackReasonError) setRollbackReasonError(false);
                }}
              />
              {rollbackReasonError && (
                <Field.Message validation="error">
                  Enter a reason for rolling back
                </Field.Message>
              )}
            </Field>
          </ModalBody>
          <ModalFooter
            style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}
          >
            <Button isBasic onClick={() => setShowRollbackModal(false)}>
              Cancel
            </Button>
            <Button isPrimary isDanger onClick={handleConfirmRollback}>
              Roll back
            </Button>
          </ModalFooter>
        </Modal>
      )}

      {pendingSubmit && (
        <Modal onClose={() => setPendingSubmit(null)}>
          <ModalHeader>
            {SUBMIT_STEPS[pendingSubmit].label}
            <ModalClose aria-label="Close modal" />
          </ModalHeader>
          <ModalBody>{SUBMIT_STEPS[pendingSubmit].body}</ModalBody>
          <ModalFooter
            style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}
          >
            <Button isBasic onClick={() => setPendingSubmit(null)}>
              Cancel
            </Button>
            <Button isPrimary onClick={handleConfirmSubmit}>
              {SUBMIT_STEPS[pendingSubmit].label}
            </Button>
          </ModalFooter>
        </Modal>
      )}
      </Container>
  );
}
