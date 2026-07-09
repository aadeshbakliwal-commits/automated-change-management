import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  ThemeProvider,
  XXL,
  MD,
  SM,
  Span,
  PALETTE,
  DEFAULT_THEME,
  getColor,
  Button,
  Anchor,
  IconButton,
  Breadcrumb,
  Table,
  Tag,
  Menu,
  Item,
  Tabs,
  Field,
  MediaInput,
  Modal,
} from '@zendesk-ui/react-components';
import OverflowIcon from '@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react';
import SearchIcon from '@zendeskgarden/svg-icons/src/16/search-stroke.svg?react';
import ChangeTypeLabel from '../ChangeTypeLabel';

const { TabList, Tab } = Tabs;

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

const GroupHeaderCell = styled(Table.Cell)`
  background: ${PALETTE.grey[100]};
  padding: 6px 16px;
  border-top: 1px solid ${PALETTE.grey[200]};
  && { padding: 6px 16px; background: ${PALETTE.grey[100]}; }
`;

const GroupHeaderLabel = styled(SM).attrs({ tag: 'span' })`
  font-weight: 700;
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  letter-spacing: 0.6px;
`;

const GroupCount = styled(SM).attrs({ tag: 'span' })`
  color: ${PALETTE.grey[500]};
  margin-left: 6px;
`;

const UnreadDot = styled(Span)`
  display: inline-flex;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${PALETTE.blue[600]};
  flex-shrink: 0;
`;

const RISK_TOKENS: Record<string, { hue: string; shade: number }> = {
  High:   { hue: DEFAULT_THEME.colors.dangerHue,  shade: 700 },
  Medium: { hue: DEFAULT_THEME.colors.warningHue, shade: 700 },
  Low:    { hue: DEFAULT_THEME.colors.successHue, shade: 700 },
};
const getRiskToken = (risk: string) =>
  getColor({ theme: DEFAULT_THEME, hue: RISK_TOKENS[risk]?.hue ?? 'grey', shade: RISK_TOKENS[risk]?.shade ?? 600 });

const RiskPill = styled.span<{ $r: string }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: 6px;
  background: transparent;
  border: 1.5px solid ${p => getRiskToken(p.$r)};
  color: ${p => getRiskToken(p.$r)};
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
`;

const NameCell = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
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

const SearchSection = styled.div`
  margin-bottom: 20px;
  width: 400px;

  [data-garden-id='forms.input'] {
    height: 40px;
  }
`;

const SearchLabel = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px 0;
`;

const TabsRow = styled.div`
  margin-bottom: 24px;
  width: 605px;

  [data-garden-id='tabs.tablist'] {
    width: 100%;
  }
`;

/* Flora tab count badge — filled circle, blue when active, grey otherwise */
const TabBadge = styled.span<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  margin-left: 6px;
  background: ${p => p.$active ? PALETTE.blue[600] : PALETTE.grey[300]};
  color: ${p => p.$active ? PALETTE.white : PALETTE.grey[700]};
