import React, { type ReactNode, useState } from 'react';
import {
  Product,
  Header,
  Nav,
  Subnav,
  Main,
  ProfileMenu,
} from '@zendesk-ui/navigation';
import { Button, MD, Modal, PALETTE, ThemeProvider } from '@zendesk-ui/react-components';
import TabBar from './ticket/TabBar';
import ClipboardListIcon from '@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react';

// Import icons from @zendesk-ui/assets for navigation (20px)
import HomeIcon from '@zendesk-ui/assets/icons/20px/home-fill.svg?react';
import InboxIcon from '@zendesk-ui/assets/icons/20px/inbox-fill.svg?react';
import PeopleIcon from '@zendesk-ui/assets/icons/20px/people-fill.svg?react';
import BuildingIcon from '@zendesk-ui/assets/icons/20px/building-fill.svg?react';
import ShapesIcon from '@zendesk-ui/assets/icons/20px/shapes-fill.svg?react';
import FoldersIcon from '@zendesk-ui/assets/icons/20px/folders-fill.svg?react';
import SearchIcon from '@zendesk-ui/assets/icons/20px/magnifying-glass-fill.svg?react';
import HelpIcon from '@zendesk-ui/assets/icons/20px/rescue-ring-fill.svg?react';
import PlusIcon from '@zendesk-ui/assets/icons/20px/plus-fill.svg?react';
import ChangeManagementIcon from '../icons/change-management-shield-fill.svg?react';

// Import product icons for product tray
import ProductSupportIcon from '@zendesk-ui/assets/icons/20px/product-support.svg?react';
import ProductKnowledgeIcon from '@zendesk-ui/assets/icons/20px/product-knowledge.svg?react';
import ProductCommunityIcon from '@zendesk-ui/assets/icons/20px/product-community.svg?react';
import ProductChatIcon from '@zendesk-ui/assets/icons/20px/product-chat.svg?react';
import ProductVoiceIcon from '@zendesk-ui/assets/icons/20px/product-voice.svg?react';
import ProductAnalyticsIcon from '@zendesk-ui/assets/icons/20px/product-analytics.svg?react';
import ProductAdminCenterIcon from '@zendesk-ui/assets/icons/20px/product-admin-center.svg?react';

const IS_CUSTOMER_BUILD = import.meta.env.MODE === 'customer';
const CHANGE_MANAGEMENT_NAV_ICON_STYLE = {
  '--change-management-icon-cutout': PALETTE.grey[900],
} as React.CSSProperties;

interface GlobalNavProps {
  children: ReactNode;
  versionButton?: ReactNode;
  onProductSwitch?: (product: string) => void;
  isCustomerDemo?: boolean;
}

// Shared "Add" menu options — used by both the header Add button (no tabs) and
// the tab-strip "+" button (with tabs) so they show the same options in the same
// order. Only "Change request" is wired up; the rest are placeholder actions.
export const ADD_MENU_ITEMS = [
  { value: 'ticket', label: 'Ticket' },
  { value: 'user', label: 'User' },
  { value: 'organization', label: 'Organization' },
  { value: 'search', label: 'Search' },
  { value: 'it-asset', label: 'IT asset' },
  { value: 'change-request', label: 'Change request' },
];

