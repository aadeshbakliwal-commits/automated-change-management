import { useState, useEffect } from 'react';
import TicketView, { type Stage } from './ticket/TicketView';
import type { ApprovalDraft } from './ticket/ApprovalRequestsList';
import ChangeRequestsList from './ChangeRequestsList';
import ChangeRequestWizard from './ChangeRequestWizard';
import { useVisionMode } from './VisionModeContext';
import { DRAFT_TASK_PHASES } from './ticket/draftTaskPhases';

interface MainContentProps {
  onOpenTab?: (id: string, name: string, preview: string, isDraft?: boolean) => void;
  selectedTabId?: string | null;
  onCloseTab?: (id: string) => void;
}

interface SubmittedDraft {
  title: string;
  description: string;
  changeId: string;
  status: Stage;
  approvalDraft: ApprovalDraft | null;
  plannedStart: string;
  plannedEnd: string;
  changeReason: string;
  changeImpact: string;
  priority: string;
  riskLevel: string;
}

const USER_ACCESS_CHANGE_DESCRIPTION = DRAFT_TASK_PHASES.Implementation
  .slice(0, 2)
  .map(task => task.description)
  .join(' ');

export default function MainContent({ onOpenTab, selectedTabId, onCloseTab }: MainContentProps) {
  const isVisionMode = useVisionMode();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Tracks the row picked from the list so the detail view can open in the
  // matching stage (e.g. a Draft row opens the Draft stage).
  const [selectedRequest, setSelectedRequest] = useState<{
    id: string;
    subject: string;
    status: string;
  } | null>(null);
  // A submitted draft opens the change-request detail view (in the Draft stage).
  const [submittedDrafts, setSubmittedDrafts] = useState<Record<string, SubmittedDraft>>({});

  useEffect(() => {
    if (selectedTabId) {
      setSelectedId(selectedTabId);
    } else {
      setSelectedId(null);
    }
  }, [selectedTabId]);

  const handleSelectRequest = (id: string, subject: string, status?: string) => {
    setSelectedId(id);
    setSelectedRequest({ id, subject, status: status ?? '' });
    onOpenTab?.(id, subject, id, status === 'Draft');
  };

  const handleStartCreate = () => {
    const draftId = `draft-${Date.now()}`;
    setSelectedId(draftId);
    onOpenTab?.(draftId, 'New change request', '', true);
  };

  const handleCancelCreate = () => {
    if (selectedId) {
      onCloseTab?.(selectedId);
    }
    setSelectedId(null);
  };

  const handleCompleteCreate = (data: any) => {
    if (!selectedId) return;
    const changeId = `CHG-${Math.floor(1000 + Math.random() * 9000)}`;
    const title = (data?.subject || '').trim() || 'New change request';
    const description = (data?.description || '').trim();
    setSubmittedDrafts((prev) => ({
      ...prev,
      [selectedId]: {
        title,
        description,
        changeId,
        status: 'Draft',
        approvalDraft: data?.approvalDraft ?? null,
        plannedStart: data?.plannedStart || '',
        plannedEnd: data?.plannedEnd || '',
        changeReason: data?.changeReason || '',
        changeImpact: data?.changeImpact || '',
        priority: data?.priority || '',
        riskLevel: data?.riskLevel || '',
      },
    }));
    // Rename the draft tab to the new change request and keep it open on the detail view.
    onOpenTab?.(selectedId, title, changeId, true);
  };

  // A submitted draft opens the detail view; an in-progress draft shows the wizard.
  if (selectedId?.startsWith('draft-')) {
    const submitted = submittedDrafts[selectedId];
    if (submitted) {
      return (
        <TicketView
          title={submitted.title}
          description={submitted.description || undefined}
          changeId={submitted.changeId}
          status={submitted.status}
          initialApprovalDraft={submitted.approvalDraft}
          plannedStart={submitted.plannedStart || undefined}
          plannedEnd={submitted.plannedEnd || undefined}
          initialChangeReason={submitted.changeReason}
          initialChangeImpact={submitted.changeImpact}
          initialPriority={submitted.priority}
          initialRiskLevel={submitted.riskLevel}
          initialAttachments={[]}
          onBack={handleCancelCreate}
        />
      );
    }
    return <ChangeRequestWizard onCancel={handleCancelCreate} onComplete={handleCompleteCreate} />;
  }

  if (!selectedId) {
    return <ChangeRequestsList onSelectRequest={handleSelectRequest} onCreateRequest={handleStartCreate} />;
  }

  const handleBack = () => {
    if (selectedId) {
      onCloseTab?.(selectedId);
    }
    setSelectedId(null);
  };

  // A Draft row from the list opens the detail view in the Draft stage.
  if (selectedRequest?.id === selectedId && selectedRequest?.status === 'Draft') {
    return (
      <TicketView
        title={selectedRequest.subject}
        description={
          isVisionMode && selectedRequest.subject === 'User Access Provisioning'
            ? USER_ACCESS_CHANGE_DESCRIPTION
            : undefined
        }
        changeId={selectedRequest.id}
        status="Draft"
        onBack={handleBack}
      />
    );
  }

  return <TicketView onBack={handleBack} />;
}
