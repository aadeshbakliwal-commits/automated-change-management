import { useState } from 'react';
import styled from 'styled-components';
import { Button, Anchor, IconButton } from '@zendeskgarden/react-buttons';
import { Table } from '@zendeskgarden/react-tables';
import { Input, Field, Label, Checkbox } from '@zendeskgarden/react-forms';
import { Tag } from '@zendeskgarden/react-tags';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import { XXL, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Drawer } from '@zendeskgarden/react-modals';
import ChangeRequestCreationModal from './ticket/ChangeRequestCreationModal';
import SearchIcon from '@zendeskgarden/svg-icons/src/16/search-stroke.svg?react';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import ChevronLeftIcon from '@zendeskgarden/svg-icons/src/12/chevron-left-stroke.svg?react';
import FilterIcon from '@zendeskgarden/svg-icons/src/16/adjust-stroke.svg?react';

const Container = styled.div`
  display: flex;
  height: 100%;
  background: #f8f9f9;
`;

const Sidebar = styled.aside`
  width: 331px;
  background: white;
  border-right: 1px solid #d8dcde;
  overflow-y: auto;
  padding: 7px 0 0;
`;

const SidebarInner = styled.div`
  padding: 13px 0 0;
`;

const SidebarHeader = styled.div`
  padding: 20px 0 8px;
  margin: 0 16px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  border-bottom: 1px solid rgb(216, 220, 222);
`;

const SidebarTitle = styled(MD)`
  color: rgb(41, 50, 57);
  margin: 0 16px;
  font-weight: 600;
  font-size: 14px;
`;

const SidebarButtonContainer = styled.div`
  margin: 0;
  padding: 0;
`;

const SidebarNav = styled.nav`
  padding: 0;
`;

const ViewsList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 16px;
`;

const ViewItem = styled.li.withConfig({
  shouldForwardProp: (prop) => prop !== 'isActive'
})<{ isActive?: boolean }>`
  margin: 0;
  padding: 0;
  background: ${p => p.isActive ? 'rgba(31, 115, 183, 0.16)' : 'rgb(255, 255, 255)'};
  border-radius: 4px;
  transition: box-shadow 0.1s ease-in-out;
  list-style: none;

  &:hover {
    background: ${p => p.isActive ? 'rgba(31, 115, 183, 0.16)' : 'rgba(31, 115, 183, 0.08)'};
  }
`;

const ViewLink = styled.a<{ isActive?: boolean }>`
  display: block;
  padding: 8px 16px;
  color: rgb(41, 50, 57);
  text-decoration: none;
  cursor: pointer;
  font-size: 14px;
  line-height: 18px;
  font-weight: ${p => p.isActive ? 600 : 400};
`;

const MainArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 40px 30px;
  background: white;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${p => p.theme.space.xxl};
`;

const HeaderLeft = styled.div`
  flex: 1;
`;

const HeaderRight = styled.div`
  display: flex;
  gap: ${p => p.theme.space.xs};
`;

const SearchSection = styled.div`
  margin-bottom: ${p => p.theme.space.lg};
`;

const SearchRow = styled.div`
  display: flex;
  gap: ${p => p.theme.space.xs};
  max-width: 500px;
`;

const SearchInputWrapper = styled.div`
  position: relative;
  flex: 1;
  max-width: 400px;
`;

const SearchIconWrapper = styled.div`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${PALETTE.grey[600]};
  display: flex;
  align-items: center;
  pointer-events: none;
`;

const StyledSearchInput = styled(Input)`
  padding-left: 36px;
`;

const StyledHeaderCell = styled(Table.HeaderCell)`
  th {
    padding-left: 0;
    padding-right: 0;
  }
`;

const StyledTableHead = styled(Table.Head)`
  && {
    background: white !important;
  }

  && tr {
    background: white !important;
    position: sticky;
    top: 0;
    z-index: 10;
    box-shadow: 0 -40px 0 0 white;
  }

  && th {
    background: white !important;
  }
`;



interface ChangeRequest {
  id: string;
  subject: string;
  type: string;
  status: string;
  risk: number;
  scheduled: string;
  owner: string;
}

