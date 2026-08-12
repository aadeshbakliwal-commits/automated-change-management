import { useNavigate, useLocation } from 'react-router-dom';
import AdminNav from '../components/admin/AdminNav';
import ChangeManagementWorkspace from '../components/admin/ChangeManagementWorkspace';
import ChangeManagementDraft from '../components/admin/ChangeManagementDraft';
import ChangeManagementTemplates from '../components/admin/ChangeManagementTemplates';
import ChangeManagementTemplateDetail from '../components/admin/ChangeManagementTemplateDetail';
import PolicyDocumentView from '../components/admin/PolicyDocumentView';
import ChangeManagementOverview from '../components/admin/ChangeManagementOverview';
import RoleDetail from '../components/admin/RoleDetail';
import WorkflowStates from '../components/admin/WorkflowStates';
import { getVersionPrefix } from '../components/admin/adminRoutes';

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

  // Switching products has to stay inside the version and channel it was
  // switched from, or the reader lands on the latest GA release instead.
  const versionPrefix = getVersionPrefix(location.pathname);

  const handleProductSwitch = (product: string) => {
    if (onProductSwitch) {
      onProductSwitch(product);
    } else if (product === 'support') {
      navigate(versionPrefix || '/latest');
    }
  };

  // Determine which component to render based on path
  let content;
  if (location.pathname.includes('/people/roles/')) {
    content = <RoleDetail />;
  } else if (location.pathname.includes('/change-process/workflow-states')) {
    content = <WorkflowStates />;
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
