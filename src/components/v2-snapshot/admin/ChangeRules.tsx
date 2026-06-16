import { useState } from 'react';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Field, Label, Checkbox } from '@zendeskgarden/react-forms';
import { Tabs, TabList, Tab, TabPanel } from '@zendeskgarden/react-tabs';
import { Table, Head, HeaderRow, HeaderCell, Body, Row, Cell } from '@zendeskgarden/react-tables';
import { Button, IconButton, Anchor } from '@zendeskgarden/react-buttons';
import { Tag } from '@zendeskgarden/react-tags';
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
`;

const RulesContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 64px;
  padding-top: 24px;
`;

const RuleSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  width: 630px;
`;

const SectionHeader = styled.div`
  align-self: stretch;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const SectionDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const SectionContent = styled.div``;

const FieldList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ApprovalTableWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const AddApprovalButton = styled(Button)`
  align-self: flex-start;
`;

interface FieldValidationRule {
  id: string;
  name: string;
  isRequired: boolean;
}

interface ApprovalTemplate {
  id: string;
  name: string;
  group: string;
  isRequired: boolean;
}

const ITIL_FIELDS: FieldValidationRule[] = [
  { id: 'implementation-plan', name: 'Implementation plan', isRequired: false },
  { id: 'test-plan', name: 'Test plan', isRequired: false },
  { id: 'backout-plan', name: 'Backout plan', isRequired: false },
  { id: 'affected-system', name: 'Affected system', isRequired: false },
  { id: 'justification', name: 'Justification', isRequired: false }
];

const APPROVAL_TEMPLATES: ApprovalTemplate[] = [
  { id: 'cab-review', name: 'Change Advisory Board review', group: 'CAB Team', isRequired: true },
  { id: 'security-review', name: 'Security team review', group: 'Security', isRequired: true },
  { id: 'manager-approval', name: 'Manager approval', group: 'Engineering Managers', isRequired: false }
];

