import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button } from '@zendeskgarden/react-buttons';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import { Well } from '@zendeskgarden/react-notifications';
import { Modal, Header, Body, Footer, Close as ModalClose } from '@zendeskgarden/react-modals';
import { Tag } from '@zendeskgarden/react-tags';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { SplitButton } from '@zendeskgarden/react-buttons';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import DownloadIcon from '@zendeskgarden/svg-icons/src/16/download-stroke.svg?react';

// Policy state is stored per release so publishing in this version cannot
// change what the other versions of the prototype show.
const STORAGE_PREFIX = 'v3:';

const PageWrapper = styled.div`
  padding: 32px 40px;
  max-width: 1200px;
  position: relative;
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

const PageTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const AISuggestionsSection = styled.div`
  margin-bottom: 40px;
`;


const SparkleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.1315 0.593875C9.02575 0.241392 8.70133 0 8.33333 0C7.96533 0 7.64092 0.241392 7.53517 0.593875C6.93567 2.59205 6.15863 4.01702 5.08782 5.08782C4.01702 6.15863 2.59205 6.93567 0.593875 7.53517C0.241392 7.64092 0 7.96533 0 8.33333C0 8.70133 0.241392 9.02575 0.593875 9.1315C2.59205 9.731 4.01702 10.508 5.08782 11.5788C6.15863 12.6497 6.93567 14.0746 7.53517 16.0728C7.64092 16.4253 7.96533 16.6667 8.33333 16.6667C8.70133 16.6667 9.02575 16.4253 9.1315 16.0728C9.731 14.0746 10.508 12.6497 11.5788 11.5788C12.6497 10.508 14.0746 9.731 16.0728 9.1315C16.4253 9.02575 16.6667 8.70133 16.6667 8.33333C16.6667 7.96533 16.4253 7.64092 16.0728 7.53517C14.0746 6.93567 12.6497 6.15863 11.5788 5.08782C10.508 4.01702 9.731 2.59205 9.1315 0.593875Z" fill="#8D59B1"/>
  </svg>
);

const AISuggestionsTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;

  svg {
    width: 17px;
    height: 17px;
  }
`;

const AISummaryText = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

const AISuggestionPills = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
`;

const AISuggestionPill = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  background: rgba(100, 104, 100, 0.08);
  border: none;
  border-radius: 99px;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  cursor: pointer;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  transition: background 600ms ease-out;
  --glow-x: 0px;
  --glow-y: 0px;

  &::before {
    content: '';
    position: absolute;
    width: 120px;
    height: 120px;
    background: radial-gradient(
      circle,
      rgba(141, 89, 177, 0.4) 0%,
      rgba(141, 89, 177, 0.16) 100%
    );
    border-radius: 50%;
    opacity: 0;
    pointer-events: none;
    filter: blur(16px);
    left: var(--glow-x);
    top: var(--glow-y);
    transform: translate(-50%, -50%);
    transition: opacity 600ms ease-out;
  }

  &:hover::before {
    opacity: 0.5;
    transition: opacity 300ms ease-in;
  }

  &:hover svg {
    color: ${PALETTE.purple[700]};
    transition: color 300ms ease-in;
  }

  &:active {
    background: rgba(141, 89, 177, 0.24);
  }

  &:active::before {
    opacity: 1;
    transform: translate(-50%, -50%) scale(4);
    transition: transform 600ms ease-out, opacity 600ms ease-out;
  }

  &:active svg {
    color: ${PALETTE.purple[800]};
  }

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.purple[600]};
    position: relative;
    z-index: 1;
    transition: color 0ms;
  }

  span {
    position: relative;
    z-index: 1;
  }
`;

const PageContentSection = styled.div`
  margin-bottom: 64px;
`;

const ActionFooter = styled.div`
  padding: 20px 40px 20px 40px;
  background-color: ${PALETTE.white};
  border-top: 1px solid ${PALETTE.grey[300]};
  position: sticky;
  bottom: 0;
  margin: 0 -40px -32px -40px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  padding-right: 40px;
`;


const ContentCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 24px;
  margin-bottom: 24px;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 20px 0;
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
`;

const TemplateCard = styled.div`
  padding: 16px;
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
`;

const TemplateHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`;

const TemplateIcon = styled.div<{ $color: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.$color};
`;

const TemplateTitle = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const TemplateSubtitle = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 12px 0;
  font-size: 12px;
`;

const FieldList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FieldItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
`;

const FieldLabel = styled.span`
  color: ${PALETTE.grey[700]};
  flex: 1;
`;

const RiskMatrix = styled.table`
  width: 100%;
  border-collapse: collapse;

  th, td {
    padding: 12px;
    text-align: left;
    border: 1px solid ${PALETTE.grey[300]};
  }

  th {
    background: ${PALETTE.grey[200]};
    color: ${PALETTE.grey[900]};
    font-weight: 600;
    font-size: 13px;
  }

  td {
    background: ${PALETTE.white};
    color: ${PALETTE.grey[700]};
    font-size: 13px;
  }
