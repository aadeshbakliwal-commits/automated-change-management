import React, { type ReactNode, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  Product,
  Header,
  Nav,
  Subnav,
  Main,
  ProfileMenu,
} from '@zendesk-ui/navigation';
import { PALETTE } from '@zendesk-ui/react-components';
import AdminCopilotPanel from './AdminCopilotPanel';
import { getAdminBasePath } from './adminRoutes';
import {
  CopilotTargetProvider,
  type CopilotTarget,
} from './CopilotTargetContext';
import { CopilotTargetStyles } from './CopilotTargetable';
import CopilotPickerOverlay from './CopilotPickerOverlay';

// Import icons from @zendesk-ui/assets for navigation (20px)
import HomeIcon from '@zendesk-ui/assets/icons/20px/home-fill.svg?react';
import BuildingIcon from '@zendesk-ui/assets/icons/20px/building-fill.svg?react';
import SquareGridIcon from '@zendesk-ui/assets/icons/20px/square-grid-circle-fill.svg?react';
import LaptopPhoneIcon from '@zendesk-ui/assets/icons/20px/laptop-phone-fill.svg?react';
import PeopleIcon from '@zendesk-ui/assets/icons/20px/people-fill.svg?react';
import PaperPlaneIcon from '@zendesk-ui/assets/icons/20px/paper-plane-fill.svg?react';
import SparkleIcon from '@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react';
import MonitorIcon from '@zendesk-ui/assets/icons/20px/monitor-fill.svg?react';
import FlowIcon from '@zendesk-ui/assets/icons/20px/flow-fill.svg?react';
import LayoutGridIcon from '@zendesk-ui/assets/icons/20px/dots-horizontal-fill.svg?react';
import RocketIcon from '@zendesk-ui/assets/icons/20px/rocket-fill.svg?react';
import GearIcon from '@zendesk-ui/assets/icons/20px/gear-fill.svg?react';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-fill.svg?react';
import DatabaseIcon from '@zendesk-ui/assets/icons/20px/database-fill.svg?react';
import CalendarIcon from '@zendesk-ui/assets/icons/20px/calendar-fill.svg?react';
// Shielded-exchange glyph for Change Management — used everywhere.
import ChangeManagementIcon from '../../icons/change-management-shield-fill.svg?react';
import SearchIcon from '@zendesk-ui/assets/icons/20px/magnifying-glass-fill.svg?react';
import HelpIcon from '@zendesk-ui/assets/icons/20px/rescue-ring-fill.svg?react';

const CHANGE_MANAGEMENT_NAV_ICON_STYLE = {
  '--change-management-icon-cutout': PALETTE.grey[900],
} as React.CSSProperties;

const CopilotIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10.6165 2.2605C10.5107 1.90802 10.1863 1.66663 9.81832 1.66663C9.45032 1.66663 9.1259 1.90802 9.02015 2.2605C8.42065 4.25868 7.64362 5.68364 6.57281 6.75445C5.502 7.82526 4.07704 8.60229 2.07886 9.20179C1.72638 9.30754 1.48499 9.63196 1.48499 9.99996C1.48499 10.368 1.72638 10.6924 2.07886 10.7981C4.07704 11.3976 5.502 12.1746 6.57281 13.2455C7.64362 14.3163 8.42065 15.7412 9.02015 17.7394C9.1259 18.0919 9.45032 18.3333 9.81832 18.3333C10.1863 18.3333 10.5107 18.0919 10.6165 17.7394C11.216 15.7412 11.993 14.3163 13.0638 13.2455C14.1347 12.1746 15.5596 11.3976 17.5577 10.7981C17.9102 10.6924 18.1517 10.368 18.1517 9.99996C18.1517 9.63196 17.9102 9.30754 17.5577 9.20179C15.5596 8.60229 14.1347 7.82526 13.0638 6.75445C11.993 5.68364 11.216 4.25868 10.6165 2.2605Z" fill="url(#paint0_linear_9572_8798)"/>
    <defs>
      <linearGradient id="paint0_linear_9572_8798" x1="-2.68168" y1="-2.50004" x2="22.3183" y2="22.5" gradientUnits="userSpaceOnUse">
        <stop offset="0.3" stopColor="#8D59B1"/>
        <stop offset="1" stopColor="#406CC4"/>
      </linearGradient>
    </defs>
  </svg>
);

