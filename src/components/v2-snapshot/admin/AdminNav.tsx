import React, { type ReactNode, useState } from 'react';
import {
  Product,
  Header,
  Nav,
  Subnav,
  Main,
  ProfileMenu,
} from '@zendesk-ui/navigation';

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
import CheckSquareIcon from '@zendesk-ui/assets/icons/20px/check-square-fill.svg?react';
import RocketIcon from '@zendesk-ui/assets/icons/20px/rocket-fill.svg?react';
import GearIcon from '@zendesk-ui/assets/icons/20px/gear-fill.svg?react';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-fill.svg?react';
import DatabaseIcon from '@zendesk-ui/assets/icons/20px/database-fill.svg?react';
import CalendarIcon from '@zendesk-ui/assets/icons/20px/calendar-fill.svg?react';
import SearchIcon from '@zendesk-ui/assets/icons/20px/magnifying-glass-fill.svg?react';
import HelpIcon from '@zendesk-ui/assets/icons/20px/rescue-ring-fill.svg?react';

// Import product icons for product tray
import ProductSupportIcon from '@zendesk-ui/assets/icons/20px/product-support.svg?react';
import ProductKnowledgeIcon from '@zendesk-ui/assets/icons/20px/product-knowledge.svg?react';
import ProductCommunityIcon from '@zendesk-ui/assets/icons/20px/product-community.svg?react';
import ProductChatIcon from '@zendesk-ui/assets/icons/20px/product-chat.svg?react';
import ProductVoiceIcon from '@zendesk-ui/assets/icons/20px/product-voice.svg?react';
import ProductAnalyticsIcon from '@zendesk-ui/assets/icons/20px/product-analytics.svg?react';
import ProductAdminCenterIcon from '@zendesk-ui/assets/icons/20px/product-admin-center.svg?react';

interface AdminNavProps {
  children: ReactNode;
  onProductSwitch?: (product: string) => void;
}

export default function AdminNav({ children, onProductSwitch }: AdminNavProps) {
  const [selectedNavItem, setSelectedNavItem] = useState('itsm');
  const [selectedSubnavItem, setSelectedSubnavItem] = useState('change-management');

  const handleProductChange = (value: string) => {
    if (onProductSwitch && value === 'support') {
      onProductSwitch(value);
    }
  };

  const products = [
    { value: 'support', label: 'Support', icon: <ProductSupportIcon />, onClick: () => handleProductChange('support') },
    { value: 'knowledge', label: 'Knowledge', href: '#', icon: <ProductKnowledgeIcon /> },
    { value: 'community', label: 'Community', href: '#', icon: <ProductCommunityIcon /> },
    { value: 'chat', label: 'Chat', href: '#', icon: <ProductChatIcon /> },
    { value: 'voice', label: 'Voice', href: '#', icon: <ProductVoiceIcon /> },
    { value: 'analytics', label: 'Analytics', href: '#', icon: <ProductAnalyticsIcon /> },
    { value: 'admin-center', label: 'Admin center', href: '/admin', icon: <ProductAdminCenterIcon />, isSelected: true },
  ];

  return (
    <Product locale="en-US" products={products}>
      {/* Header */}
      <Header>
        <Header.IconButton tooltip="Search">
          <SearchIcon />
        </Header.IconButton>
        <Header.IconButton tooltip="Help">
          <HelpIcon />
        </Header.IconButton>
        <ProfileMenu name="User Name" status="available">
          <ProfileMenu.Item value="profile">Profile</ProfileMenu.Item>
          <ProfileMenu.Item value="settings">Settings</ProfileMenu.Item>
          <ProfileMenu.Item value="signout">Sign out</ProfileMenu.Item>
        </ProfileMenu>
      </Header>

      {/* Main Navigation */}
      <Nav>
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

        <Nav.Item
          icon={<CheckSquareIcon />}
          isCurrent={selectedNavItem === 'itsm'}
          onAction={() => setSelectedNavItem('itsm')}
        >
          IT service management
        </Nav.Item>

        <Nav.Separator />

        <Nav.Item
          icon={<RocketIcon />}
          isCurrent={selectedNavItem === 'apis'}
          onAction={() => setSelectedNavItem('apis')}
        >
          APIs
        </Nav.Item>
      </Nav>

      {/* Subnavigation for IT Assets */}
      {selectedNavItem === 'it-assets' && (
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

      {/* Subnavigation for IT Service Management */}
      {selectedNavItem === 'itsm' && (
        <Subnav header="IT service management">
          <Subnav.ItemGroup legend="Service catalog">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'catalog-overview'}
              onAction={() => setSelectedSubnavItem('catalog-overview')}
            >
              Overview
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'catalog-services'}
              onAction={() => setSelectedSubnavItem('catalog-services')}
            >
              Services
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'catalog-categories'}
              onAction={() => setSelectedSubnavItem('catalog-categories')}
            >
              Categories
            </Subnav.Item>
          </Subnav.ItemGroup>

          <Subnav.ItemGroup legend="Change management">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-management'}
              onAction={() => setSelectedSubnavItem('change-management')}
            >
              Change management
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-templates'}
              onAction={() => setSelectedSubnavItem('change-templates')}
            >
              Change types and templates
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-rules'}
              onAction={() => setSelectedSubnavItem('change-rules')}
            >
              Rules
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-schedules'}
              onAction={() => setSelectedSubnavItem('change-schedules')}
            >
              Schedules
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'change-permissions'}
              onAction={() => setSelectedSubnavItem('change-permissions')}
            >
              Permissions
            </Subnav.Item>
          </Subnav.ItemGroup>

          <Subnav.ItemGroup legend="Incident management">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'incident-overview'}
              onAction={() => setSelectedSubnavItem('incident-overview')}
            >
              Overview
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'incident-settings'}
              onAction={() => setSelectedSubnavItem('incident-settings')}
            >
              Settings
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'incident-workflows'}
              onAction={() => setSelectedSubnavItem('incident-workflows')}
            >
              Workflows
            </Subnav.Item>
          </Subnav.ItemGroup>

          <Subnav.ItemGroup legend="Problem management">
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'problem-overview'}
              onAction={() => setSelectedSubnavItem('problem-overview')}
            >
              Overview
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'problem-settings'}
              onAction={() => setSelectedSubnavItem('problem-settings')}
            >
              Settings
            </Subnav.Item>
            <Subnav.Item
              isCurrent={selectedSubnavItem === 'problem-workflows'}
              onAction={() => setSelectedSubnavItem('problem-workflows')}
            >
              Workflows
            </Subnav.Item>
          </Subnav.ItemGroup>
        </Subnav>
      )}

      {/* Main Content Area */}
      <Main>
        {React.cloneElement(children as React.ReactElement, {
          selectedSubnavItem
        })}
      </Main>
    </Product>
  );
}