`;

interface ChangeManagementDraftProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementDraft({ copilotMessageHandler }: ChangeManagementDraftProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [glowPosition, setGlowPosition] = useState({ x: 0, y: 0 });

  // Check if we're editing an active version or creating new
  const isActiveVersion = location.state?.isActive || false;
  const isCreatingNew = !location.state?.isActive;
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const currentVersion = location.state?.currentVersion || '1.0';

  // Check if there's an active version in localStorage
  const hasActiveVersion = localStorage.getItem(`${STORAGE_PREFIX}changeProcessActiveVersion`) !== null;
  const existingActiveVersion = localStorage.getItem(`${STORAGE_PREFIX}changeProcessActiveVersion`) || '1.0';

  // Calculate next version
  // For editing active version: increment minor (1.0 → 1.1)
  // For creating new from scratch: increment major (1.0 → 2.0)
  const versionParts = currentVersion.split('.');
  const nextMinorVersion = `${versionParts[0]}.${parseInt(versionParts[1]) + 1}`;

  const existingVersionParts = existingActiveVersion.split('.');
  const nextMajorVersion = `${parseInt(existingVersionParts[0]) + 1}.0`;

  const nextVersion = isActiveVersion ? nextMinorVersion : nextMajorVersion;

  const handleCancel = () => {
    navigate(-1); // Go back to the main change process page
  };

  const handleActivate = () => {
    // Navigate back to the main change process page with active state
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, { state: { activated: true } });
  };

  const handleSaveAsDraft = () => {
    // Navigate back to the main change process page without activating
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, { state: { savedAsDraft: true } });
  };

  const handleSaveAsNewVersion = () => {
    if (isActiveVersion) {
      setShowSaveModal(true);
    } else {
      handleActivate();
    }
  };

  const handleActivateClick = () => {
    // If creating new and there's already an active version, show confirmation
    if (isCreatingNew && hasActiveVersion) {
      setShowActivateModal(true);
    } else {
      handleActivate();
    }
  };

  const handleConfirmActivate = () => {
    setShowActivateModal(false);
    // When activating a new change process, pass the new major version and deactivate existing
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, { state: { activated: true, newVersion: nextMajorVersion, previousVersion: existingActiveVersion } });
  };

  const handleConfirmSave = () => {
    setShowSaveModal(false);
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, { state: { activated: true, newVersion: nextVersion, previousVersion: currentVersion } });
  };

  const handlePillMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setGlowPosition({ x, y });
    (e.currentTarget as HTMLButtonElement).style.setProperty('--glow-x', `${x}px`);
    (e.currentTarget as HTMLButtonElement).style.setProperty('--glow-y', `${y}px`);
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (copilotMessageHandler) {
      copilotMessageHandler.sendMessage(suggestion);
    }
  };

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return 'green';
      case 'medium': return 'yellow';
      case 'high': return 'red';
    }
  };

  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <span>Change process</span>
          <span>{isActiveVersion ? 'Edit' : 'Create'}</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitleRow>
            <PageTitle>{isActiveVersion ? 'Edit change process' : 'Create change process'}</PageTitle>
            <Tag hue={isActiveVersion ? "green" : undefined} size="medium">
              <span>{isActiveVersion ? "Active" : "Inactive"}</span>
            </Tag>
          </PageTitleRow>
          <PageDescription>
            Version 1.0
          </PageDescription>
        </PageTitleSection>
        {isActiveVersion && (
          <Menu
            button={props => (
              <Button {...props}>
                Actions
                <Button.EndIcon>
                  <ChevronDownIcon />
                </Button.EndIcon>
              </Button>
            )}
            placement="bottom-end"
          >
            <Item value="deactivate">Deactivate</Item>
          </Menu>
        )}
      </PageHeaderWithActions>

      <ContentCard style={{ marginBottom: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <MD style={{ margin: '0 0 4px 0', fontWeight: 600, color: PALETTE.grey[900] }}>
            Policy document
          </MD>
          <Button href="#" isLink style={{ fontSize: 14, padding: 0 }}>
            IT_Change_Management_Policy_v2.pdf
          </Button>
        </div>
        {isCreatingNew && (
          <Button isBasic>
            Re-upload policy
          </Button>
        )}
      </ContentCard>

      <AISuggestionsSection>
        <AISuggestionsTitle>
          Refine with admin copilot
          <SparkleIcon />
        </AISuggestionsTitle>
        <AISummaryText>
          Your change process is well-structured. Consider refining approval requirements and rollback procedures.
        </AISummaryText>
        <AISuggestionPills>
          <AISuggestionPill
            onMouseMove={handlePillMouseMove}
            onClick={() => handleSuggestionClick('Suggest missing fields')}
          >
            <span>Suggest missing fields</span>
          </AISuggestionPill>
          <AISuggestionPill
            onMouseMove={handlePillMouseMove}
            onClick={() => handleSuggestionClick('Review risk assessment')}
          >
            <span>Review risk assessment</span>
          </AISuggestionPill>
          <AISuggestionPill
            onMouseMove={handlePillMouseMove}
            onClick={() => handleSuggestionClick('Add workflow gates')}
          >
            <span>Add workflow gates</span>
          </AISuggestionPill>
          <AISuggestionPill
            onMouseMove={handlePillMouseMove}
            onClick={() => handleSuggestionClick('Optimize for compliance')}
          >
            <span>Optimize for compliance</span>
          </AISuggestionPill>
        </AISuggestionPills>
      </AISuggestionsSection>

      <PageContentSection>
        <SectionTitle>Change templates</SectionTitle>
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
                <Tag hue="red" size="small"><span>Required</span></Tag>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Affected systems</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Implementation date</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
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
                <FieldLabel>Implementation plan</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Rollback plan</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Test plan</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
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
                <FieldLabel>Emergency justification</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Rollback plan</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
              </FieldItem>
              <FieldItem>
                <FieldLabel>Post-implementation</FieldLabel>
                <Tag hue="red" size="small"><span>Required</span></Tag>
              </FieldItem>
            </FieldList>
          </TemplateCard>
        </CardGrid>
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Risk assessment matrix</SectionTitle>
        <RiskMatrix>
          <thead>
            <tr>
              <th>Change Type</th>
              <th>Low Priority</th>
              <th>Medium Priority</th>
              <th>High Priority</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Standard</strong></td>
              <td>
                <Tag hue={getRiskColor('low')} size="small"><span>Low</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
              <td>
                <Tag hue={getRiskColor('low')} size="small"><span>Low</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
              <td>
                <Tag hue={getRiskColor('medium')} size="small"><span>Medium</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
            </tr>
            <tr>
              <td><strong>Normal</strong></td>
              <td>
                <Tag hue={getRiskColor('low')} size="small"><span>Low</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
              <td>
                <Tag hue={getRiskColor('medium')} size="small"><span>Medium</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
              <td>
                <Tag hue={getRiskColor('high')} size="small"><span>High</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
            </tr>
            <tr>
              <td><strong>Emergency</strong></td>
              <td>
                <Tag hue={getRiskColor('medium')} size="small"><span>Medium</span></Tag>{' '}
                <Tag hue="grey" size="small"><span>ITIL DEFAULT</span></Tag>
              </td>
              <td>
                <Tag hue={getRiskColor('high')} size="small"><span>High</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
              <td>
                <Tag hue={getRiskColor('high')} size="small"><span>High</span></Tag>{' '}
                <Tag hue="blue" size="small"><span>FROM POLICY</span></Tag>
              </td>
            </tr>
          </tbody>
        </RiskMatrix>
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Workflow state gates</SectionTitle>
        <MD style={{ color: PALETTE.grey[700], lineHeight: 1.6 }}>
          <strong>Draft → Pending Approval:</strong> All required fields must be completed<br/>
          <strong>Pending Approval → Scheduled:</strong> CAB approval obtained (Normal) OR Auto-approved (Standard)<br/>
          <strong>Scheduled → In Progress:</strong> Implementation window reached<br/>
          <strong>In Progress → Completed:</strong> All tasks complete + Completion notes required<br/>
          <strong>Completed → Closed:</strong> Post-implementation review (Emergency only)
        </MD>
      </PageContentSection>

      <ActionFooter>
        <Button isBasic onClick={handleCancel} style={{ height: '40px', padding: '8px 16px' }}>
          Cancel
        </Button>
        {isCreatingNew ? (
          <SplitButton>
            <Button isPrimary onClick={handleActivateClick} style={{ height: '40px', padding: '8px 16px' }}>
              Activate change process
            </Button>
            <Menu
              button={props => (
                <Button {...props} isPrimary style={{ height: '40px', padding: '8px 12px' }}>
                  <ChevronDownIcon />
                </Button>
              )}
              placement="top-end"
            >
              <Item value="draft" onClick={handleSaveAsDraft}>
                Save as draft
              </Item>
            </Menu>
          </SplitButton>
        ) : (
          <Button isPrimary onClick={handleSaveAsNewVersion} style={{ height: '40px', padding: '8px 16px' }}>
            Save as new version
          </Button>
        )}
      </ActionFooter>

      {showSaveModal && (
        <Modal onClose={() => setShowSaveModal(false)}>
          <Header>
            Save as new version
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD>
              Version {nextVersion} will be created and activated with your changes. Version {currentVersion} will be deactivated and stored.
            </MD>
          </Body>
          <Footer style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button isBasic onClick={() => setShowSaveModal(false)}>
              Cancel
            </Button>
            <Button isPrimary onClick={handleConfirmSave}>
              Save as new version
            </Button>
          </Footer>
        </Modal>
      )}

      {showActivateModal && (
        <Modal onClose={() => setShowActivateModal(false)}>
          <Header>
            Activate change process
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD>
              Activating this change process will deactivate the current active version and store it. Do you want to continue?
            </MD>
          </Body>
          <Footer style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button isBasic onClick={() => setShowActivateModal(false)}>
              Cancel
            </Button>
            <Button isPrimary onClick={handleConfirmActivate}>
              Activate
            </Button>
          </Footer>
        </Modal>
      )}
    </PageWrapper>
  );
}
