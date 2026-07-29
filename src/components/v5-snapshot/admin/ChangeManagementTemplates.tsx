import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button, Anchor, IconButton } from '@zendeskgarden/react-buttons';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Table } from '@zendeskgarden/react-tables';
import { Tag } from '@zendeskgarden/react-tags';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import { Tabs, TabList, Tab, TabPanel } from '@zendeskgarden/react-tabs';
import { Field, Label, Input } from '@zendeskgarden/react-forms';
import OverflowIcon from '@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react';
import SearchIcon from '@zendeskgarden/svg-icons/src/16/search-stroke.svg?react';
import ExternalLinkIcon from '@zendeskgarden/svg-icons/src/16/link-stroke.svg?react';
import PlusIcon from '@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react';

const PageWrapper = styled.div`
  padding: 32px 40px;
  background-color: ${PALETTE.white};
  min-height: 100%;
`;

const ContentInner = styled.div`
  width: 100%;
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PageHeaderWithActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 32px;
`;

const PageTitleSection = styled.div``;

const NewPlaybookButton = styled(Button)`
  flex-shrink: 0;
  white-space: nowrap;
  padding-top: 0;
  padding-bottom: 0;
  padding-left: 15px;
  padding-right: 15px;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0 0 8px 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const PageContentSection = styled.div`
  margin-bottom: 64px;
`;

const Card = styled.div`
  background-color: ${PALETTE.white};
  border: none;
  border-radius: 16px;
  overflow: hidden;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 20px 0;
  font-weight: 400;
`;

const LearnMoreLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;

  svg {
    width: 12px;
    height: 12px;
  }
`;

const TabsAndSearchWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
`;

const SearchSection = styled.div`
  margin-bottom: 24px;
  max-width: 450px;
`;

const SearchLabel = styled(Label)`
  display: block;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin-bottom: 8px;
`;

const SearchWrapper = styled.div`
  position: relative;

  svg {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${PALETTE.grey[600]};
  }

  input {
    padding-left: 36px;
  }
`;

const TabCount = styled.span`
  margin-left: 8px;
  color: ${PALETTE.grey[600]};
  font-weight: 400;
