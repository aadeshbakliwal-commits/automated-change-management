import { useState, useEffect } from 'react';
import TicketView from './ticket/TicketView';
import ChangeRequestsList from './ChangeRequestsList';
import ChangeRequestWizard from './ChangeRequestWizard';

interface MainContentProps {
  onOpenTab?: (id: string, name: string, preview: string) => void;
  selectedTabId?: string | null;
  onCloseTab?: (id: string) => void;
}

export default function MainContent({ onOpenTab, selectedTabId, onCloseTab }: MainContentProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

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
    console.log('Change request created:', data);
    if (selectedId) {
      onCloseTab?.(selectedId);
    }
    setSelectedId(null);
    // Could navigate to the new change request here
  };

  // Show wizard if we're on a draft tab
  if (selectedId?.startsWith('draft-')) {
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