const MOCK_DATA: ChangeRequest[] = [
  {
    id: 'CHG-1234',
    subject: 'Auth Service Upgrade - Q2 2026',
    type: 'Standard',
    status: 'Review',
    risk: 35,
    scheduled: '2026-05-15 02:00 UTC',
    owner: 'Alex Smith'
  },
  {
    id: 'CHG-1235',
    subject: 'Database Migration - Prod',
    type: 'Major',
    status: 'Scheduled',
    risk: 75,
    scheduled: '2026-05-20 01:00 UTC',
    owner: 'Jordan Lee'
  },
  {
    id: 'CHG-1236',
    subject: 'SSL Certificate Renewal',
    type: 'Standard',
    status: 'Implementation',
    risk: 15,
    scheduled: '2026-05-14 03:00 UTC',
    owner: 'Sam Taylor'
  },
  {
    id: 'CHG-1237',
    subject: 'Load Balancer Configuration Update',
    type: 'Normal',
    status: 'Draft',
    risk: 45,
    scheduled: '2026-05-22 02:30 UTC',
    owner: 'Riley Green'
  },
  {
    id: 'CHG-1238',
    subject: 'API Gateway Patch',
    type: 'Standard',
    status: 'Complete',
    risk: 25,
    scheduled: '2026-05-10 01:00 UTC',
    owner: 'Casey Brown'
  },
  {
    id: 'CHG-1239',
    subject: 'Redis Cache Cluster Expansion',
    type: 'Major',
    status: 'Review',
    risk: 55,
    scheduled: '2026-05-18 04:00 UTC',
    owner: 'Morgan Chen'
  },
  {
    id: 'CHG-1240',
    subject: 'CDN Configuration Update - APAC Region',
    type: 'Standard',
    status: 'Scheduled',
    risk: 30,
    scheduled: '2026-05-21 00:00 UTC',
    owner: 'Taylor Kim'
  },
  {
    id: 'CHG-1241',
    subject: 'Security Patch - Web Application Firewall',
    type: 'Emergency',
    status: 'Implementation',
    risk: 85,
    scheduled: '2026-05-14 06:00 UTC',
    owner: 'Alex Smith'
  },
  {
    id: 'CHG-1242',
    subject: 'Kubernetes Cluster Upgrade to v1.28',
    type: 'Major',
    status: 'Draft',
    risk: 70,
    scheduled: '2026-05-25 03:00 UTC',
    owner: 'Jordan Lee'
  },
  {
    id: 'CHG-1243',
    subject: 'Email Service Provider Migration',
    type: 'Standard',
    status: 'Complete',
    risk: 40,
    scheduled: '2026-05-08 02:00 UTC',
    owner: 'Casey Brown'
  },
  {
    id: 'CHG-1244',
    subject: 'Network Firewall Rule Update',
    type: 'Normal',
    status: 'Review',
    risk: 20,
    scheduled: '2026-05-16 01:30 UTC',
    owner: 'Sam Taylor'
  },
  {
    id: 'CHG-1245',
    subject: 'Monitoring System Enhancement - Grafana Dashboards',
    type: 'Standard',
    status: 'Scheduled',
    risk: 10,
    scheduled: '2026-05-19 05:00 UTC',
    owner: 'Riley Green'
  },
  {
    id: 'CHG-1246',
    subject: 'Payment Gateway Integration - Stripe API v2',
    type: 'Major',
    status: 'Implementation',
    risk: 60,
    scheduled: '2026-05-14 07:00 UTC',
    owner: 'Morgan Chen'
  },
  {
    id: 'CHG-1247',
    subject: 'Backup System Verification and Testing',
    type: 'Standard',
    status: 'Draft',
    risk: 15,
    scheduled: '2026-05-23 04:00 UTC',
    owner: 'Taylor Kim'
  },
  {
    id: 'CHG-1248',
    subject: 'DNS Records Update - New Subdomain',
    type: 'Normal',
    status: 'Complete',
    risk: 5,
    scheduled: '2026-05-09 01:00 UTC',
    owner: 'Alex Smith'
  },
  {
    id: 'CHG-1249',
    subject: 'Application Performance Optimization - Backend Services',
    type: 'Standard',
    status: 'Review',
    risk: 35,
    scheduled: '2026-05-17 03:00 UTC',
    owner: 'Jordan Lee'
  },
  {
    id: 'CHG-1250',
    subject: 'Data Retention Policy Implementation',
    type: 'Major',
    status: 'Scheduled',
    risk: 50,
    scheduled: '2026-05-24 02:00 UTC',
    owner: 'Casey Brown'
  },
  {
    id: 'CHG-1251',
    subject: 'Log Aggregation Service Deployment',
    type: 'Standard',
    status: 'Implementation',
    risk: 25,
    scheduled: '2026-05-14 08:00 UTC',
    owner: 'Sam Taylor'
  }
];

