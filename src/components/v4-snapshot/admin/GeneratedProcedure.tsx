import { useState } from 'react';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Tabs, TabList, Tab, TabPanel } from '@zendeskgarden/react-tabs';
import { Well } from '@zendeskgarden/react-notifications';
import { Tag } from '@zendeskgarden/react-tags';
import CheckCircleIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';
import FileDocumentIcon from '@zendeskgarden/svg-icons/src/16/file-document-stroke.svg?react';

const PageWrapper = styled.div`
  padding: 32px 40px;
  max-width: 1400px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  margin-bottom: 32px;
`;

const PageTitle = styled(XXL)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 8px 0;
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const SourceBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${PALETTE.blue[100]};
  border: 1px solid ${PALETTE.blue[300]};
  border-radius: 6px;
  margin-bottom: 24px;

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.blue[600]};
  }
`;

const SourceText = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const SectionNav = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
  border-bottom: 2px solid ${PALETTE.grey[300]};
  padding-bottom: 16px;
`;

const SectionLink = styled.a<{ $isActive?: boolean }>`
  color: ${props => props.$isActive ? PALETTE.blue[600] : PALETTE.grey[700]};
  font-weight: ${props => props.$isActive ? 600 : 500};
  text-decoration: none;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    background: ${PALETTE.grey[100]};
    color: ${PALETTE.blue[600]};
  }
`;

const ContentSection = styled.div`
  margin-bottom: 48px;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 24px 0;
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 32px;
`;

const TemplateCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 24px;
`;

const TemplateHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const TemplateIcon = styled.div<{ $color: string }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${props => props.$color};
`;

const TemplateTitle = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const TemplateSubtitle = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 16px 0;
`;

const FieldList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FieldItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FieldLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const RequiredBadge = styled(Tag)`
  font-size: 11px;
`;

const RiskMatrix = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  overflow: hidden;
`;

const MatrixTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const MatrixHeader = styled.th`
  background: ${PALETTE.grey[200]};
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  padding: 16px;
  text-align: left;
  border-bottom: 2px solid ${PALETTE.grey[300]};
`;

const MatrixRow = styled.tr`
  &:not(:last-child) {
    border-bottom: 1px solid ${PALETTE.grey[200]};
  }
`;

const MatrixCell = styled.td`
  padding: 16px;
  color: ${PALETTE.grey[700]};
`;

const MatrixLabel = styled.div`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const RiskBadge = styled(Tag)<{ $risk: 'low' | 'medium' | 'high' }>`
  margin-right: 8px;
`;

const SourceTag = styled(Tag)`
  font-size: 11px;
`;

const WorkflowDiagram = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 32px;
`;

const StateFlow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  flex-wrap: wrap;
`;

const StateNode = styled.div`
  padding: 12px 24px;
  background: ${PALETTE.blue[100]};
  border: 2px solid ${PALETTE.blue[400]};
  border-radius: 6px;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  font-size: 14px;
`;

const StateArrow = styled.div`
  color: ${PALETTE.grey[600]};
  font-size: 24px;
`;

const TransitionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const TransitionCard = styled(Well)`
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 6px;
  padding: 16px;
`;

const TransitionTitle = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 8px 0;
`;

const TransitionRequirement = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const RoleMatrix = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
`;

const RoleList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
`;

const RoleItem = styled.div`
  padding: 16px;
  background: ${PALETTE.grey[100]};
  border-radius: 6px;
`;

const RoleName = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 8px 0;
`;

const RoleDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const BlackoutList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const BlackoutItem = styled(Well)`
  background: ${PALETTE.yellow[100]};
  border: 1px solid ${PALETTE.yellow[400]};
  border-radius: 6px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const BlackoutName = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const BlackoutPeriod = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

