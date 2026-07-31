import { useNavigate, useLocation } from 'react-router-dom';
import AdminNav from '../../components/v8-snapshot/admin/AdminNav';
import ChangeManagementWorkspace from '../../components/v8-snapshot/admin/ChangeManagementWorkspace';
import ChangeManagementDraft from '../../components/v8-snapshot/admin/ChangeManagementDraft';
import ChangeManagementTemplates from '../../components/v8-snapshot/admin/ChangeManagementTemplates';
import ChangeManagementTemplateDetail from '../../components/v8-snapshot/admin/ChangeManagementTemplateDetail';
import PolicyDocumentView from '../../components/v8-snapshot/admin/PolicyDocumentView';
import ChangeManagementOverview from '../../components/v8-snapshot/admin/ChangeManagementOverview';
import RoleDetail from '../../components/v8-snapshot/admin/RoleDetail';

interface AdminCenterContentProps {
  selectedSubnavItem?: string;
}

function AdminCenterContent({ selectedSubnavItem = 'change-overview' }: AdminCenterContentProps) {
  // Route to the appropriate component based on selected subnav item
  switch (selectedSubnavItem) {
    case 'change-overview':
      return <ChangeManagementOverview />;

    case 'change-process':
      return <ChangeManagementWorkspace />;

    case 'change-process-draft':
      return <ChangeManagementDraft />;

    // Placeholder for other pages
    default:
      return <div>Page content for {selectedSubnavItem}</div>;
  }
}

interface AdminCenterProps {
  versionButton?: React.ReactNode;
  onProductSwitch?: (product: string) => void;
  selectedSubnavItem?: string;
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    prefillMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function AdminCenter({ versionButton, onProductSwitch, selectedSubnavItem, copilotMessageHandler }: AdminCenterProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine the version prefix from the current path
  const versionMatch = location.pathname.match(/\/(v\d+)/);
  const versionPrefix = versionMatch ? versionMatch[1] : '';

  const handleProductSwitch = (product: string) => {
    if (onProductSwitch) {
      onProductSwitch(product);
    } else if (product === 'support') {
      navigate(versionPrefix ? `/${versionPrefix}` : '/latest');
    }
  };

  // Determine which component to render based on path
  let content;
  if (location.pathname.includes('/people/roles/')) {
    content = <RoleDetail />;
  } else if (location.pathname.includes('/change-process/draft')) {
    content = <ChangeManagementDraft copilotMessageHandler={copilotMessageHandler} />;
  } else if (location.pathname.includes('/change-process/document')) {
    // Optional version segment, e.g. /change-process/document/1.0
    const docMatch = location.pathname.match(/\/change-process\/document\/([^/]+)/);
    content = <PolicyDocumentView versionId={docMatch ? decodeURIComponent(docMatch[1]) : undefined} />;
  } else if (location.pathname.includes('/change-process/templates/')) {
    content = <ChangeManagementTemplateDetail copilotMessageHandler={copilotMessageHandler} />;
  } else if (location.pathname.includes('/change-process/templates')) {
    content = <ChangeManagementTemplates copilotMessageHandler={copilotMessageHandler} />;
  } else if (location.pathname.includes('/change-process')) {
    content = <ChangeManagementWorkspace />;
  } else {
    content = <AdminCenterContent selectedSubnavItem={selectedSubnavItem} />;
  }

  return (
    <AdminNav onProductSwitch={handleProductSwitch} versionButton={versionButton}>
      {content}
    </AdminNav>
  );
}