const getStatusHue = (status: string) => {
  switch (status) {
    case 'Draft': return 'grey';
    case 'Review': return 'blue';
    case 'Scheduled': return 'purple';
    case 'Implementation': return 'orange';
    case 'Complete': return 'green';
    default: return 'grey';
  }
};

const getRiskLevel = (risk: number) => {
  if (risk >= 70) return { level: 'High', hue: 'red' as const };
  if (risk >= 40) return { level: 'Medium', hue: 'yellow' as const };
  return { level: 'Low', hue: 'green' as const };
};

interface ChangeRequestsListProps {
  onSelectRequest: (id: string, subject: string) => void;
  onCreateRequest?: () => void;
}

export default function ChangeRequestsList({ onSelectRequest, onCreateRequest }: ChangeRequestsListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedView, setSelectedView] = useState('all');
  const [data] = useState<ChangeRequest[]>(MOCK_DATA);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedRiskLevels, setSelectedRiskLevels] = useState<string[]>([]);
  const [scheduledDateStart, setScheduledDateStart] = useState('');
  const [scheduledDateEnd, setScheduledDateEnd] = useState('');

  const filteredData = data.filter(item => {
    // Filter by search query
    const matchesSearch = item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter by type
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(item.type);

    // Filter by risk level
    const riskInfo = getRiskLevel(item.risk);
    const matchesRisk = selectedRiskLevels.length === 0 || selectedRiskLevels.includes(riskInfo.level);

    // Filter by scheduled date range
    let matchesScheduledDate = true;
    if (scheduledDateStart || scheduledDateEnd) {
      const itemDate = new Date(item.scheduled);
      if (scheduledDateStart) {
        const startDate = new Date(scheduledDateStart);
        matchesScheduledDate = matchesScheduledDate && itemDate >= startDate;
      }
      if (scheduledDateEnd) {
        const endDate = new Date(scheduledDateEnd);
        matchesScheduledDate = matchesScheduledDate && itemDate <= endDate;
      }
    }

    // Filter by selected view
    let matchesView = true;
    if (selectedView === 'draft') {
      matchesView = item.status === 'Draft';
    } else if (selectedView === 'review') {
      matchesView = item.status === 'Review';
    } else if (selectedView === 'scheduled') {
      matchesView = item.status === 'Scheduled';
    } else if (selectedView === 'implementation') {
      matchesView = item.status === 'Implementation';
    } else if (selectedView === 'complete') {
      matchesView = item.status === 'Complete';
    }

    return matchesSearch && matchesType && matchesRisk && matchesScheduledDate && matchesView;
  });

  // Group data by status first
  const groupedDataUnsorted = filteredData.reduce((acc, item) => {
    if (!acc[item.status]) {
      acc[item.status] = [];
    }
    acc[item.status].push(item);
    return acc;
  }, {} as Record<string, ChangeRequest[]>);

  // Sort items within each group
  const groupedData = Object.entries(groupedDataUnsorted).reduce((acc, [status, items]) => {
    const sortedItems = [...items].sort((a, b) => {
      if (!sortColumn) return 0;

      let aValue: string | number = '';
      let bValue: string | number = '';

      switch (sortColumn) {
        case 'id':
          aValue = a.id;
          bValue = b.id;
          break;
        case 'subject':
          aValue = a.subject;
          bValue = b.subject;
          break;
        case 'type':
          aValue = a.type;
          bValue = b.type;
          break;
        case 'risk':
          aValue = a.risk;
          bValue = b.risk;
          break;
        case 'scheduled':
          aValue = a.scheduled;
          bValue = b.scheduled;
          break;
        case 'owner':
          aValue = a.owner;
          bValue = b.owner;
          break;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return sortDirection === 'asc'
          ? (aValue as number) - (bValue as number)
          : (bValue as number) - (aValue as number);
      }
    });

    acc[status] = sortedItems;
    return acc;
  }, {} as Record<string, ChangeRequest[]>);

  // Fixed order for status groups
  const statusOrder = ['Draft', 'Review', 'Scheduled', 'Implementation', 'Complete'];
  const orderedGroupedData = statusOrder.reduce((acc, status) => {
    if (groupedData[status]) {
      acc[status] = groupedData[status];
    }
    return acc;
  }, {} as Record<string, ChangeRequest[]>);

  // Calculate total count for display
  const totalCount = Object.values(orderedGroupedData).reduce((sum, items) => sum + items.length, 0);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const views = [
    { id: 'all', label: 'All change requests', count: data.length },
    { id: 'draft', label: 'Draft', count: data.filter(d => d.status === 'Draft').length },
    { id: 'review', label: 'In review', count: data.filter(d => d.status === 'Review').length },
    { id: 'scheduled', label: 'Scheduled', count: data.filter(d => d.status === 'Scheduled').length },
    { id: 'implementation', label: 'In implementation', count: data.filter(d => d.status === 'Implementation').length },
    { id: 'complete', label: 'Complete', count: data.filter(d => d.status === 'Complete').length },
  ];

  return (
    <Container>
      <Sidebar>
        <SidebarInner>
          <SidebarHeader>
            <SidebarTitle>Change requests</SidebarTitle>
            <SidebarButtonContainer>
              <IconButton size="small" isBasic isPill={false} aria-label="Hide Change requests">
                <ChevronLeftIcon />
              </IconButton>
            </SidebarButtonContainer>
          </SidebarHeader>
          <SidebarNav>
            <ViewsList>
              {views.map(view => (
                <ViewItem key={view.id} isActive={selectedView === view.id}>
                  <ViewLink
                    isActive={selectedView === view.id}
                    onClick={() => setSelectedView(view.id)}
                  >
                    {view.label}
                  </ViewLink>
                </ViewItem>
              ))}
            </ViewsList>
          </SidebarNav>
        </SidebarInner>
      </Sidebar>
      <MainArea>
      <Header>
        <HeaderLeft>
          <XXL tag="h1" style={{ margin: '0 0 8px 0' }}>Change requests</XXL>
          <MD style={{ marginBottom: '4px' }}>Manage and create change requests to track infrastructure changes.</MD>
          <Anchor href="#" isExternal>Learn about change management</Anchor>
        </HeaderLeft>
        <HeaderRight>
          <Menu
            button={props => (
              <Button {...props}>
                Actions
                <ChevronDownIcon />
              </Button>
            )}
            placement="bottom-end"
            zIndex={10}
          >
            <Item value="export">Export</Item>
            <Item value="import">Import</Item>
          </Menu>
          <Button isPrimary onClick={() => onCreateRequest?.()}>Create request</Button>
        </HeaderRight>
      </Header>

      <SearchSection>
        <MD style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Search change requests</MD>
        <SearchRow>
          <SearchInputWrapper>
            <SearchIconWrapper>
              <SearchIcon />
            </SearchIconWrapper>
            <StyledSearchInput
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </SearchInputWrapper>
          <Button onClick={() => setIsFilterDrawerOpen(true)}>
            <Button.StartIcon>
              <FilterIcon />
            </Button.StartIcon>
            Filters
            {(() => {
              const count = selectedTypes.length + selectedRiskLevels.length +
                (scheduledDateStart ? 1 : 0) + (scheduledDateEnd ? 1 : 0);
              return count > 0 ? ` (${count})` : '';
            })()}
          </Button>
        </SearchRow>
      </SearchSection>

      <MD style={{ marginBottom: '12px', color: PALETTE.grey[700] }}>{totalCount} {totalCount === 1 ? 'record' : 'records'}</MD>

      <Table>
        <StyledTableHead isSticky>
          <Table.HeaderRow>
            <StyledHeaderCell width="10%">
              <Table.SortableCell
                sort={sortColumn === 'id' ? sortDirection : undefined}
                onClick={() => handleSort('id')}
              >
                ID
              </Table.SortableCell>
            </StyledHeaderCell>
            <StyledHeaderCell width="30%">
              <Table.SortableCell
                sort={sortColumn === 'subject' ? sortDirection : undefined}
                onClick={() => handleSort('subject')}
              >
                Subject
              </Table.SortableCell>
            </StyledHeaderCell>
            <StyledHeaderCell width="12%">
              <Table.SortableCell
                sort={sortColumn === 'type' ? sortDirection : undefined}
                onClick={() => handleSort('type')}
              >
                Type
              </Table.SortableCell>
            </StyledHeaderCell>
            <StyledHeaderCell width="12%">
              <Table.SortableCell
                sort={sortColumn === 'risk' ? sortDirection : undefined}
                onClick={() => handleSort('risk')}
              >
                Risk
              </Table.SortableCell>
            </StyledHeaderCell>
            <StyledHeaderCell width="22%">
              <Table.SortableCell
                sort={sortColumn === 'scheduled' ? sortDirection : undefined}
                onClick={() => handleSort('scheduled')}
              >
                Scheduled
              </Table.SortableCell>
            </StyledHeaderCell>
            <StyledHeaderCell width="14%">
              <Table.SortableCell
                sort={sortColumn === 'owner' ? sortDirection : undefined}
                onClick={() => handleSort('owner')}
              >
                Owner
              </Table.SortableCell>
            </StyledHeaderCell>
          </Table.HeaderRow>
        </StyledTableHead>
        <Table.Body>
          {Object.entries(orderedGroupedData).map(([status, items]) => (
            <>
              <Table.GroupRow key={`group-${status}`}>
                <Table.Cell colSpan={6}>
                  <SM style={{ fontWeight: 600 }}>{status}</SM>
                </Table.Cell>
              </Table.GroupRow>
              {items.map((item) => {
                const riskInfo = getRiskLevel(item.risk);
                return (
                  <Table.Row key={item.id}>
                    <Table.Cell style={{ verticalAlign: 'middle' }}>{item.id}</Table.Cell>
                    <Table.Cell style={{ verticalAlign: 'middle' }}>
                      <Anchor onClick={(e) => {
                        e.stopPropagation();
                        onSelectRequest(item.id, item.subject);
                      }}>
                        {item.subject}
                      </Anchor>
                    </Table.Cell>
                    <Table.Cell style={{ verticalAlign: 'middle' }}>{item.type}</Table.Cell>
                    <Table.Cell style={{ verticalAlign: 'middle' }}>
                      <Tag hue={riskInfo.hue}>
                        <span>{riskInfo.level}</span>
                      </Tag>
                    </Table.Cell>
                    <Table.Cell style={{ verticalAlign: 'middle' }}>{item.scheduled}</Table.Cell>
                    <Table.Cell style={{ verticalAlign: 'middle' }}>{item.owner}</Table.Cell>
                  </Table.Row>
                );
              })}
            </>
          ))}
        </Table.Body>
      </Table>
      </MainArea>

      <Drawer isOpen={isFilterDrawerOpen} onClose={() => setIsFilterDrawerOpen(false)}>
        <Drawer.Header>
          Filter
          <Drawer.Close aria-label="Close filter" />
        </Drawer.Header>
        <Drawer.Body>
          <Field style={{ marginBottom: '24px' }}>
            <Label>Type</Label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              {['Standard', 'Normal', 'Major', 'Emergency'].map(type => (
                <Checkbox
                  key={type}
                  checked={selectedTypes.includes(type)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedTypes([...selectedTypes, type]);
                    } else {
                      setSelectedTypes(selectedTypes.filter(t => t !== type));
                    }
                  }}
                >
                  <Label>{type}</Label>
                </Checkbox>
              ))}
            </div>
          </Field>

          <Field style={{ marginBottom: '24px' }}>
            <Label>Risk level</Label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              {['Low', 'Medium', 'High'].map(level => (
                <Checkbox
                  key={level}
                  checked={selectedRiskLevels.includes(level)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedRiskLevels([...selectedRiskLevels, level]);
                    } else {
                      setSelectedRiskLevels(selectedRiskLevels.filter(l => l !== level));
                    }
                  }}
                >
                  <Label>{level}</Label>
                </Checkbox>
              ))}
            </div>
          </Field>

          <Field style={{ marginBottom: '12px' }}>
            <Label>Scheduled date start</Label>
            <Input
              type="date"
              value={scheduledDateStart}
              onChange={(e) => setScheduledDateStart(e.target.value)}
            />
          </Field>

          <Field>
            <Label>Scheduled date end</Label>
            <Input
              type="date"
              value={scheduledDateEnd}
              onChange={(e) => setScheduledDateEnd(e.target.value)}
            />
          </Field>
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.FooterItem>
            <Button
              isBasic
              onClick={() => {
                setSelectedTypes([]);
                setSelectedRiskLevels([]);
                setScheduledDateStart('');
                setScheduledDateEnd('');
              }}
            >
              Cancel
            </Button>
          </Drawer.FooterItem>
          <Drawer.FooterItem>
            <Button isPrimary onClick={() => setIsFilterDrawerOpen(false)}>
              Apply filters
            </Button>
          </Drawer.FooterItem>
        </Drawer.Footer>
      </Drawer>

      <ChangeRequestCreationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </Container>
  );
}