export default function GlobalNav({
  children,
  versionButton,
  onProductSwitch,
  isCustomerDemo = false,
}: GlobalNavProps) {
  const [selectedNavItem, setSelectedNavItem] = useState('change-requests');
  const [tabs, setTabs] = useState<Array<{ id: string; name: string; preview: string; icon: React.ReactNode; isDraft: boolean }>>([]);
  const [selectedTabId, setSelectedTabId] = useState<string | null>(null);
  const [tabPendingClose, setTabPendingClose] = useState<string | null>(null);

  const handleCloseTab = (id: string) => {
    setTabs(tabs.filter(tab => tab.id !== id));
    if (selectedTabId === id) {
      setSelectedTabId(null);
    }
  };

  // Closing a draft from the tab strip is user-initiated and loses unsaved work,
  // so it needs confirmation. Everything else closes straight away, as do
  // programmatic closes (cancelling the wizard, going back).
  const handleRequestCloseTab = (id: string) => {
    if (tabs.find((tab) => tab.id === id)?.isDraft) {
      setTabPendingClose(id);
    } else {
      handleCloseTab(id);
    }
  };

  const handleConfirmCloseTab = () => {
    if (tabPendingClose) {
      handleCloseTab(tabPendingClose);
    }
    setTabPendingClose(null);
  };

  const handleOpenTab = (id: string, name: string, preview: string, isDraft = false) => {
    const existingTab = tabs.find(tab => tab.id === id);
    if (existingTab) {
      setTabs(tabs.map(tab => (tab.id === id ? { ...tab, name, preview, isDraft } : tab)));
      setSelectedTabId(id);
    } else {
      setTabs([...tabs, { id, name, preview, icon: <ClipboardListIcon />, isDraft }]);
      setSelectedTabId(id);
    }
  };

  const handleNavToChangeRequests = () => {
    setSelectedNavItem('change-requests');
    setSelectedTabId(null);
  };

  const handleAddRequest = () => {
    const draftId = `draft-${Date.now()}`;
    setSelectedNavItem('change-requests');
    setTabs([...tabs, { id: draftId, name: 'New change request', preview: '', icon: <ClipboardListIcon />, isDraft: true }]);
    setSelectedTabId(draftId);
  };

  const handleAddMenuSelect = (value: string) => {
    if (value === 'change-request') {
      handleAddRequest();
    }
  };

  const handleProductChange = (value: string) => {
    if (onProductSwitch && value === 'admin-center') {
      onProductSwitch(value);
    }
  };

  const customerMode = IS_CUSTOMER_BUILD || isCustomerDemo;
  const supportProduct = {
    value: 'support',
    label: 'Support',
    href: '#',
    icon: <ProductSupportIcon />,
    isSelected: true,
  };
  const adminProduct = {
    value: 'admin-center',
    label: 'Admin Center',
    icon: <ProductAdminCenterIcon />,
    onClick: () => handleProductChange('admin-center'),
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
  const addMenuItems = customerMode
    ? ADD_MENU_ITEMS.filter((item) => item.value === 'change-request')
    : ADD_MENU_ITEMS;
  const selectedTab = selectedTabId
    ? tabs.find((tab) => tab.id === selectedTabId)
    : undefined;
  const commentView = !selectedTab
    ? 'support:change-requests'
    : selectedTab.preview
      ? `support:change-request:${selectedTab.preview}`
      : 'support:create-change-request';

  return (
    <Product locale="en-US" products={products}>
      {/* Header */}
      <Header
        startChildren={
          <>
            {tabs.length === 0 && (
              <Header.Menu
                button={(props) => (
                  <Header.Button {...props}>
                    <PlusIcon style={{ width: 20, height: 20, color: PALETTE.grey[700] }} />
                    <span style={{ paddingInlineStart: 4, textTransform: 'capitalize', color: PALETTE.grey[700] }}>
                      Add
                    </span>
                  </Header.Button>
                )}
              >
                <Header.MenuItemGroup legend="New">
                  {addMenuItems.map((item) => (
                    <Header.MenuItem
                      key={item.value}
                      value={item.value}
                      onClick={() => handleAddMenuSelect(item.value)}
                    >
                      {item.label}
                    </Header.MenuItem>
                  ))}
                </Header.MenuItemGroup>
              </Header.Menu>
            )}
            <TabBar
              tabs={tabs}
              selectedTabId={selectedTabId}
              onSelectTab={setSelectedTabId}
              onCloseTab={handleRequestCloseTab}
              addMenuItems={addMenuItems}
              onAddSelect={handleAddMenuSelect}
            />
          </>
        }
      >
        {versionButton}
        <Header.IconButton tooltip="Search">
          <SearchIcon />
        </Header.IconButton>
        <Header.IconButton tooltip="Help">
          <HelpIcon />
        </Header.IconButton>
        <ProfileMenu name={customerMode ? "Demo user" : "User Name"} status="available">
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
              icon={<InboxIcon />}
              isCurrent={selectedNavItem === 'views'}
              onAction={() => setSelectedNavItem('views')}
            >
              Views
            </Nav.Item>

            <Nav.Item
              icon={<PeopleIcon />}
              isCurrent={selectedNavItem === 'customers'}
              onAction={() => setSelectedNavItem('customers')}
            >
              Customers
            </Nav.Item>

            <Nav.Item
              icon={<BuildingIcon />}
              isCurrent={selectedNavItem === 'organizations'}
              onAction={() => setSelectedNavItem('organizations')}
            >
              Organizations
            </Nav.Item>

            <Nav.Item
              icon={<ShapesIcon />}
              isCurrent={selectedNavItem === 'custom-objects'}
              onAction={() => setSelectedNavItem('custom-objects')}
            >
              Custom objects
            </Nav.Item>

            <Nav.Item
              icon={<FoldersIcon />}
              isCurrent={selectedNavItem === 'asset-management'}
              onAction={() => setSelectedNavItem('asset-management')}
            >
              Asset management
            </Nav.Item>
          </>
        )}

        <Nav.Item
          icon={<ChangeManagementIcon style={CHANGE_MANAGEMENT_NAV_ICON_STYLE} />}
          isCurrent={selectedNavItem === 'change-requests'}
          onAction={handleNavToChangeRequests}
        >
          Change requests
        </Nav.Item>
      </Nav>

      {/* Main Content Area */}
      <Main data-dc-view={commentView}>
        {React.cloneElement(children as React.ReactElement, {
          onOpenTab: handleOpenTab,
          selectedTabId,
          onCloseTab: handleCloseTab
        })}
      </Main>

      {tabPendingClose && (
        <ThemeProvider>
          <Modal onClose={() => setTabPendingClose(null)}>
            <Modal.Header isDanger>
              Close without saving?
              <Modal.Close aria-label="Close modal" />
            </Modal.Header>
            <Modal.Body>
              <MD>
                Closing this tab discards the unsaved changes on{' '}
                <strong style={{ fontWeight: 600 }}>
                  {tabs.find((tab) => tab.id === tabPendingClose)?.name ??
                    'this change request'}
                </strong>
                .
              </MD>
            </Modal.Body>
            <Modal.Footer
              style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}
            >
              <Button isBasic onClick={() => setTabPendingClose(null)}>
                Keep editing
              </Button>
              <Button isPrimary isDanger onClick={handleConfirmCloseTab}>
                Close without saving
              </Button>
            </Modal.Footer>
          </Modal>
        </ThemeProvider>
      )}
    </Product>
  );
}
