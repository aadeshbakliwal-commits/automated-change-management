import { useNavigate, useLocation } from 'react-router-dom';
import AdminNav from '../../components/v2-snapshot/admin/AdminNav';
import ChangeManagementLanding from '../../components/v2-snapshot/admin/ChangeManagementLanding';
import ChangeTypesTemplates from '../../components/v2-snapshot/admin/ChangeTypesTemplates';
import ChangeRules from '../../components/v2-snapshot/admin/ChangeRules';

interface AdminCenterContentProps {
  selectedSubnavItem?: string;
}

function AdminCenterContent({ selectedSubnavItem = 'change-management' }: AdminCenterContentProps) {
  // Route to the appropriate component based on selected subnav item
  switch (selectedSubnavItem) {
    case 'change-management':
      return <ChangeManagementLanding />;

    case 'change-templates':
      return <ChangeTypesTemplates />;

    case 'change-rules':
      return <ChangeRules />;

    // Placeholder for other pages
    default:
      return <div>Page content for {selectedSubnavItem}</div>;
  }
}

interface AdminCenterProps {
  versionButton?: React.ReactNode;
  onProductSwitch?: (product: string) => void;
}

export default function AdminCenter({ versionButton, onProductSwitch }: AdminCenterProps) {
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

  return (
    <AdminNav onProductSwitch={handleProductSwitch} versionButton={versionButton}>
      <AdminCenterContent />
    </AdminNav>
  );
}