`;


interface Playbook {
  id: string;
  name: string;
  changeType: 'Standard' | 'Normal' | 'Emergency';
  category: string;
  riskLevel: string;
  status: 'active' | 'inactive';
  lastUpdated: string;
}

const defaultPlaybooks: Playbook[] = [
  {
    id: 'CHG-ACCESS-001',
    name: 'User Access Provisioning',
    changeType: 'Standard',
    category: 'Identity and Access Management',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 10, 2026',
  },
  {
    id: 'CHG-PATCH-001',
    name: 'Server Patch Deployment',
    changeType: 'Standard',
    category: 'Infrastructure',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 04, 2026',
  },
  {
    id: 'CHG-APP-001',
    name: 'Application Deployment',
    changeType: 'Normal',
    category: 'Software Deployment',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'May 28, 2026',
  },
  {
    id: 'CHG-DB-001',
    name: 'Database Schema Update',
    changeType: 'Normal',
    category: 'Database',
    riskLevel: 'High',
    status: 'active',
    lastUpdated: 'May 20, 2026',
  },
  {
    id: 'CHG-HOTFIX-001',
    name: 'Production Hotfix',
    changeType: 'Emergency',
    category: 'Incident Response',
    riskLevel: 'High',
    status: 'active',
    lastUpdated: 'May 12, 2026',
  },
  {
    id: 'CHG-FIREWALL-001',
    name: 'Firewall Rule Change',
    changeType: 'Normal',
    category: 'Network Security',
    riskLevel: 'Medium',
    status: 'inactive',
    lastUpdated: 'Jun 12, 2026',
  },
  {
    id: 'CHG-CICD-001',
    name: 'CI/CD Automated Change',
    changeType: 'Standard',
    category: 'DevOps',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Apr 30, 2026',
  },
];

export default function ChangeManagementTemplates() {
  const navigate = useNavigate();
  // Keep playbook links inside the version being viewed; an unprefixed path
  // would drop the reader onto the latest release.
  const versionMatch = window.location.pathname.match(/\/(v\d+)/);
  const adminBasePath = versionMatch ? `/${versionMatch[1]}/admin` : '/admin';
  const [playbooks] = useState<Playbook[]>(defaultPlaybooks);
  const [selectedTab, setSelectedTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleBack = () => {
    navigate(`${adminBasePath}/change-process`);
  };

  // Filter playbooks based on selected tab and search
  const filteredPlaybooks = playbooks.filter((playbook) => {
    const matchesTab =
      selectedTab === 'all' ||
      playbook.changeType.toLowerCase() === selectedTab;
    const matchesSearch =
      playbook.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      playbook.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  // Count playbooks by type
  const counts = {
    all: playbooks.length,
    standard: playbooks.filter(p => p.changeType === 'Standard').length,
    normal: playbooks.filter(p => p.changeType === 'Normal').length,
    emergency: playbooks.filter(p => p.changeType === 'Emergency').length,
  };

  const handleActivateDeactivate = (playbookId: string, currentStatus: string) => {
    // TODO: Implement activate/deactivate logic
    console.log(`Toggle status for ${playbookId} from ${currentStatus}`);
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low':
        return 'green';
      case 'medium':
        return 'yellow';
      case 'high':
        return 'red';
      default:
        return 'grey';
    }
  };

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case 'Standard':
        return 'green';
      case 'Normal':
        return 'blue';
      case 'Emergency':
        return 'red';
      default:
        return 'grey';
    }
  };

  return (
    <PageWrapper>
      <ContentInner>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <span>Change Playbooks</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitle>Change Playbooks</PageTitle>
          <PageDescription>
            Reusable playbooks that define how each change request is captured and carried through implementation,
            approval, and verification. Tie playbooks to your policy to keep every change consistent.
          </PageDescription>
          <LearnMoreLink href="#" isExternal>
            Learn about Change playbooks
            <ExternalLinkIcon />
          </LearnMoreLink>
        </PageTitleSection>
        <NewPlaybookButton isPrimary>
          <Button.StartIcon>
            <PlusIcon />
          </Button.StartIcon>
          New Playbook
        </NewPlaybookButton>
      </PageHeaderWithActions>

      <SearchSection>
        <Field>
          <SearchLabel>Search playbooks</SearchLabel>
          <SearchWrapper>
            <SearchIcon />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </SearchWrapper>
        </Field>
      </SearchSection>

      <TabsAndSearchWrapper>
        <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
          <TabList>
            <Tab item="all">
              All<TabCount>({counts.all})</TabCount>
            </Tab>
            <Tab item="standard">
              Standard<TabCount>({counts.standard})</TabCount>
            </Tab>
            <Tab item="normal">
              Normal<TabCount>({counts.normal})</TabCount>
            </Tab>
            <Tab item="emergency">
              Emergency<TabCount>({counts.emergency})</TabCount>
            </Tab>
          </TabList>
        </Tabs>
      </TabsAndSearchWrapper>

      <PageContentSection>
        <Card>
        <Table>
          <Table.Head>
            <Table.HeaderRow>
              <Table.HeaderCell width="20%">Template name</Table.HeaderCell>
              <Table.HeaderCell width="15%">Change type</Table.HeaderCell>
              <Table.HeaderCell width="20%">Category</Table.HeaderCell>
              <Table.HeaderCell width="12%">Risk level</Table.HeaderCell>
              <Table.HeaderCell width="12%">Status</Table.HeaderCell>
              <Table.HeaderCell width="13%">Last updated</Table.HeaderCell>
              <Table.HeaderCell hasOverflow width="8%"></Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
          <Table.Body>
            {filteredPlaybooks.map((playbook) => (
              <Table.Row key={playbook.id}>
                <Table.Cell>
                  <Anchor onClick={() => navigate(`${adminBasePath}/change-process/templates/${playbook.id}`)}>
                    <MD>{playbook.name}</MD>
                  </Anchor>
                </Table.Cell>
                <Table.Cell>
                  <Tag hue={getChangeTypeColor(playbook.changeType)} size="medium">
                    <span>{playbook.changeType}</span>
                  </Tag>
                </Table.Cell>
                <Table.Cell>
                  <MD>{playbook.category}</MD>
                </Table.Cell>
                <Table.Cell>
                  <Tag hue={getRiskColor(playbook.riskLevel)} size="medium">
                    <span>{playbook.riskLevel}</span>
                  </Tag>
                </Table.Cell>
                <Table.Cell>
                  <Tag hue={playbook.status === 'active' ? 'green' : undefined} size="medium">
                    <span>{playbook.status === 'active' ? 'Active' : 'Inactive'}</span>
                  </Tag>
                </Table.Cell>
                <Table.Cell>
                  <MD>{playbook.lastUpdated}</MD>
                </Table.Cell>
                <Table.Cell hasOverflow style={{ verticalAlign: 'middle' }}>
                  <Menu
                    button={props => (
                      <IconButton {...props} size="small" isBasic>
                        <OverflowIcon />
                      </IconButton>
                    )}
                    placement="bottom-end"
                  >
                    <Item value="view">View</Item>
                    <Item value="edit">Edit</Item>
                    <Item value="toggle">
                      {playbook.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Item>
                  </Menu>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
        </Card>
      </PageContentSection>
      </ContentInner>
    </PageWrapper>
  );
}
