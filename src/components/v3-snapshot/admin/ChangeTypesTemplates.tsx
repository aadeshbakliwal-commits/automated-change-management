import { useState } from 'react';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { Button, IconButton, Anchor } from '@zendeskgarden/react-buttons';
import { Well } from '@zendeskgarden/react-notifications';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import TicketIcon from '@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react';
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

const PageHeaderSection = styled.div`
  margin-bottom: 32px;
  max-width: 630px;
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
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 800px;
`;

const ChangeTypeCard = styled(Well)`
  padding: 0;
  border-radius: 8px;
  overflow: hidden;
`;

const CardHeader = styled.div`
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
`;

const HeaderContent = styled.div`
  flex: 1;
`;

const HeaderTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
`;

const CardTitle = styled(LG)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const CardDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const FormList = styled.div`
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FormRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 4px;

  &:hover {
    background: ${PALETTE.grey[100]};
  }
`;

const FormIcon = styled.div`
  color: ${PALETTE.grey[600]};
  display: flex;
  align-items: center;
  flex-shrink: 0;
`;

const FormName = styled(MD)`
  flex: 1;
  margin: 0;
  color: ${PALETTE.blue[700]};
  cursor: pointer;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const AddFormButton = styled(Button)`
  margin: 16px 20px 20px;
  align-self: flex-start;
`;

interface TicketForm {
  id: string;
  name: string;
}

interface ChangeType {
  id: string;
  name: string;
  description: string;
  forms: TicketForm[];
}

const MOCK_CHANGE_TYPES: ChangeType[] = [
  {
    id: 'standard',
    name: 'Standard changes',
    description: 'Low-risk, routine changes that bypass manual CAB approval',
    forms: [
      { id: '1', name: 'Routine server patching' },
      { id: '2', name: 'SSL certificate renewal' }
    ]
  },
  {
    id: 'normal',
    name: 'Normal changes',
    description: 'Standard operational changes requiring full documentation and CAB approvals',
    forms: [
      { id: '3', name: 'Production code deployment' },
      { id: '4', name: 'Database schema migration' }
    ]
  },
  {
    id: 'emergency',
    name: 'Emergency changes',
    description: 'Urgent fixes for active production incidents',
    forms: [
      { id: '5', name: 'Hotfix deployment' },
      { id: '6', name: 'Core infrastructure failover' }
    ]
  }
];

export default function ChangeTypesTemplates() {
  const handleMapForm = (changeTypeId: string) => {
    console.log('Map form to', changeTypeId);
    // Open modal/dropdown to select unassigned form
  };

  const handleFormAction = (formId: string, changeTypeId: string) => {
    console.log('Action for form', formId, 'in', changeTypeId);
    // Show menu with Unmap/Move options
  };

  const handleFormClick = (formId: string) => {
    console.log('Navigate to form', formId);
    // Navigate to form edit page in Zendesk
    window.open(`/admin/objects-and-rules/tickets/forms/${formId}`, '_blank');
  };

  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT service management</span>
          <span>Change management</span>
          <span>Change types and templates</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderSection>
        <PageTitle>Change types and templates</PageTitle>
        <PageDescription>
          Map Zendesk ticket forms to change types for classification and approval routing. To add or edit forms, <Anchor href="/admin/objects-and-rules/tickets/forms" isExternal>manage ticket forms in Zendesk</Anchor>.
        </PageDescription>
      </PageHeaderSection>

      <PageContentSection>
        {MOCK_CHANGE_TYPES.map((changeType) => (
          <ChangeTypeCard key={changeType.id}>
            <CardHeader>
              <HeaderContent>
                <HeaderTitleRow>
                  <CardTitle>{changeType.name}</CardTitle>
                </HeaderTitleRow>
                <CardDescription>{changeType.description}</CardDescription>
              </HeaderContent>
              <AddFormButton
                size="medium"
                onClick={() => handleMapForm(changeType.id)}
              >
                Add form
              </AddFormButton>
            </CardHeader>

            <FormList>
              {changeType.forms.map((form) => (
                <FormRow key={form.id}>
                  <FormIcon>
                    <TicketIcon />
                  </FormIcon>
                  <FormName onClick={() => handleFormClick(form.id)}>
                    {form.name}
                  </FormName>
                  <IconButton
                    isBasic
                    size="small"
                    aria-label="Form actions"
                    onClick={() => handleFormAction(form.id, changeType.id)}
                  >
                    <OverflowIcon />
                  </IconButton>
                </FormRow>
              ))}
            </FormList>
          </ChangeTypeCard>
        ))}
      </PageContentSection>
    </PageWrapper>
  );
}
