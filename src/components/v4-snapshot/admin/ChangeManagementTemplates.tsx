import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button, Anchor, IconButton } from '@zendeskgarden/react-buttons';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Table } from '@zendeskgarden/react-tables';
import { Tag } from '@zendeskgarden/react-tags';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import OverflowIcon from '@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react';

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

const PageHeaderWithActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
`;

const PageTitleSection = styled.div``;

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

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 20px 0;
  font-weight: 400;
`;

interface Template {
  id: string;
  name: string;
  changeType: string;
  category: string;
  riskLevel: string;
  status: 'active' | 'inactive';
}

const defaultTemplates: Template[] = [
  {
    id: 'CHG-ACCESS-001',
    name: 'User Access Provisioning',
    changeType: 'Standard',
    category: 'Identity and Access Management',
    riskLevel: 'Low',
    status: 'active',
  },
  {
    id: 'CHG-PATCH-001',
    name: 'Server Patch Deployment',
    changeType: 'Standard',
    category: 'Infrastructure',
    riskLevel: 'Low',
    status: 'active',
  },
  {
    id: 'CHG-APP-001',
    name: 'Application Deployment',
    changeType: 'Normal',
    category: 'Software Deployment',
    riskLevel: 'Medium',
    status: 'active',
  },
  {
    id: 'CHG-DB-001',
    name: 'Database Schema Update',
    changeType: 'Normal',
    category: 'Database',
    riskLevel: 'High',
    status: 'active',
  },
  {
    id: 'CHG-HOTFIX-001',
    name: 'Production Hotfix',
    changeType: 'Emergency',
    category: 'Incident Response',
    riskLevel: 'High',
    status: 'active',
  },
];

export default function ChangeManagementTemplates() {
  const navigate = useNavigate();
  // Keep template links inside the version being viewed; an unprefixed path
  // would drop the reader onto the latest release.
  const versionMatch = window.location.pathname.match(/\/(v\d+)/);
  const adminBasePath = versionMatch ? `/${versionMatch[1]}/admin` : '/admin';
  const [templates] = useState<Template[]>(defaultTemplates);

  const handleBack = () => {
    navigate(`${adminBasePath}/change-process`);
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
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <span>Templates</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitle>Change templates</PageTitle>
          <PageDescription>
            Templates define the structure, approvals, and implementation steps for different types of changes.
          </PageDescription>
        </PageTitleSection>
        <Button isPrimary>
          Create template
        </Button>
      </PageHeaderWithActions>

      <PageContentSection>
        <Table>
          <Table.Head>
            <Table.HeaderRow>
              <Table.HeaderCell width="25%">Template name</Table.HeaderCell>
              <Table.HeaderCell width="15%">Change type</Table.HeaderCell>
              <Table.HeaderCell width="25%">Category</Table.HeaderCell>
              <Table.HeaderCell width="15%">Risk level</Table.HeaderCell>
              <Table.HeaderCell width="10%">Status</Table.HeaderCell>
              <Table.HeaderCell hasOverflow width="10%"></Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
          <Table.Body>
            {templates.map((template) => (
              <Table.Row key={template.id}>
                <Table.Cell>
                  <Anchor onClick={() => navigate(`${adminBasePath}/change-process/templates/${template.id}`)}>
                    <MD>{template.name}</MD>
                  </Anchor>
                </Table.Cell>
                <Table.Cell>
                  <Tag hue={getChangeTypeColor(template.changeType)} size="medium">
                    <span>{template.changeType}</span>
                  </Tag>
                </Table.Cell>
                <Table.Cell>
                  <MD>{template.category}</MD>
                </Table.Cell>
                <Table.Cell>
                  <Tag hue={getRiskColor(template.riskLevel)} size="medium">
                    <span>{template.riskLevel}</span>
                  </Tag>
                </Table.Cell>
                <Table.Cell>
                  <Tag hue={template.status === 'active' ? 'green' : undefined} size="medium">
                    <span>{template.status === 'active' ? 'Active' : 'Inactive'}</span>
                  </Tag>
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
                    <Item value="view">View details</Item>
                    <Item value="edit">Edit</Item>
                    <Item value="clone">Clone</Item>
                    <Item value="delete" isDanger>Delete</Item>
                  </Menu>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </PageContentSection>
    </PageWrapper>
  );
}