`;


interface Playbook {
  id: string;
  name: string;
  changeType: 'Standard' | 'Normal' | 'Emergency';
  category: string;
  riskLevel: string;
  status: 'active' | 'inactive' | 'draft' | 'archived';
  lastUpdated: string;
  shortDescription: string;
  serviceImpact: string;
  approvalsRequired: boolean;
  opened?: boolean;
}

export const defaultPlaybooks: Playbook[] = [
  {
    id: 'CHG-ACCESS-001',
    name: 'User Access Provisioning',
    changeType: 'Standard',
    category: 'Identity and Access Management',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 10, 2026',
    shortDescription: 'Grant or modify user access to systems and applications.',
    serviceImpact: 'None – no downtime expected',
    approvalsRequired: false,
  },
  {
    id: 'CHG-PATCH-001',
    name: 'Server Patch Deployment',
    changeType: 'Standard',
    category: 'Infrastructure',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 04, 2026',
    shortDescription: 'Apply routine security and OS patches to servers.',
    serviceImpact: 'Low – brief reboot during maintenance window',
    approvalsRequired: false,
  },
  {
    id: 'CHG-APP-001',
    name: 'Application Deployment',
    changeType: 'Normal',
    category: 'Software Deployment',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'May 28, 2026',
    shortDescription: 'Release a new application version to production.',
    serviceImpact: 'Moderate – possible short service interruption',
    approvalsRequired: true,
  },
  {
    id: 'CHG-DB-001',
    name: 'Database Schema Update',
    changeType: 'Normal',
    category: 'Database',
    riskLevel: 'High',
    status: 'active',
    lastUpdated: 'May 20, 2026',
    shortDescription: 'Modify database schema or run data migrations.',
    serviceImpact: 'High – database unavailable during migration',
    approvalsRequired: true,
  },
  {
    id: 'CHG-HOTFIX-001',
    name: 'Production Hotfix',
    changeType: 'Emergency',
    category: 'Incident Response',
    riskLevel: 'High',
    status: 'draft',
    lastUpdated: 'May 12, 2026',
    shortDescription: 'Deploy an urgent fix to resolve a production incident.',
    serviceImpact: 'High – affects live production services',
    approvalsRequired: true,
    opened: false,
  },
  {
    id: 'CHG-MOBILE-001',
    name: 'Mobile App Release',
    changeType: 'Normal',
    category: 'Application',
    riskLevel: 'Medium',
    status: 'draft',
    lastUpdated: 'Jun 28, 2026',
    shortDescription: 'Coordinate a structured mobile app release across iOS and Android.',
    serviceImpact: 'Low – rolling deployment with feature flags',
    approvalsRequired: true,
    opened: false,
  },
  {
    id: 'CHG-FIREWALL-001',
    name: 'Firewall Rule Change',
    changeType: 'Normal',
    category: 'Network Security',
    riskLevel: 'Medium',
    status: 'inactive',
    lastUpdated: 'Jun 12, 2026',
    shortDescription: 'Add or modify firewall rules and network policies.',
    serviceImpact: 'Moderate – potential connectivity changes',
    approvalsRequired: true,
  },
  {
    id: 'CHG-CICD-001',
    name: 'CI/CD Automated Change',
    changeType: 'Standard',
    category: 'DevOps',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Apr 30, 2026',
    shortDescription: 'Automated deployment through the CI/CD pipeline.',
    serviceImpact: 'Minimal – automated rollout with rollback',
    approvalsRequired: false,
  },
  {
    id: 'CHG-NET-001',
    name: 'Network Switch Upgrade',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'Jun 08, 2026',
    shortDescription: 'Upgrade firmware or replace network switches.',
    serviceImpact: 'Moderate – brief network interruption',
    approvalsRequired: true,
  },
  {
    id: 'CHG-SSL-001',
    name: 'SSL Certificate Renewal',
    changeType: 'Standard',
    category: 'Security',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'Jun 06, 2026',
    shortDescription: 'Renew or rotate TLS/SSL certificates.',
    serviceImpact: 'None – no downtime expected',
    approvalsRequired: false,
  },
  {
    id: 'CHG-LB-001',
    name: 'Load Balancer Reconfiguration',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'Jun 02, 2026',
    shortDescription: 'Adjust load balancer pools, routing, or health checks.',
    serviceImpact: 'Moderate – possible short traffic disruption',
    approvalsRequired: true,
  },
  {
    id: 'CHG-STOR-001',
    name: 'Storage Capacity Expansion',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'Medium',
    status: 'active',
    lastUpdated: 'May 30, 2026',
    shortDescription: 'Add or expand storage volumes and capacity.',
    serviceImpact: 'Low – performed online where supported',
    approvalsRequired: true,
  },
  {
    id: 'CHG-OS-001',
    name: 'OS Version Upgrade',
    changeType: 'Normal',
    category: 'Infrastructure',
    riskLevel: 'High',
    status: 'active',
    lastUpdated: 'May 24, 2026',
    shortDescription: 'Upgrade the operating system to a new major version.',
    serviceImpact: 'High – reboot and downtime required',
    approvalsRequired: true,
  },
  {
    id: 'CHG-DNS-001',
    name: 'DNS Record Update',
    changeType: 'Standard',
    category: 'Network',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'May 18, 2026',
    shortDescription: 'Create or update DNS records and zones.',
    serviceImpact: 'Low – propagation delay possible',
    approvalsRequired: false,
  },
  {
    id: 'CHG-BACKUP-001',
    name: 'Backup Policy Change',
    changeType: 'Standard',
    category: 'Data Management',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'May 14, 2026',
    shortDescription: 'Modify backup schedules, retention, or targets.',
    serviceImpact: 'None – no downtime expected',
    approvalsRequired: false,
  },
  {
    id: 'CHG-CLOUD-001',
    name: 'Cloud Resource Scaling',
    changeType: 'Standard',
    category: 'Cloud',
    riskLevel: 'Low',
    status: 'active',
    lastUpdated: 'May 08, 2026',
    shortDescription: 'Scale cloud compute or managed service capacity.',
    serviceImpact: 'Minimal – elastic scaling with no downtime',
    approvalsRequired: false,
  },
  {
    id: 'CHG-LEGACY-001',
    name: 'Legacy VPN Configuration',
    changeType: 'Normal',
    category: 'Network',
    riskLevel: 'Low',
    status: 'archived',
    lastUpdated: 'Jan 12, 2026',
    shortDescription: 'Retired VPN configuration process, replaced by Zero Trust.',
    serviceImpact: 'None',
    approvalsRequired: false,
  },
];

interface ChangeManagementTemplatesProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementTemplates(props: ChangeManagementTemplatesProps = {}) {
  return (
    <ThemeProvider>
      <ChangeManagementTemplatesContent {...props} />
    </ThemeProvider>
  );
}

function ChangeManagementTemplatesContent({ copilotMessageHandler }: ChangeManagementTemplatesProps = {}) {
  const navigate = useNavigate();
  const [playbooks] = useState<Playbook[]>(defaultPlaybooks);
  const [selectedTab, setSelectedTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const RISK_ORDER: Record<string, number> = { Low: 0, Medium: 1, High: 2 };
  const STATUS_ORDER: Record<string, number> = { draft: 0, active: 1, inactive: 2, archived: 3 };

  // Filter playbooks based on selected tab and search
  const filteredPlaybooks = playbooks.filter((playbook) => {
    const matchesTab =
      selectedTab === 'all' ||
      playbook.changeType.toLowerCase() === selectedTab;
    const matchesSearch =
      playbook.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      playbook.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  }).slice().sort((a, b) => {
    if (!sortColumn) return (STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0);
    const dir = sortDirection === 'asc' ? 1 : -1;
    switch (sortColumn) {
      case 'name':        return a.name.localeCompare(b.name) * dir;
      case 'changeType':  return a.changeType.localeCompare(b.changeType) * dir;
      case 'category':    return a.category.localeCompare(b.category) * dir;
      case 'riskLevel':   return ((RISK_ORDER[a.riskLevel] ?? 0) - (RISK_ORDER[b.riskLevel] ?? 0)) * dir;
      case 'status':      return ((STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0)) * dir;
      case 'lastUpdated': return a.lastUpdated.localeCompare(b.lastUpdated) * dir;
      default: return 0;
    }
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

  // Deactivate / activate confirmation modals
  const [playbookToDeactivate, setPlaybookToDeactivate] = useState<Playbook | null>(null);
  const [playbookToActivate, setPlaybookToActivate] = useState<Playbook | null>(null);

  const handleMenuSelect = (value: string, playbook: Playbook) => {
    switch (value) {
      case 'view':
      case 'edit':
        navigate(`/admin/change-process/templates/${playbook.id}`);
        break;
      case 'clone':
        navigate(`/admin/change-process/templates/${playbook.id}`);
        if (copilotMessageHandler) {
          copilotMessageHandler.openCopilot();
          copilotMessageHandler.sendMessage(`Clone the "${playbook.name}" playbook`);
        }
        break;
      case 'deactivate':
        setPlaybookToDeactivate(playbook);
        break;
      case 'activate':
        setPlaybookToActivate(playbook);
        break;
      default:
        break;
    }
  };

  const handleConfirmDeactivate = () => {
    if (playbookToDeactivate) {
      handleActivateDeactivate(playbookToDeactivate.id, playbookToDeactivate.status);
    }
    setPlaybookToDeactivate(null);
  };

  const handleConfirmActivate = () => {
    if (playbookToActivate) {
      handleActivateDeactivate(playbookToActivate.id, playbookToActivate.status);
    }
    setPlaybookToActivate(null);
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
          <PageTitle>Change playbooks</PageTitle>
          <PageDescription>
            Connect a playbook to a policy to define how a change request is implemented, approved, and verified.
          </PageDescription>
          <LearnMoreLink href="#" isExternal>
            Learn about Change playbooks
          </LearnMoreLink>
        </PageTitleSection>
        <NewPlaybookButton isPrimary>
          Create new playbook
        </NewPlaybookButton>
      </PageHeaderWithActions>

      <SearchSection>
        <SearchLabel>Search playbooks</SearchLabel>
        <Field>
          <MediaInput
            start={<SearchIcon />}
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
          />
        </Field>
      </SearchSection>

      <TabsRow>
        <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
          <TabList>
            <Tab item="all">
              All<TabBadge $active={selectedTab === 'all'}>{counts.all}</TabBadge>
            </Tab>
            <Tab item="standard">
              Standard<TabBadge $active={selectedTab === 'standard'}>{counts.standard}</TabBadge>
            </Tab>
            <Tab item="normal">
              Normal<TabBadge $active={selectedTab === 'normal'}>{counts.normal}</TabBadge>
            </Tab>
            <Tab item="emergency">
              Emergency<TabBadge $active={selectedTab === 'emergency'}>{counts.emergency}</TabBadge>
            </Tab>
          </TabList>
        </Tabs>
      </TabsRow>

      <PageContentSection>
        <Card>
        <Table>
          <Table.Head>
            <Table.HeaderRow>
              <Table.HeaderCell width="20%">
                <Table.SortableCell sort={sortColumn === 'name' ? sortDirection : undefined} onClick={() => handleSort('name')}>Playbook name</Table.SortableCell>
              </Table.HeaderCell>
              <Table.HeaderCell width="15%">
                <Table.SortableCell sort={sortColumn === 'changeType' ? sortDirection : undefined} onClick={() => handleSort('changeType')}>Change type</Table.SortableCell>
              </Table.HeaderCell>
              <Table.HeaderCell width="20%">
                <Table.SortableCell sort={sortColumn === 'category' ? sortDirection : undefined} onClick={() => handleSort('category')}>Category</Table.SortableCell>
              </Table.HeaderCell>
              <Table.HeaderCell width="12%">
                <Table.SortableCell sort={sortColumn === 'riskLevel' ? sortDirection : undefined} onClick={() => handleSort('riskLevel')}>Risk level</Table.SortableCell>
              </Table.HeaderCell>
              <Table.HeaderCell width="12%">
                <Table.SortableCell sort={sortColumn === 'status' ? sortDirection : undefined} onClick={() => handleSort('status')}>Status</Table.SortableCell>
              </Table.HeaderCell>
              <Table.HeaderCell width="13%">
                <Table.SortableCell sort={sortColumn === 'lastUpdated' ? sortDirection : undefined} onClick={() => handleSort('lastUpdated')}>Last updated</Table.SortableCell>
              </Table.HeaderCell>
              <Table.HeaderCell hasOverflow width="8%"></Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
          <Table.Body>
            {(() => {
              const STATUS_HUE: Record<string, string | undefined> = {
                active: 'green', draft: undefined, inactive: undefined, archived: undefined,
              };
              const labels: Record<string, string> = { active: 'Active', draft: 'Draft', inactive: 'Inactive', archived: 'Archived' };
              const groups: Array<{ key: string; label: string; items: typeof filteredPlaybooks }> = [
                { key: 'draft',    label: 'Draft',    items: filteredPlaybooks.filter(p => p.status === 'draft') },
                { key: 'active',   label: 'Active',   items: filteredPlaybooks.filter(p => p.status === 'active') },
                { key: 'inactive', label: 'Inactive', items: filteredPlaybooks.filter(p => p.status === 'inactive') },
                { key: 'archived', label: 'Archived', items: filteredPlaybooks.filter(p => p.status === 'archived') },
              ].filter(g => g.items.length > 0);

              return groups.map(group => (
                <>
                  <Table.Row key={`group-${group.key}`} style={{ cursor: 'default' }}>
                    <GroupHeaderCell colSpan={7}>
                      <GroupHeaderLabel>{group.label}</GroupHeaderLabel>
                      <GroupCount>({group.items.length})</GroupCount>
                    </GroupHeaderCell>
                  </Table.Row>
                  {group.items.map(playbook => (
                    <Table.Row key={playbook.id} style={playbook.status === 'archived' ? { opacity: 0.6 } : undefined}>
                      <Table.Cell>
                        <NameCell>
                          <Anchor onClick={() => navigate(`/admin/change-process/templates/${playbook.id}`)}>
                            <MD>{playbook.name}</MD>
                          </Anchor>
                        </NameCell>
                      </Table.Cell>
                      <Table.Cell>
                        <ChangeTypeLabel type={playbook.changeType} />
                      </Table.Cell>
                      <Table.Cell>
                        <MD>{playbook.category}</MD>
                      </Table.Cell>
                      <Table.Cell>
                        <RiskPill $r={playbook.riskLevel}>{playbook.riskLevel}</RiskPill>
                      </Table.Cell>
                      <Table.Cell>
                        <Tag size="medium" hue={STATUS_HUE[playbook.status]}>
                          <span>{labels[playbook.status] ?? 'Inactive'}</span>
                        </Tag>
                      </Table.Cell>
                      <Table.Cell>
                        <MD>{playbook.lastUpdated}</MD>
                      </Table.Cell>
                      <Table.Cell hasOverflow style={{ verticalAlign: 'middle' }}>
                        {playbook.status !== 'archived' && (
                          <Menu
                            button={props => (
                              <IconButton {...props} size="small" isBasic>
                                <OverflowIcon />
                              </IconButton>
                            )}
                            placement="bottom-end"
                            onChange={(changes: { value?: string }) => {
                              if (changes.value) handleMenuSelect(changes.value, playbook);
                            }}
                          >
                            <Item value="view">View</Item>
                            {playbook.status === 'active' && <Item value="clone">Clone</Item>}
                            {playbook.status === 'draft' && <Item value="edit">Edit</Item>}
                            {playbook.status === 'active' && <Item value="deactivate">Deactivate</Item>}
                            {playbook.status === 'inactive' && <Item value="activate">Activate</Item>}
                          </Menu>
                        )}
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </>
              ));
            })()}
          </Table.Body>
        </Table>
        </Card>
      </PageContentSection>
      </ContentInner>

      {playbookToDeactivate && (
        <Modal onClose={() => setPlaybookToDeactivate(null)}>
          <Modal.Header isDanger>Deactivate playbook</Modal.Header>
          <Modal.Body>
            Are you sure you want to deactivate the “{playbookToDeactivate.name}” playbook?
            It will no longer be available for new change requests. You can reactivate it later.
          </Modal.Body>
          <Modal.Footer>
            <Modal.FooterItem>
              <Button isBasic onClick={() => setPlaybookToDeactivate(null)}>
                No, keep active
              </Button>
            </Modal.FooterItem>
            <Modal.FooterItem>
              <Button isPrimary isDanger onClick={handleConfirmDeactivate}>
                Yes, deactivate
              </Button>
            </Modal.FooterItem>
          </Modal.Footer>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}

      {playbookToActivate && (
        <Modal onClose={() => setPlaybookToActivate(null)}>
          <Modal.Header>Activate playbook</Modal.Header>
          <Modal.Body>
            Activate the “{playbookToActivate.name}” playbook? Once active, it will be
            available for new change requests.
          </Modal.Body>
          <Modal.Footer>
            <Modal.FooterItem>
              <Button isBasic onClick={() => setPlaybookToActivate(null)}>
                Cancel
              </Button>
            </Modal.FooterItem>
            <Modal.FooterItem>
              <Button isPrimary onClick={handleConfirmActivate}>
                Activate
              </Button>
            </Modal.FooterItem>
          </Modal.Footer>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}
    </PageWrapper>
  );
}
