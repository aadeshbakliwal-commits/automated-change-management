import { useState, useEffect } from 'react';
import TicketView, { type Stage } from './ticket/TicketView';
import type { ApprovalDraft } from './ticket/ApprovalRequestsList';
import ChangeRequestsList from './ChangeRequestsList';
import ChangeRequestWizard from './ChangeRequestWizard';

interface MainContentProps {
  onOpenTab?: (id: string, name: string, preview: string) => void;
  selectedTabId?: string | null;
  onCloseTab?: (id: string) => void;
}

interface SubmittedDraft {
  title: string;
  changeId: string;
  status: Stage;
  approvalDraft: ApprovalDraft | null;
}

export default function MainContent({ onOpenTab, selectedTabId, onCloseTab }: MainContentProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // A submitted draft opens the change-request detail view (in the Draft stage).
  const [submittedDrafts, setSubmittedDrafts] = useState<Record<string, SubmittedDraft>>({});

  useEffect(() => {
    if (selectedTabId) {
      setSelectedId(selectedTabId);
    } else {
      setSelectedId(null);
    }
  }, [selectedTabId]);

  const handleSelectRequest = (id: string, subject: string) => {
    setSelectedId(id);
    onOpenTab?.(id, subject, id);
  };

  const handleStartCreate = () => {
    const draftId = `draft-${Date.now()}`;
    setSelectedId(draftId);
    onOpenTab?.(draftId, 'New change request', '');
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
    setSubmittedDrafts((prev) => ({
      ...prev,
      [selectedId]: {
        title,
        changeId,
        status: 'Draft',
        approvalDraft: data?.approvalDraft ?? null,
      },
    }));
    // Rename the draft tab to the new change request and keep it open on the detail view.
    onOpenTab?.(selectedId, title, changeId);
  };

  // A submitted draft opens the detail view; an in-progress draft shows the wizard.
  if (selectedId?.startsWith('draft-')) {
    const submitted = submittedDrafts[selectedId];
    if (submitted) {
      return (
        <TicketView
          title={submitted.title}
          changeId={submitted.changeId}
          status={submitted.status}
          initialApprovalDraft={submitted.approvalDraft}
          onBack={handleCancelCreate}
        />
      );
    }
    return <ChangeRequestWizard onCancel={handleCancelCreate} onComplete={handleCompleteCreate} />;
  }

  if (!selectedId) {
    return <ChangeRequestsList onSelectRequest={handleSelectRequest} onCreateRequest={handleStartCreate} />;
  }

  return <TicketView onBack={() => {
    if (selectedId) {
      onCloseTab?.(selectedId);
    }
    setSelectedId(null);
  }} />;
}
