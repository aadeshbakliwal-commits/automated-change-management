import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { XXL, LG, MD } from '@zendeskgarden/react-typography';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import AdminNav from '../components/admin/AdminNav';
import ChangeManagementWorkspace from '../components/admin/ChangeManagementWorkspace';
import ChangeManagementDraft from '../components/admin/ChangeManagementDraft';
import ChangeManagementTemplates from '../components/admin/ChangeManagementTemplates';
import ChangeManagementTemplateDetail from '../components/admin/ChangeManagementTemplateDetail';
import RoleDetail from '../components/admin/RoleDetail';

const PageWrapper = styled.div`
  padding: 32px 40px;
  max-width: 1200px;
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PageHeaderSection = styled.div`
  margin-bottom: 32px;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0 0 8px 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const PlaceholderContent = styled.div`
  padding: 64px 40px;
  text-align: center;
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
`;

interface AdminCenterContentProps {
  selectedSubnavItem?: string;
}

function AdminCenterContent({ selectedSubnavItem = 'change-overview' }: AdminCenterContentProps) {
  // Route to the appropriate component based on selected subnav item
  switch (selectedSubnavItem) {
    case 'change-overview':
      return (
        <PageWrapper>
          <BreadcrumbSection>
            <Breadcrumb>
              <span>IT Service Management</span>
              <span>Change management</span>
              <span>Overview</span>
            </Breadcrumb>
          </BreadcrumbSection>

          <PageHeaderSection>
            <PageTitle>Change management overview</PageTitle>
            <PageDescription>
              Monitor change activity, metrics, and system health
            </PageDescription>
          </PageHeaderSection>

          <PlaceholderContent>
            <LG style={{ color: PALETTE.grey[700], fontWeight: 600 }}>
              Overview dashboard coming soon
            </LG>
          </PlaceholderContent>
        </PageWrapper>
      );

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
  } else if (location.pathname.includes('/change-process/templates/')) {
    content = <ChangeManagementTemplateDetail copilotMessageHandler={copilotMessageHandler} />;
  } else if (location.pathname.includes('/change-process/templates')) {
    content = <ChangeManagementTemplates />;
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