export default function ChangeRules() {
  const [selectedTab, setSelectedTab] = useState('standard');
  const [fields, setFields] = useState(ITIL_FIELDS);
  const [approvals, setApprovals] = useState(APPROVAL_TEMPLATES);

  const handleFieldToggle = (fieldId: string) => {
    setFields(prev =>
      prev.map(field =>
        field.id === fieldId
          ? { ...field, isRequired: !field.isRequired }
          : field
      )
    );
  };

  const handleApprovalToggle = (approvalId: string) => {
    setApprovals(prev =>
      prev.map(approval =>
        approval.id === approvalId
          ? { ...approval, isRequired: !approval.isRequired }
          : approval
      )
    );
  };

  const handleApprovalAction = (approvalId: string) => {
    console.log('Action for approval', approvalId);
    // Show menu with Edit/Delete options
  };

  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT service management</span>
          <span>Change management</span>
          <span>Rules</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderSection>
        <PageTitle>Rules</PageTitle>
        <PageDescription>
          Configure validation rules, approval workflows, and constraints for change requests.
        </PageDescription>
      </PageHeaderSection>

      <PageContentSection>
        <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
          <TabList>
            <Tab item="standard">Standard changes</Tab>
            <Tab item="normal">Normal changes</Tab>
            <Tab item="emergency">Emergency changes</Tab>
          </TabList>

          <TabPanel item="standard">
            <RulesContent>
              {/* Gate 1: Field Validation */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Field validation</SectionTitle>
                  <SectionDescription>
                    Require specific fields to be completed before a change request can leave Draft status
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <FieldList>
                    {fields.map(field => (
                      <Field key={field.id}>
                        <Checkbox
                          checked={field.isRequired}
                          onChange={() => handleFieldToggle(field.id)}
                        >
                          <Label>{field.name}</Label>
                        </Checkbox>
                      </Field>
                    ))}
                  </FieldList>
                </SectionContent>
              </RuleSection>

              {/* Gate 2: Human Approvals */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Human approvals</SectionTitle>
                  <SectionDescription>
                    Require specific approval templates to be completed before a change request can proceed
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <ApprovalTableWrapper>
                    <Table>
                      <Head>
                        <HeaderRow>
                          <HeaderCell>Approval name</HeaderCell>
                          <HeaderCell>Approver</HeaderCell>
                          <HeaderCell>Required</HeaderCell>
                          <HeaderCell hasOverflow />
                        </HeaderRow>
                      </Head>
                      <Body>
                        {approvals.map(approval => (
                          <Row key={approval.id}>
                            <Cell>
                              <Anchor>{approval.name}</Anchor>
                            </Cell>
                            <Cell>{approval.group}</Cell>
                            <Cell>
                              {approval.isRequired && (
                                <Tag size="small" hue="grey">
                                  <span>Required</span>
                                </Tag>
                              )}
                            </Cell>
                            <Cell hasOverflow>
                              <IconButton
                                isBasic
                                size="small"
                                aria-label="Approval actions"
                                onClick={() => handleApprovalAction(approval.id)}
                              >
                                <OverflowIcon />
                              </IconButton>
                            </Cell>
                          </Row>
                        ))}
                      </Body>
                    </Table>
                    <AddApprovalButton size="small">Add approval</AddApprovalButton>
                  </ApprovalTableWrapper>
                </SectionContent>
              </RuleSection>

              {/* Gate 3: Task Completion */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Task completion</SectionTitle>
                  <SectionDescription>
                    Change requests cannot be completed or closed while linked sub-tasks remain open
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <SM style={{ color: PALETTE.grey[700] }}>
                    This rule is automatically enforced and requires no configuration.
                  </SM>
                </SectionContent>
              </RuleSection>

              {/* Gate 4: Calendar Constraints */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Calendar constraints</SectionTitle>
                  <SectionDescription>
                    Block scheduling during maintenance windows and freeze periods
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  {/* TODO: Blackout date ranges UI */}
                </SectionContent>
              </RuleSection>

              {/* Gate 5: Role Authorization */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Role authorization</SectionTitle>
                  <SectionDescription>
                    Define which roles can perform critical actions on change requests
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  {/* TODO: Role permission matrix UI */}
                </SectionContent>
              </RuleSection>
            </RulesContent>
          </TabPanel>

          <TabPanel item="normal">
            <RulesContent>
              {/* Gate 1: Field Validation */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Field validation</SectionTitle>
                  <SectionDescription>
                    Require specific fields to be completed before a change request can leave Draft status
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <FieldList>
                    {fields.map(field => (
                      <Field key={field.id}>
                        <Checkbox
                          checked={field.isRequired}
                          onChange={() => handleFieldToggle(field.id)}
                        >
                          <Label>{field.name}</Label>
                        </Checkbox>
                      </Field>
                    ))}
                  </FieldList>
                </SectionContent>
              </RuleSection>

              {/* Gate 2: Human Approvals */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Human approvals</SectionTitle>
                  <SectionDescription>
                    Require specific approval templates to be completed before a change request can proceed
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <ApprovalTableWrapper>
                    <Table>
                      <Head>
                        <HeaderRow>
                          <HeaderCell>Approval name</HeaderCell>
                          <HeaderCell>Approver</HeaderCell>
                          <HeaderCell>Required</HeaderCell>
                          <HeaderCell hasOverflow />
                        </HeaderRow>
                      </Head>
                      <Body>
                        {approvals.map(approval => (
                          <Row key={approval.id}>
                            <Cell>
                              <Anchor>{approval.name}</Anchor>
                            </Cell>
                            <Cell>{approval.group}</Cell>
                            <Cell>
                              {approval.isRequired && (
                                <Tag size="small" hue="grey">
                                  <span>Required</span>
                                </Tag>
                              )}
                            </Cell>
                            <Cell hasOverflow>
                              <IconButton
                                isBasic
                                size="small"
                                aria-label="Approval actions"
                                onClick={() => handleApprovalAction(approval.id)}
                              >
                                <OverflowIcon />
                              </IconButton>
                            </Cell>
                          </Row>
                        ))}
                      </Body>
                    </Table>
                    <AddApprovalButton size="small">Add approval</AddApprovalButton>
                  </ApprovalTableWrapper>
                </SectionContent>
              </RuleSection>

              {/* Gate 3: Task Completion */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Task completion</SectionTitle>
                  <SectionDescription>
                    Change requests cannot be completed or closed while linked sub-tasks remain open
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <SM style={{ color: PALETTE.grey[700] }}>
                    This rule is automatically enforced and requires no configuration.
                  </SM>
                </SectionContent>
              </RuleSection>

              {/* Gate 4: Calendar Constraints */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Calendar constraints</SectionTitle>
                  <SectionDescription>
                    Block scheduling during maintenance windows and freeze periods
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  {/* TODO: Blackout date ranges UI */}
                </SectionContent>
              </RuleSection>

              {/* Gate 5: Role Authorization */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Role authorization</SectionTitle>
                  <SectionDescription>
                    Define which roles can perform critical actions on change requests
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  {/* TODO: Role permission matrix UI */}
                </SectionContent>
              </RuleSection>
            </RulesContent>
          </TabPanel>

          <TabPanel item="emergency">
            <RulesContent>
              {/* Gate 1: Field Validation */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Field validation</SectionTitle>
                  <SectionDescription>
                    Require specific fields to be completed before a change request can leave Draft status
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <FieldList>
                    {fields.map(field => (
                      <Field key={field.id}>
                        <Checkbox
                          checked={field.isRequired}
                          onChange={() => handleFieldToggle(field.id)}
                        >
                          <Label>{field.name}</Label>
                        </Checkbox>
                      </Field>
                    ))}
                  </FieldList>
                </SectionContent>
              </RuleSection>

              {/* Gate 2: Human Approvals */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Human approvals</SectionTitle>
                  <SectionDescription>
                    Require specific approval templates to be completed before a change request can proceed
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <ApprovalTableWrapper>
                    <Table>
                      <Head>
                        <HeaderRow>
                          <HeaderCell>Approval name</HeaderCell>
                          <HeaderCell>Approver</HeaderCell>
                          <HeaderCell>Required</HeaderCell>
                          <HeaderCell hasOverflow />
                        </HeaderRow>
                      </Head>
                      <Body>
                        {approvals.map(approval => (
                          <Row key={approval.id}>
                            <Cell>
                              <Anchor>{approval.name}</Anchor>
                            </Cell>
                            <Cell>{approval.group}</Cell>
                            <Cell>
                              {approval.isRequired && (
                                <Tag size="small" hue="grey">
                                  <span>Required</span>
                                </Tag>
                              )}
                            </Cell>
                            <Cell hasOverflow>
                              <IconButton
                                isBasic
                                size="small"
                                aria-label="Approval actions"
                                onClick={() => handleApprovalAction(approval.id)}
                              >
                                <OverflowIcon />
                              </IconButton>
                            </Cell>
                          </Row>
                        ))}
                      </Body>
                    </Table>
                    <AddApprovalButton size="small">Add approval</AddApprovalButton>
                  </ApprovalTableWrapper>
                </SectionContent>
              </RuleSection>

              {/* Gate 3: Task Completion */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Task completion</SectionTitle>
                  <SectionDescription>
                    Change requests cannot be completed or closed while linked sub-tasks remain open
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  <SM style={{ color: PALETTE.grey[700] }}>
                    This rule is automatically enforced and requires no configuration.
                  </SM>
                </SectionContent>
              </RuleSection>

              {/* Gate 4: Calendar Constraints */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Calendar constraints</SectionTitle>
                  <SectionDescription>
                    Block scheduling during maintenance windows and freeze periods
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  {/* TODO: Blackout date ranges UI */}
                </SectionContent>
              </RuleSection>

              {/* Gate 5: Role Authorization */}
              <RuleSection>
                <SectionHeader>
                  <SectionTitle>Role authorization</SectionTitle>
                  <SectionDescription>
                    Define which roles can perform critical actions on change requests
                  </SectionDescription>
                </SectionHeader>
                <SectionContent>
                  {/* TODO: Role permission matrix UI */}
                </SectionContent>
              </RuleSection>
            </RulesContent>
          </TabPanel>
        </Tabs>
      </PageContentSection>
    </PageWrapper>
  );
}
