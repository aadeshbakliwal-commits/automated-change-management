import { useState } from "react";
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
import { getStageTagColors } from "../stageColors";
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
import { getScheduleConflict } from "../scheduleConflicts";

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

// Forward "Submit to …" transitions. Each moves the change one stage on and
// can't be undone, so it's confirmed first — after any validation passes. The
// label doubles as the modal title and the confirm button.
type SubmitAction = "submit" | "approve" | "begin" | "review" | "complete";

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
  complete: {
    label: "Submit to close",
    body: "Once you close this change, you can't make further changes or roll it back.",
    target: "Closed",
  },
};

export interface LinkedTicket {
  ticketNumber: string;
  status: "Open" | "Pending" | "Solved";
  assignee: {
    name: string;
    avatarUrl: string;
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
  avatarUrl?: string;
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
  {
    id: 4,
    title: "Complete pre-deployment testing",
    description:
      "Verify all test cases pass in staging environment including unit tests, integration tests, and end-to-end authentication flows.",
    completed: false,
    isAdHoc: false,
    stage: "Implementation",
  },
  {
    id: 5,
    title: "Deploy API changes to staging",
    description:
      "Deploy updated authentication API endpoints to staging environment for final validation before production rollout.",
    completed: false,
    isAdHoc: false,
    stage: "Implementation",
    linkedTicket: {
      ticketNumber: "#702",
      status: "Pending",
      assignee: {
        name: "Sam Rodriguez",
        avatarUrl: "https://i.pravatar.cc/24?u=sam",
      },
    },
  },
  {
    id: 8,
    title: "Deploy to production",
    description: "Execute deployment runbook and monitor for errors.",
    completed: false,
    isAdHoc: false,
    stage: "Implementation",
  },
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
        avatarUrl: "https://i.pravatar.cc/24?u=chloe",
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
];

// Approvals are preselected by the playbook, so a Draft always starts with a
// populated approval request (shown on the details tab).
const DEFAULT_APPROVAL_DRAFT: ApprovalDraft = {
  approvers: [
    { name: "Line manager", isGroup: true },
    { name: "Change Advisory Board (CAB)", isGroup: true },
  ],
  subject: "Approval to proceed with this change",
  description:
    "Review the change details, risk assessment, and implementation and rollback plans, then approve to schedule the implementation window.",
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
  initialImplementationPlan?: string;
  initialTestPlan?: string;
  initialBackoutPlan?: string;
  initialRiskLevel?: string;
}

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
  initialImplementationPlan,
  initialTestPlan,
  initialBackoutPlan,
  initialRiskLevel,
}: TicketViewProps) {
  const { addToast } = useToast();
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
  const [isChangeManagementOpen, setIsChangeManagementOpen] = useState(true);
  const [isTasksPanelOpen, setIsTasksPanelOpen] = useState(false);
  const [isApprovalsPanelOpen, setIsApprovalsPanelOpen] = useState(false);
  const [isCommentsPanelOpen, setIsCommentsPanelOpen] = useState(false);
  const [isLinkedPanelOpen, setIsLinkedPanelOpen] = useState(false);
  // True when an approval was opened by drilling in from a comment — keeps the
  // Comments dock active and makes the approval panel's back return to comments.
  const [approvalFromComments, setApprovalFromComments] = useState(false);
  const [selectedApprovalId, setSelectedApprovalId] = useState<string | null>(
    null,
  );
  const [approvalDraft, setApprovalDraft] = useState<ApprovalDraft | null>(
    initialApprovalDraft ?? DEFAULT_APPROVAL_DRAFT,
  );
  const [showSummary, setShowSummary] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  // Draft starts with an empty task list — the requester adds their own tasks,
  // which carry forward as the change moves through the next stages.
  const [draftTasks, setDraftTasks] = useState<Task[]>([]);
  // Once the change is implemented (or closed), every task is done.
  const stageTasks =
    currentStatus === "Review" || currentStatus === "Closed"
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
      setApprovalFromComments(false);
      setSelectedApprovalId(null);
      setIsApprovalsPanelOpen(false);
      setIsCommentsPanelOpen(true);
      return;
    }
    if (!isCommentsPanelOpen) {
      setIsChangeManagementOpen(false);
      setIsTasksPanelOpen(false);
      setIsApprovalsPanelOpen(false);
      setIsLinkedPanelOpen(false);
    }
    setIsCommentsPanelOpen(!isCommentsPanelOpen);
  };

  const handleToggleTasks = () => {
    setApprovalFromComments(false);
    if (!isTasksPanelOpen) {
      setIsChangeManagementOpen(false);
      setIsApprovalsPanelOpen(false);
      setIsCommentsPanelOpen(false);
      setIsLinkedPanelOpen(false);
    }
    setIsTasksPanelOpen(!isTasksPanelOpen);
  };

  const handleToggleApprovals = () => {
    setApprovalFromComments(false);
    if (!isApprovalsPanelOpen) {
      setIsChangeManagementOpen(false);
      setIsTasksPanelOpen(false);
      setIsCommentsPanelOpen(false);
      setIsLinkedPanelOpen(false);
    }
    setIsApprovalsPanelOpen(!isApprovalsPanelOpen);
  };

  const handleToggleLinked = () => {
    setApprovalFromComments(false);
    if (!isLinkedPanelOpen) {
      setIsChangeManagementOpen(false);
      setIsTasksPanelOpen(false);
      setIsApprovalsPanelOpen(false);
      setIsCommentsPanelOpen(false);
    }
    setIsLinkedPanelOpen(!isLinkedPanelOpen);
  };

  const [shouldStartAddTask, setShouldStartAddTask] = useState(false);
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
  // Plans are pre-filled from the change request but editable in the Details tab.
  // Lifted here so submit validation can check them.
  const [implementationPlan, setImplementationPlan] = useState(
    initialImplementationPlan ??
      "Deploy OAuth 2.0 endpoints alongside OAuth 1.0 in dual-mode, then migrate the API Gateway, Auth Service, and Load Balancer to the new flow. Verify token issuance and validation in staging before rolling out to production during the off-peak window.",
  );
  const [testPlan, setTestPlan] = useState(
    initialTestPlan ??
      "Run the authentication test suite against OAuth 2.0 in staging, covering login, token refresh, and logout. Confirm no regression for existing OAuth 1.0 clients during dual-mode, and load-test the Auth Service at 2x expected traffic.",
  );
  const [backoutPlan, setBackoutPlan] = useState(
    initialBackoutPlan ??
      "If issues arise, revert to OAuth 1.0 by flipping feature flag auth.oauth2.enabled to false in LaunchDarkly. Rollback can be executed within 5 minutes. Database rollback scripts located at db/rollback/oauth_v1_revert.sql.",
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

  // Label shown in the header status tag, reflecting rollback states.
  const headerStatusLabel = isCanceled
    ? "Canceled"
    : closedAfterRollback
      ? "Canceled"
      : isRolledBack
        ? "Rolled back"
        : STAGE_LABELS[currentStatus];

  const handleConfirmCancel = () => {
    const reason = cancelReasonInput.trim();
    if (!reason) {
      setCancelReasonError(true);
      return;
    }
    setCancelReason(reason);
    setShowCancelModal(false);
  };

  const handleConfirmRollback = () => {
    const reason = rollbackReasonInput.trim();
    if (!reason) {
      setRollbackReasonError(true);
      return;
    }
    setRollbackReason(reason);
    setShowRollbackModal(false);
  };

  const handleConfirmSubmit = () => {
    if (!pendingSubmit) return;
    if (pendingSubmit === "submit") setSubmitAttempted(false);
    setCurrentStatus(SUBMIT_STEPS[pendingSubmit].target);
    setPendingSubmit(null);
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
      return;
    }

    if (action === "rollback") {
      setRollbackReasonInput("");
      setRollbackReasonError(false);
      setShowRollbackModal(true);
      return;
    }

    // Close after a rollback finalizes straight away — the rollback reason is
    // already captured and shown in the banner, so there's nothing more to ask.
    if (action === "close") {
      setClosedAfterRollback(true);
      return;
    }

    // "Submit to close" from Implementation is a clean close — confirm first,
    // since closing locks the change (no more edits or rollback).
    if (action === "complete") {
      setPendingSubmit("complete");
      return;
    }

    if (action === "submit") {
      setSubmitAttempted(true);

      const isReadyForApprovals =
        implementationPlan.trim() !== "" &&
        testPlan.trim() !== "" &&
        backoutPlan.trim() !== "" &&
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
        setCurrentStatus("Implementation");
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
      const allTasksDone = stageTasks.every((task) => task.completed);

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

  const handleOpenTasksPanelWithAdd = () => {
    handleOpenTasksPanel();
    setShouldStartAddTask(true);
  };

  const handleOpenApprovalsPanel = () => {
    setIsChangeManagementOpen(false);
    setIsTasksPanelOpen(false);
    setIsCommentsPanelOpen(false);
    setIsLinkedPanelOpen(false);
    setSelectedApprovalId(null);
    setIsApprovalsPanelOpen(true);
  };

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
                            style={getStageTagColors(headerStatusLabel)}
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
                currentStage={currentStatus as Stage}
                stages={stages}
                cancelReason={cancelReason}
                rollbackReason={rollbackReason}
                closedAfterRollback={closedAfterRollback}
                tasks={stageTasks}
                comments={comments}
                selectedTab={selectedTab}
                setSelectedTab={setSelectedTab}
                showSummary={showSummary}
                onToggleSummary={() => setShowSummary(!showSummary)}
                onTaskToggle={(taskId) => {
                  setTasks(
                    tasks.map((task) =>
                      task.id === taskId
                        ? { ...task, completed: !task.completed }
                        : task,
                    ),
                  );
                }}
                onOpenTasksPanel={handleOpenTasksPanel}
                onOpenTasksPanelWithAdd={handleOpenTasksPanelWithAdd}
                onSelectApproval={(approvalId) => {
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
                  setSelectedApprovalId(approvalId);
                  setIsApprovalsPanelOpen(true);
                }}
                onViewApprovalFromComment={(approvalId) => {
                  setIsChangeManagementOpen(false);
                  setIsTasksPanelOpen(false);
                  setIsLinkedPanelOpen(false);
                  setIsCommentsPanelOpen(false);
                  setSelectedApprovalId(approvalId);
                  setApprovalFromComments(true);
                  setIsApprovalsPanelOpen(true);
                }}
                onOpenApprovals={handleOpenApprovalsPanel}
                onOpenRisk={handleOpenRisk}
                onOpenSchedule={handleOpenSchedule}
                onOpenLinkedResources={() => {
                  setIsChangeManagementOpen(false);
                  setIsTasksPanelOpen(false);
                  setIsApprovalsPanelOpen(false);
                  setIsCommentsPanelOpen(false);
                  setIsLinkedPanelOpen(true);
                }}
                onStageSelect={(stage) => setCurrentStatus(stage)}
                approvalDraft={approvalDraft}
                plannedStart={scheduleData.plannedStart}
                plannedEnd={scheduleData.plannedEnd}
                hasScheduleConflict={!!scheduleConflict}
                scheduleConflictName={scheduleConflict?.name}
                riskLevel={effectiveRiskLevel}
                onRiskLevelChange={setRiskLevel}
                description={descriptionValue}
                onDescriptionChange={setDescriptionValue}
                submitAttempted={submitAttempted}
                implementationPlan={implementationPlan}
                onImplementationPlanChange={setImplementationPlan}
                testPlan={testPlan}
                onTestPlanChange={setTestPlan}
                backoutPlan={backoutPlan}
                onBackoutPlanChange={setBackoutPlan}
                isCommentsOpen={isCommentsPanelOpen}
              />
            </CenterArea>

            {/* Tasks Panel */}
            {isTasksPanelOpen && (
              <CustomTasksPanel
                tasks={
                  currentStatus === "Draft" || currentStatus === "Approvals"
                    ? draftTasks
                    : stageTasks
                }
                setTasks={
                  currentStatus === "Draft" || currentStatus === "Approvals"
                    ? setDraftTasks
                    : setTasks
                }
                startAddingTask={shouldStartAddTask}
                onAddTaskStarted={() => setShouldStartAddTask(false)}
              />
            )}

            {/* Approvals Panel */}
            {isApprovalsPanelOpen &&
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
                />
              ) : (
                <ApprovalRequestsList
                  onSelectApproval={(id) => setSelectedApprovalId(id)}
                  isDraft={currentStatus === "Draft"}
                  savedDraft={approvalDraft}
                  onSaveDraft={setApprovalDraft}
                  approvals={stageApprovals}
                  canWithdraw={
                    !isCanceled &&
                    currentStatus !== "Scheduled" &&
                    currentStatus !== "Implementation" &&
                    currentStatus !== "Closed"
                  }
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
                readOnly={currentStatus !== "Draft"}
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
                readOnly={currentStatus !== "Draft"}
              />
            </Section>
          </IntelligenceColumn>
        )}

        {/* Linked Resources Panel */}
        {isLinkedPanelOpen && (
          <LinkedResourcesPanel
            isDraft={
              currentStatus === "Draft" || currentStatus === "Approvals"
            }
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
          isLinkedOpen={isLinkedPanelOpen}
          onToggleLinked={handleToggleLinked}
          hasCommentsUpdate={!(isCommentsPanelOpen || approvalFromComments)}
          hasApprovalsUpdate={!(isApprovalsPanelOpen && !approvalFromComments)}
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
              <Field.Label>Reason for canceling</Field.Label>
              <Textarea
                value={cancelReasonInput}
                rows={4}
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
              Keep change request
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
              Rolling back reverts this change to its last stable state and
              reopens its tasks.
            </MD>
            <Field>
              <Field.Label>Reason for rolling back</Field.Label>
              <Textarea
                value={rollbackReasonInput}
                rows={4}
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
              Don't roll back
            </Button>
            <Button isPrimary isDanger onClick={handleConfirmRollback}>
              Roll back change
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