export default function GeneratedProcedure() {
  const [activeSection, setActiveSection] = useState('templates');

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return 'green';
      case 'medium': return 'yellow';
      case 'high': return 'red';
    }
  };

  return (
    <PageWrapper>
      <PageHeader>
        <PageTitle>Generated Procedure</PageTitle>
        <PageDescription>
          Read-only audit view of system configurations built from your policy
        </PageDescription>
      </PageHeader>

      <SourceBadge>
        <FileDocumentIcon />
        <SourceText>Generated from: Change_Management_Policy_v2.pdf</SourceText>
      </SourceBadge>

      <SectionNav>
        <SectionLink
          $isActive={activeSection === 'templates'}
          onClick={() => setActiveSection('templates')}
        >
          Change Templates
        </SectionLink>
        <SectionLink
          $isActive={activeSection === 'risk'}
          onClick={() => setActiveSection('risk')}
        >
          Risk Assessment Matrix
        </SectionLink>
        <SectionLink
          $isActive={activeSection === 'workflow'}
          onClick={() => setActiveSection('workflow')}
        >
          Workflow State Gates
        </SectionLink>
        <SectionLink
          $isActive={activeSection === 'roles'}
          onClick={() => setActiveSection('roles')}
        >
          Roles & Permissions
        </SectionLink>
      </SectionNav>

      {/* Section 1: Change Templates */}
      <ContentSection id="templates">
        <SectionTitle>Change Templates</SectionTitle>
        <CardGrid>
          <TemplateCard>
            <TemplateHeader>
              <TemplateIcon $color={PALETTE.green[600]} />
              <TemplateTitle>Standard</TemplateTitle>
            </TemplateHeader>
            <TemplateSubtitle>Routine Patching</TemplateSubtitle>
            <FieldList>
              <FieldItem>
                <FieldLabel>Change description</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Affected systems</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Implementation date</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Rollback plan</FieldLabel>
                <Tag hue="grey" size="small"><span>Optional</span></Tag>
              </FieldItem>
            </FieldList>
          </TemplateCard>

          <TemplateCard>
            <TemplateHeader>
              <TemplateIcon $color={PALETTE.blue[600]} />
              <TemplateTitle>Normal</TemplateTitle>
            </TemplateHeader>
            <TemplateSubtitle>Infrastructure Upgrade</TemplateSubtitle>
            <FieldList>
              <FieldItem>
                <FieldLabel>Change description</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Affected systems</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Implementation plan</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Rollback plan</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Test plan</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
            </FieldList>
          </TemplateCard>

          <TemplateCard>
            <TemplateHeader>
              <TemplateIcon $color={PALETTE.red[600]} />
              <TemplateTitle>Emergency</TemplateTitle>
            </TemplateHeader>
            <TemplateSubtitle>Production Hotfix</TemplateSubtitle>
            <FieldList>
              <FieldItem>
                <FieldLabel>Change description</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Emergency justification</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Affected systems</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Rollback plan</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Post-implementation review</FieldLabel>
                <RequiredBadge hue="red" size="small"><span>Required</span></RequiredBadge>
              </FieldItem>
            </FieldList>
          </TemplateCard>
        </CardGrid>
      </ContentSection>

      {/* Section 2: Risk Assessment Matrix */}
      <ContentSection id="risk">
        <SectionTitle>Risk Assessment Matrix</SectionTitle>
        <RiskMatrix>
          <MatrixTable>
            <thead>
              <tr>
                <MatrixHeader>Change Type</MatrixHeader>
                <MatrixHeader>Low Priority</MatrixHeader>
                <MatrixHeader>Medium Priority</MatrixHeader>
                <MatrixHeader>High Priority</MatrixHeader>
              </tr>
            </thead>
            <tbody>
              <MatrixRow>
                <MatrixCell>
                  <MatrixLabel>Standard</MatrixLabel>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="low" hue={getRiskColor('low')} size="small">
                    <span>Low Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="low" hue={getRiskColor('low')} size="small">
                    <span>Low Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="medium" hue={getRiskColor('medium')} size="small">
                    <span>Medium Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
              </MatrixRow>

              <MatrixRow>
                <MatrixCell>
                  <MatrixLabel>Normal</MatrixLabel>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="low" hue={getRiskColor('low')} size="small">
                    <span>Low Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="medium" hue={getRiskColor('medium')} size="small">
                    <span>Medium Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="high" hue={getRiskColor('high')} size="small">
                    <span>High Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
              </MatrixRow>

              <MatrixRow>
                <MatrixCell>
                  <MatrixLabel>Emergency</MatrixLabel>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="medium" hue={getRiskColor('medium')} size="small">
                    <span>Medium Risk</span>
                  </RiskBadge>
                  <SourceTag hue="grey" size="small"><span>ITIL DEFAULT</span></SourceTag>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="high" hue={getRiskColor('high')} size="small">
                    <span>High Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
                <MatrixCell>
                  <RiskBadge $risk="high" hue={getRiskColor('high')} size="small">
                    <span>High Risk</span>
                  </RiskBadge>
                  <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
                </MatrixCell>
              </MatrixRow>
            </tbody>
          </MatrixTable>
        </RiskMatrix>
      </ContentSection>

      {/* Section 3: Workflow State Gates */}
      <ContentSection id="workflow">
        <SectionTitle>Workflow State Gates</SectionTitle>
        <WorkflowDiagram>
          <StateFlow>
            <StateNode>Draft</StateNode>
            <StateArrow>→</StateArrow>
            <StateNode>Pending Approval</StateNode>
            <StateArrow>→</StateArrow>
            <StateNode>Scheduled</StateNode>
            <StateArrow>→</StateArrow>
            <StateNode>In Progress</StateNode>
            <StateArrow>→</StateArrow>
            <StateNode>Completed</StateNode>
            <StateArrow>→</StateArrow>
            <StateNode>Closed</StateNode>
          </StateFlow>

          <TransitionList>
            <TransitionCard>
              <TransitionTitle>Draft → Pending Approval</TransitionTitle>
              <TransitionRequirement>
                All required fields must be completed. Change type selection determines approval workflow.
              </TransitionRequirement>
            </TransitionCard>

            <TransitionCard>
              <TransitionTitle>Pending Approval → Scheduled</TransitionTitle>
              <TransitionRequirement>
                CAB approval obtained (Normal changes) OR Auto-approved (Standard changes) OR ECAB approval (Emergency changes).
              </TransitionRequirement>
            </TransitionCard>

            <TransitionCard>
              <TransitionTitle>Scheduled → In Progress</TransitionTitle>
              <TransitionRequirement>
                Implementation window reached. Scheduled start time must be within approved timeframe.
              </TransitionRequirement>
            </TransitionCard>

            <TransitionCard>
              <TransitionTitle>In Progress → Completed</TransitionTitle>
              <TransitionRequirement>
                All implementation tasks must be checked off. Completion notes field is required.
              </TransitionRequirement>
            </TransitionCard>

            <TransitionCard>
              <TransitionTitle>Completed → Closed</TransitionTitle>
              <TransitionRequirement>
                Post-implementation review completed (for Emergency changes). Final verification by Change Manager.
              </TransitionRequirement>
            </TransitionCard>
          </TransitionList>
        </WorkflowDiagram>
      </ContentSection>

      {/* Section 4: Roles & Permissions */}
      <ContentSection id="roles">
        <SectionTitle>Roles, Permissions & Windows</SectionTitle>

        <MD isBold style={{ marginBottom: 16 }}>Default System Roles</MD>
        <RoleMatrix>
          <RoleList>
            <RoleItem>
              <RoleName>CAB (Change Advisory Board)</RoleName>
              <RoleDescription>Review and approve normal changes. Participate in change review meetings.</RoleDescription>
            </RoleItem>

            <RoleItem>
              <RoleName>Change Approver</RoleName>
              <RoleDescription>Approve standard and normal changes within their domain.</RoleDescription>
            </RoleItem>

            <RoleItem>
              <RoleName>Change Manager</RoleName>
              <RoleDescription>Oversee all change processes. Final authority on change approval and closure.</RoleDescription>
            </RoleItem>

            <RoleItem>
              <RoleName>Change Owner</RoleName>
              <RoleDescription>Owns the change request. Responsible for coordination and communication.</RoleDescription>
            </RoleItem>

            <RoleItem>
              <RoleName>Change Requester</RoleName>
              <RoleDescription>Create and submit change requests. Update change status and notes.</RoleDescription>
            </RoleItem>

            <RoleItem>
              <RoleName>Implementer</RoleName>
              <RoleDescription>Execute approved changes. Complete implementation tasks and provide updates.</RoleDescription>
            </RoleItem>
          </RoleList>
        </RoleMatrix>

        <MD isBold style={{ marginBottom: 16, marginTop: 32 }}>Blackout Windows</MD>
        <BlackoutList>
          <BlackoutItem>
            <div>
              <BlackoutName>Year-end Freeze</BlackoutName>
              <BlackoutPeriod>December 15 - January 5 (annually)</BlackoutPeriod>
            </div>
            <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
          </BlackoutItem>

          <BlackoutItem>
            <div>
              <BlackoutName>Quarter-end Freeze</BlackoutName>
              <BlackoutPeriod>Last 3 days of each quarter</BlackoutPeriod>
            </div>
            <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
          </BlackoutItem>

          <BlackoutItem>
            <div>
              <BlackoutName>Peak Business Hours</BlackoutName>
              <BlackoutPeriod>Monday-Friday, 9:00 AM - 5:00 PM (Normal changes only)</BlackoutPeriod>
            </div>
            <SourceTag hue="blue" size="small"><span>FROM POLICY</span></SourceTag>
          </BlackoutItem>
        </BlackoutList>
      </ContentSection>
    </PageWrapper>
  );
}