const CopilotButtonWrapper = styled.div<{ $isOpen: boolean }>`
  button {
    position: relative;
  }

  ${props => props.$isOpen && `
    button {
      background: linear-gradient(135deg, #8D59B1 30%, #406CC4 100%) !important;
      border-radius: 8px;
    }

    button svg path {
      fill: white !important;
    }
  `}
`;

const MainWithCopilotContainer = styled.div`
  display: flex;
  gap: 8px;
  flex: 1;
  min-height: 0;
  min-width: 0;
`;

const StyledMain = styled(Main)<{ $copilotOpen: boolean }>`
  flex: 1 !important;
  min-width: 0 !important;
  max-width: 100% !important;
  overflow: auto !important;
  border-top-left-radius: 24px !important;
  border-top-right-radius: 24px !important;

  > * {
    border-top-left-radius: 24px !important;
    border-top-right-radius: 24px !important;
    max-width: 100%;
  }
`;

// Import product icons for product tray
import ProductSupportIcon from '@zendesk-ui/assets/icons/20px/product-support.svg?react';
import ProductKnowledgeIcon from '@zendesk-ui/assets/icons/20px/product-knowledge.svg?react';
import ProductCommunityIcon from '@zendesk-ui/assets/icons/20px/product-community.svg?react';
import ProductChatIcon from '@zendesk-ui/assets/icons/20px/product-chat.svg?react';
import ProductVoiceIcon from '@zendesk-ui/assets/icons/20px/product-voice.svg?react';
import ProductAnalyticsIcon from '@zendesk-ui/assets/icons/20px/product-analytics.svg?react';
import ProductAdminCenterIcon from '@zendesk-ui/assets/icons/20px/product-admin-center.svg?react';

const IS_CUSTOMER_BUILD = import.meta.env.MODE === 'customer';

interface AdminNavProps {
  children: ReactNode;
  onProductSwitch?: (product: string) => void;
  versionButton?: ReactNode;
  isCustomerDemo?: boolean;
}

interface CopilotMessageHandler {
  sendMessage: (message: string) => void;
  prefillMessage: (message: string) => void;
  openCopilot: () => void;
}

export default function AdminNav({
  children,
  onProductSwitch,
  versionButton,
  isCustomerDemo = false,
}: AdminNavProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const customerMode = IS_CUSTOMER_BUILD || isCustomerDemo;
  const [selectedNavItem, setSelectedNavItem] = useState(() =>
    customerMode ? 'itsm' : location.pathname.includes('/people/roles') ? 'team' : 'itsm'
  );
  const [selectedSubnavItem, setSelectedSubnavItem] = useState(() => {
    if (location.pathname.includes('/people/roles')) return 'people-roles';
    if (location.pathname.includes('/workflow-states')) return 'workflow-states';
    if (location.pathname.includes('/templates')) return 'change-templates';
    if (location.pathname.includes('/draft')) return 'change-process-draft';
    if (location.pathname.includes('/change-process')) return 'change-process';
    return 'change-overview';
  });
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [copilotMessageHandler, setCopilotMessageHandler] = useState<CopilotMessageHandler | null>(null);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [pendingPrefill, setPendingPrefill] = useState<string | null>(null);
  // The copilot input and the page it points at are separate branches below,
  // so the picker state sits here and reaches the targets through context.
  const [isPickingTarget, setIsPickingTarget] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<CopilotTarget | null>(null);

  // Picking swallows clicks across the page, so Escape has to let go of it.
  useEffect(() => {
    if (!isPickingTarget) return;

    const cancelOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPickingTarget(false);
    };

    window.addEventListener('keydown', cancelOnEscape);
    return () => window.removeEventListener('keydown', cancelOnEscape);
  }, [isPickingTarget]);

  const copilotTargetValue = useMemo(
    () => ({
      isPicking: isPickingTarget,
      selectedTarget,
      pickTarget: (target: CopilotTarget) => {
        setSelectedTarget(target);
        setIsPickingTarget(false);
      },
    }),
    [isPickingTarget, selectedTarget],
  );

  // Create handler that's always available
  const messageHandlerWithOpen: CopilotMessageHandler = {
    sendMessage: (message: string) => {
      if (copilotMessageHandler) {
        copilotMessageHandler.sendMessage(message);
      } else {
        // Panel is closed, queue the message
        setPendingMessage(message);
        setIsCopilotOpen(true);
      }
    },
    prefillMessage: (message: string) => {
      setIsCopilotOpen(true);
      if (copilotMessageHandler) {
        copilotMessageHandler.prefillMessage(message);
      } else {
        setPendingPrefill(message);
      }
    },
    openCopilot: () => setIsCopilotOpen(true)
  };

  const handleProductChange = (value: string) => {
    if (onProductSwitch && value === 'support') {
      onProductSwitch(value);
    }
  };

  const handleSubnavChange = (item: string) => {
    setSelectedSubnavItem(item);

    const basePath = getAdminBasePath(location.pathname);

    // Navigate to the appropriate page
    if (item === 'change-templates') {
      navigate(`${basePath}/change-process/templates`);
    } else if (item === 'change-process') {
      navigate(`${basePath}/change-process`);
    } else if (item === 'change-overview') {
      navigate(basePath);
    } else if (item === 'workflow-states') {
      navigate(`${basePath}/change-process/workflow-states`);
    } else if (item === 'people-roles') {
      navigate(`${basePath}/people/roles/admin`);
    } else if (location.pathname.includes('/draft') && item !== 'change-process-draft') {
      // Navigate back to main admin page if clicking on non-draft items while on draft page
      navigate(basePath);
    }
  };

  const supportProduct = {
    value: 'support',
    label: 'Support',
    icon: <ProductSupportIcon />,
    onClick: () => handleProductChange('support'),
  };
  const adminProduct = {
    value: 'admin-center',
    label: 'Admin Center',
    // The tray is rendered inside every channel, so a bare /admin here hands
    // an EAP or Vision reviewer to GA without the version button changing
    // until the page has already swapped underneath them.
    href: getAdminBasePath(location.pathname),
    icon: <ProductAdminCenterIcon />,
    isSelected: true,
  };
  const products = customerMode
    ? [supportProduct, adminProduct]
    : [
        supportProduct,
        { value: 'knowledge', label: 'Knowledge', href: '#', icon: <ProductKnowledgeIcon /> },
        { value: 'community', label: 'Community', href: '#', icon: <ProductCommunityIcon /> },
        { value: 'chat', label: 'Chat', href: '#', icon: <ProductChatIcon /> },
        { value: 'voice', label: 'Voice', href: '#', icon: <ProductVoiceIcon /> },
        { value: 'analytics', label: 'Analytics', href: '#', icon: <ProductAnalyticsIcon /> },
        adminProduct,
      ];

  return (
    <Product locale="en-US" products={products}>
        {/* Header */}
        <Header>
        {versionButton}
        <Header.IconButton tooltip="Search">
          <SearchIcon />
        </Header.IconButton>
        {!customerMode && (
          <CopilotButtonWrapper $isOpen={isCopilotOpen}>
            <Header.IconButton tooltip="Admin copilot" onClick={() => setIsCopilotOpen(!isCopilotOpen)}>
              <CopilotIcon />
            </Header.IconButton>
          </CopilotButtonWrapper>
        )}
        <Header.IconButton tooltip="Help">
          <HelpIcon />
        </Header.IconButton>
        <ProfileMenu name={customerMode ? "Demo user" : "User Name"}>
          <ProfileMenu.Item value="profile">Profile</ProfileMenu.Item>
          <ProfileMenu.Item value="settings">Settings</ProfileMenu.Item>
          <ProfileMenu.Item value="signout">Sign out</ProfileMenu.Item>
        </ProfileMenu>
      </Header>

      {/* Main Navigation */}
      <Nav>
        {!customerMode && (
          <>
            <Nav.Item
              icon={<HomeIcon />}
              isCurrent={selectedNavItem === 'home'}
              onAction={() => setSelectedNavItem('home')}
            >
              Home
            </Nav.Item>

            <Nav.Item
              icon={<BuildingIcon />}
              isCurrent={selectedNavItem === 'it-assets'}
              onAction={() => setSelectedNavItem('it-assets')}
            >
              IT assets
            </Nav.Item>

            <Nav.Item
              icon={<PeopleIcon />}
              isCurrent={selectedNavItem === 'team'}
              onAction={() => setSelectedNavItem('team')}
            >
              People
            </Nav.Item>

            <Nav.Item
              icon={<PaperPlaneIcon />}
              isCurrent={selectedNavItem === 'channels'}
              onAction={() => setSelectedNavItem('channels')}
            >
              Channels
            </Nav.Item>

            <Nav.Item
              icon={<SparkleIcon />}
              isCurrent={selectedNavItem === 'ai-agents'}
              onAction={() => setSelectedNavItem('ai-agents')}
            >
              AI agents
            </Nav.Item>

            <Nav.Item
              icon={<MonitorIcon />}
              isCurrent={selectedNavItem === 'workspaces'}
              onAction={() => setSelectedNavItem('workspaces')}
            >
              Workspaces
            </Nav.Item>

            <Nav.Item
              icon={<FlowIcon />}
              isCurrent={selectedNavItem === 'custom-objects'}
              onAction={() => setSelectedNavItem('custom-objects')}
            >
              Objects and rules
            </Nav.Item>

            <Nav.Item
              icon={<SquareGridIcon />}
              isCurrent={selectedNavItem === 'apps'}
              onAction={() => setSelectedNavItem('apps')}
            >
              Apps
            </Nav.Item>

            <Nav.Item
              icon={<LaptopPhoneIcon />}
              isCurrent={selectedNavItem === 'itam'}
              onAction={() => setSelectedNavItem('itam')}
            >
              IT asset management
            </Nav.Item>
          </>
        )}

        <Nav.Item
          icon={<ChangeManagementIcon style={CHANGE_MANAGEMENT_NAV_ICON_STYLE} />}
          isCurrent={selectedNavItem === 'itsm'}
          onAction={() => setSelectedNavItem('itsm')}
        >
          IT service management
        </Nav.Item>

        {!customerMode && (
          <>
            <Nav.Separator />
            <Nav.Item
              icon={<RocketIcon />}
              isCurrent={selectedNavItem === 'apis'}
              onAction={() => setSelectedNavItem('apis')}
            >
              APIs
            </Nav.Item>
          </>
        )}
      </Nav>

      {/* Subnavigation for IT Assets */}
      {!customerMode && selectedNavItem === 'it-assets' && (
        <Subnav header="IT assets">
          <Subnav.ItemGroup legend="Assets">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'asset-management'}
              onAction={() => setSelectedSubnavItem('asset-management')}
            >
              IT asset management
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'asset-fields'}
              onAction={() => setSelectedSubnavItem('asset-fields')}
            >
              Fields
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'asset-types'}
              onAction={() => setSelectedSubnavItem('asset-types')}
            >
              Types
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'asset-statuses'}
              onAction={() => setSelectedSubnavItem('asset-statuses')}
            >
              Statuses
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'asset-locations'}
              onAction={() => setSelectedSubnavItem('asset-locations')}
            >
              Locations
            </Subnav.Item>
          </Subnav.ItemGroup>
        </Subnav>
      )}

      {/* Subnavigation for People */}
      {!customerMode && selectedNavItem === 'team' && (
        <Subnav header="People">
          <Subnav.ItemGroup legend="Team">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-team-members'}
              onAction={() => setSelectedSubnavItem('people-team-members')}
            >
              Team members
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-roles'}
              onAction={() => handleSubnavChange('people-roles')}
            >
              Roles
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-groups'}
              onAction={() => setSelectedSubnavItem('people-groups')}
            >
              Groups
            </Subnav.Item>
          </Subnav.ItemGroup>

          <Subnav.ItemGroup legend="Configuration">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-user-fields'}
              onAction={() => setSelectedSubnavItem('people-user-fields')}
            >
              User fields
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-org-fields'}
              onAction={() => setSelectedSubnavItem('people-org-fields')}
            >
              Organization fields
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-events'}
              onAction={() => setSelectedSubnavItem('people-events')}
            >
              Events
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-profiles'}
              onAction={() => setSelectedSubnavItem('people-profiles')}
            >
              Profiles
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-end-users'}
              onAction={() => setSelectedSubnavItem('people-end-users')}
            >
              End users
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-tags'}
              onAction={() => setSelectedSubnavItem('people-tags')}
            >
              Tags
            </Subnav.Item>
          </Subnav.ItemGroup>

          <Subnav.ItemGroup legend="Bulk actions">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-import-users'}
              onAction={() => setSelectedSubnavItem('people-import-users')}
            >
              Import users
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-import-orgs'}
              onAction={() => setSelectedSubnavItem('people-import-orgs')}
            >
              Import organizations
            </Subnav.Item>
          </Subnav.ItemGroup>

          <Subnav.ItemGroup legend="Deleted users">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-deleted-users'}
              onAction={() => setSelectedSubnavItem('people-deleted-users')}
            >
              Deleted users
            </Subnav.Item>
          </Subnav.ItemGroup>

          <Subnav.ItemGroup legend="Restrictions">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'people-banned-ip'}
              onAction={() => setSelectedSubnavItem('people-banned-ip')}
            >
              Banned IP addresses
            </Subnav.Item>
          </Subnav.ItemGroup>
        </Subnav>
      )}

      {/* Subnavigation for IT Service Management */}
      {selectedNavItem === 'itsm' && (
        <Subnav header="IT service management">
          <Subnav.ItemGroup legend="Change management">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-overview'}
              onAction={() => handleSubnavChange('change-overview')}
            >
              Overview
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-process'}
              onAction={() => handleSubnavChange('change-process')}
            >
              Change policy
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-templates'}
              onAction={() => handleSubnavChange('change-templates')}
            >
              Change playbooks
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'workflow-states'}
              onAction={() => handleSubnavChange('workflow-states')}
            >
              Workflow states
            </Subnav.Item>
          </Subnav.ItemGroup>
        </Subnav>
      )}

        {/* Main Content Area with Copilot */}
        <MainWithCopilotContainer
          data-copilot-picking={isPickingTarget || undefined}
        >
          <CopilotTargetProvider value={copilotTargetValue}>
            <CopilotTargetStyles />
            <CopilotPickerOverlay
              isPicking={isPickingTarget}
              selectedTarget={selectedTarget}
              onPick={copilotTargetValue.pickTarget}
            />
            <StyledMain $copilotOpen={isCopilotOpen}>
              {React.cloneElement(children as React.ReactElement, {
                selectedSubnavItem,
                copilotMessageHandler: customerMode ? null : messageHandlerWithOpen
              })}
            </StyledMain>
          </CopilotTargetProvider>

          {/* Admin Copilot Panel */}
          {!customerMode && isCopilotOpen && (
            <AdminCopilotPanel
              onClose={() => {
                setIsCopilotOpen(false);
                setCopilotMessageHandler(null);
                setPendingPrefill(null);
                setIsPickingTarget(false);
                setSelectedTarget(null);
              }}
              onRegisterHandler={setCopilotMessageHandler}
              pendingMessage={pendingMessage}
              pendingPrefill={pendingPrefill}
              onMessageSent={() => setPendingMessage(null)}
              onPrefillApplied={() => setPendingPrefill(null)}
              isPickingTarget={isPickingTarget}
              onTogglePickTarget={() => setIsPickingTarget(picking => !picking)}
              selectedTarget={selectedTarget}
              onClearTarget={() => setSelectedTarget(null)}
            />
          )}
        </MainWithCopilotContainer>
      </Product>
  );
}
