import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button } from '@zendeskgarden/react-buttons';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import { Well } from '@zendeskgarden/react-notifications';
import { Modal, Header, Body, Footer, Close as ModalClose } from '@zendeskgarden/react-modals';
import { Sheet } from '@zendeskgarden/react-chrome';
import { Tag } from '@zendeskgarden/react-tags';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { SplitButton } from '@zendeskgarden/react-buttons';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import DownloadIcon from '@zendeskgarden/svg-icons/src/16/download-stroke.svg?react';
import CalendarIcon from '@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react';
import ClockIcon from '@zendeskgarden/svg-icons/src/16/clock-stroke.svg?react';
import AlertWarningIcon from '@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react';
import XStrokeIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';
import { FileUpload, Field, Label, Message, File as FileComponent } from '@zendeskgarden/react-forms';
import { Skeleton } from '@zendeskgarden/react-loaders';

// Policy state is stored per release so publishing in this version cannot
// change what the other versions of the prototype show.
const STORAGE_PREFIX = 'v4:';

const PageWrapper = styled.div`
  padding: 32px 40px;
  position: relative;
  box-sizing: border-box;
  min-width: 600px;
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
  position: absolute;
  bottom: 48px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  z-index: 10;
`;


const ContentCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 24px;
  margin-bottom: 24px;
  min-width: 0;
  box-sizing: border-box;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 20px 0;
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
  gap: 16px;
  min-width: 0;
`;

const TemplateCard = styled.div`
  padding: 16px;
  min-width: 0;
  box-sizing: border-box;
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
  max-width: 100%;
  border-collapse: collapse;
  table-layout: fixed;

  th, td {
    padding: 8px;
    text-align: left;
    border: 1px solid ${PALETTE.grey[300]};
    overflow-wrap: break-word;
    word-break: break-word;
    min-width: 0;
  }

  th {
    background: ${PALETTE.grey[200]};
    color: ${PALETTE.grey[900]};
    font-weight: 600;
    font-size: 12px;
  }

  td {
    background: ${PALETTE.white};
    color: ${PALETTE.grey[700]};
    font-size: 12px;
  }
`;

const StyledFileUpload = styled(FileUpload)`
  cursor: pointer;
  margin-top: 8px;

  input[type="file"] {
    width: 0.1px;
    height: 0.1px;
    opacity: 0;
    overflow: hidden;
    position: absolute;
    z-index: -1;
  }
`;

const StyledFileComponent = styled(FileComponent)`
  margin-top: 8px;
`;

const ContentWrapper = styled.div`
  display: flex;
  gap: 0;
  height: 100vh;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  position: relative;
`;

interface ChangeManagementDraftProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementDraft({ copilotMessageHandler }: ChangeManagementDraftProps = {}) {
  console.log('ChangeManagementDraft mounted', { hasCopilotHandler: !!copilotMessageHandler });
  const navigate = useNavigate();
  const location = useLocation();
  const [glowPosition, setGlowPosition] = useState({ x: 0, y: 0 });

  // Check if we're editing an active version or creating new
  const isActiveVersion = location.state?.isActive || false;
  const isCreatingNew = !location.state?.isActive;
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [showPolicySheet, setShowPolicySheet] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFileError, setShowFileError] = useState(false);
  const [isProcessingPolicy, setIsProcessingPolicy] = useState(false);
  const currentVersion = location.state?.currentVersion || '1.0';
  const [uploadedPolicyName, setUploadedPolicyName] = useState<string | null>(() => {
    // First check if policy was passed via navigation state (from upload flow)
    if (location.state?.policyDocument) {
      return location.state.policyDocument;
    }
    // Otherwise load policy document for the current version being edited
    const versionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${currentVersion}`;
    return localStorage.getItem(versionKey) || null;
  });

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
    // Save policy document for the NEW version being activated
    if (uploadedPolicyName) {
      const versionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${nextVersion}`;
      localStorage.setItem(versionKey, uploadedPolicyName);
    }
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
    // Save policy document for the new major version
    if (uploadedPolicyName) {
      const versionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${nextMajorVersion}`;
      localStorage.setItem(versionKey, uploadedPolicyName);
    }
    setShowActivateModal(false);
    // When activating a new change process, pass the new major version and deactivate existing
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, { state: { activated: true, newVersion: nextMajorVersion, previousVersion: existingActiveVersion } });
  };

  const handleConfirmSave = () => {
    // Save policy document for the next version (e.g., 1.0 → 1.1)
    if (uploadedPolicyName) {
      const versionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${nextVersion}`;
      localStorage.setItem(versionKey, uploadedPolicyName);
    }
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
    console.log('handleSuggestionClick called', { suggestion, hasHandler: !!copilotMessageHandler });
    if (copilotMessageHandler) {
      console.log('Opening copilot and sending message');
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(suggestion);
    } else {
      console.log('No copilot handler available');
    }
  };

  const handleFileSelect = (files: File[]) => {
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setShowFileError(false);
    }
  };

  const handleFileUploadClick = () => {
    const fakeFile = new File(['mock content'], 'IT_Change_Management_Policy.pdf', {
      type: 'application/pdf'
    });
    setSelectedFile(fakeFile);
    setShowFileError(false);
  };

  const handleDeleteFile = () => {
    setSelectedFile(null);
    setShowFileError(false);
  };

  const handleUploadSave = () => {
    if (!selectedFile) {
      setShowFileError(true);
      return;
    }
    const policyName = selectedFile.name;

    // Close modal and show processing state
    setShowUploadModal(false);
    setSelectedFile(null);
    setShowFileError(false);
    setIsProcessingPolicy(true);

    // Simulate AI processing the policy document
    setTimeout(() => {
      setUploadedPolicyName(policyName);
      // Store policy for the NEW version (nextVersion), not current version
      // This way when we save as version 1.1, only 1.1 has the policy, not 1.0
      const nextVersionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${nextVersion}`;
      localStorage.setItem(nextVersionKey, policyName);
      setIsProcessingPolicy(false);
    }, 3000);
  };

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return 'green';
      case 'medium': return 'yellow';
      case 'high': return 'red';
    }
  };

  return (
    <ContentWrapper>
    <div style={{ flex: 1, minWidth: 0, maxWidth: '100%', overflowY: 'auto', overflowX: 'auto', height: '100%', paddingBottom: '80px', boxSizing: 'border-box' }}>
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

      <ContentCard style={{ marginBottom: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, background: PALETTE.grey[100] }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <MD style={{ margin: '0 0 4px 0', fontWeight: 600, color: PALETTE.grey[900] }}>
            Policy document
          </MD>
          {isProcessingPolicy ? (
            <SM style={{ color: PALETTE.blue[600], margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Skeleton height="20px" width="300px" />
              <span>AI is reading your policy and updating templates...</span>
            </SM>
          ) : uploadedPolicyName ? (
            <Button onClick={() => setShowPolicySheet(true)} isLink style={{ fontSize: 14, padding: 0 }}>
              {uploadedPolicyName}
            </Button>
          ) : (
            <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
              No policy document uploaded. Upload a policy to automatically generate templates and configurations.
            </SM>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {!isProcessingPolicy && uploadedPolicyName && (
            <Button isBasic onClick={() => setShowPolicySheet(true)}>
              View policy
            </Button>
          )}
          {!isProcessingPolicy && (
            <Button isBasic onClick={() => setShowUploadModal(true)}>
              {uploadedPolicyName ? 'Re-upload policy' : 'Upload policy'}
            </Button>
          )}
        </div>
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
        {isProcessingPolicy ? (
          <CardGrid>
            <div style={{ padding: 16, background: 'white', borderRadius: 8, border: `1px solid ${PALETTE.grey[300]}` }}>
              <Skeleton height="120px" />
            </div>
            <div style={{ padding: 16, background: 'white', borderRadius: 8, border: `1px solid ${PALETTE.grey[300]}` }}>
              <Skeleton height="120px" />
            </div>
            <div style={{ padding: 16, background: 'white', borderRadius: 8, border: `1px solid ${PALETTE.grey[300]}` }}>
              <Skeleton height="120px" />
            </div>
          </CardGrid>
        ) : (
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
        )}
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Risk assessment matrix</SectionTitle>
        {isProcessingPolicy ? (
          <div style={{ padding: 16, background: 'white', borderRadius: 8, border: `1px solid ${PALETTE.grey[300]}` }}>
            <Skeleton height="200px" />
          </div>
        ) : (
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
        )}
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Scheduling and approvals</SectionTitle>

        {isProcessingPolicy ? (
          <>
            <div style={{ padding: 16, background: 'white', borderRadius: 8, border: `1px solid ${PALETTE.grey[300]}`, marginBottom: 16 }}>
              <Skeleton height="150px" />
            </div>
            <div style={{ padding: 16, background: 'white', borderRadius: 8, border: `1px solid ${PALETTE.grey[300]}` }}>
              <Skeleton height="150px" />
            </div>
          </>
        ) : (
        <>
        <ContentCard style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <CalendarIcon style={{ width: 20, height: 20, color: PALETTE.blue[600], marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 8 }}>
                Maintenance windows
              </MD>
              <MD style={{ color: PALETTE.grey[700], marginBottom: 16 }}>
                Standard maintenance windows for scheduled changes
              </MD>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SM style={{ color: PALETTE.grey[900], margin: 0, fontWeight: 600, minWidth: 100 }}>
                    Weekdays
                  </SM>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    Tuesday–Thursday, 10:00 PM – 2:00 AM EST
                  </SM>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SM style={{ color: PALETTE.grey[900], margin: 0, fontWeight: 600, minWidth: 100 }}>
                    Weekends
                  </SM>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    Saturday–Sunday, 12:00 AM – 6:00 AM EST
                  </SM>
                </div>
              </div>
            </div>
          </div>
        </ContentCard>

        <ContentCard style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <ClockIcon style={{ width: 20, height: 20, color: PALETTE.green[600], marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 8 }}>
                CAB meetings
              </MD>
              <MD style={{ color: PALETTE.grey[700], marginBottom: 16 }}>
                Change Advisory Board review schedule for Normal changes
              </MD>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SM style={{ color: PALETTE.grey[900], margin: 0, fontWeight: 600, minWidth: 100 }}>
                    Frequency
                  </SM>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    Every Wednesday at 2:00 PM EST
                  </SM>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SM style={{ color: PALETTE.grey[900], margin: 0, fontWeight: 600, minWidth: 100 }}>
                    Submission deadline
                  </SM>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    Monday at 5:00 PM EST (48 hours before meeting)
                  </SM>
                </div>
              </div>
            </div>
          </div>
        </ContentCard>

        <ContentCard>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <AlertWarningIcon style={{ width: 20, height: 20, color: PALETTE.red[600], marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 8 }}>
                Change freeze periods
              </MD>
              <MD style={{ color: PALETTE.grey[700], marginBottom: 16 }}>
                Blackout windows where only Emergency changes are permitted
              </MD>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <SM style={{ color: PALETTE.grey[900], margin: 0, fontWeight: 600, marginBottom: 4 }}>
                    Q4 Holiday Freeze
                  </SM>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    December 15, 2026 – January 5, 2027
                  </SM>
                </div>
                <div>
                  <SM style={{ color: PALETTE.grey[900], margin: 0, fontWeight: 600, marginBottom: 4 }}>
                    End of Quarter
                  </SM>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    Last 5 business days of each quarter
                  </SM>
                </div>
                <div>
                  <SM style={{ color: PALETTE.grey[900], margin: 0, fontWeight: 600, marginBottom: 4 }}>
                    Major Product Launches
                  </SM>
                  <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
                    7 days before and 3 days after scheduled launch dates
                  </SM>
                </div>
              </div>
            </div>
          </div>
        </ContentCard>
        </>
        )}
      </PageContentSection>
      </PageWrapper>
    </div>

      {showUploadModal && (
        <Modal onClose={() => setShowUploadModal(false)}>
          <Header>
            Upload policy document
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD style={{ marginBottom: 16 }}>
              Your policy document will be used to generate change templates, risk matrices, and workflow configurations.
            </MD>
            <Field>
              <Label>Policy document</Label>
              {!selectedFile ? (
                <StyledFileUpload
                  isDraggable
                  validation={showFileError ? 'error' : undefined}
                  onClick={handleFileUploadClick}
                >
                  Choose a file or drag and drop here
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      handleFileSelect(files);
                    }}
                  />
                </StyledFileUpload>
              ) : (
                <StyledFileComponent type="document">
                  {selectedFile.name}
                  <StyledFileComponent.Delete onClick={handleDeleteFile} />
                </StyledFileComponent>
              )}
              {showFileError && (
                <Message validation="error">Please select a file to upload</Message>
              )}
            </Field>
          </Body>
          <Footer style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button isBasic onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button isPrimary onClick={handleUploadSave}>
              Upload
            </Button>
          </Footer>
        </Modal>
      )}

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

      {showPolicySheet && (
        <div style={{ width: '380px', flexShrink: 0, borderLeft: `1px solid ${PALETTE.grey[300]}`, background: PALETTE.white, overflowY: 'auto', overflowX: 'hidden', height: '100%', paddingBottom: '120px' }}>
          <div style={{ padding: '20px 24px', borderBottom: `1px solid ${PALETTE.grey[300]}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: PALETTE.white, zIndex: 1 }}>
            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, margin: 0 }}>
              IT Change Management Policy v2
            </LG>
            <Button isBasic isPill onClick={() => setShowPolicySheet(false)} style={{ padding: '4px' }}>
              <XStrokeIcon />
            </Button>
          </div>
          <div style={{ padding: '20px 24px' }}>
            <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 16 }}>
              IT Change Management Policy
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              Version 2.0 • Effective Date: January 15, 2026 • Last Reviewed: June 4, 2026
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              1. Purpose
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              This policy establishes the framework for managing changes to IT systems, applications, and infrastructure to minimize service disruption and ensure business continuity. All IT changes must follow documented procedures to maintain system integrity, security, and compliance with regulatory requirements.
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              2. Scope
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              This policy applies to all IT changes affecting production systems, including infrastructure modifications, application deployments, configuration changes, and security updates. Changes to development and testing environments that do not impact production are excluded from formal change management processes.
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              3. Change Classification
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 16 }}>
              All changes are classified into three categories based on risk, impact, and urgency:
            </MD>

            <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 8 }}>
              Standard Changes
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 16 }}>
              Pre-approved, low-risk changes following established procedures. Examples include user access provisioning, routine patch deployment, and standard configuration updates. Standard changes require documentation but may proceed without CAB approval once validated against approved templates.
            </MD>

            <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 8 }}>
              Normal Changes
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 16 }}>
              Changes requiring formal review and approval due to moderate risk or broader impact. All Normal changes affecting production systems must be reviewed by the Change Advisory Board (CAB) during weekly meetings. Submission deadline is 48 hours before the scheduled CAB meeting.
            </MD>

            <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 8 }}>
              Emergency Changes
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              Urgent changes required to resolve critical incidents or security vulnerabilities. Emergency changes follow an expedited approval process but must include post-implementation review and documentation within 24 hours of completion.
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              4. Maintenance Windows
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 16 }}>
              Standard maintenance windows are established to minimize business disruption:
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 8 }}>
              • <strong>Weekdays:</strong> Tuesday through Thursday, 10:00 PM – 2:00 AM EST
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              • <strong>Weekends:</strong> Saturday and Sunday, 12:00 AM – 6:00 AM EST
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              5. Change Freeze Periods
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 16 }}>
              Blackout periods are defined to protect business-critical operations. Only Emergency changes are permitted during freeze periods:
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 8 }}>
              • <strong>Q4 Holiday Freeze:</strong> December 15 – January 5
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 8 }}>
              • <strong>End of Quarter:</strong> Last 5 business days of each fiscal quarter
            </MD>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              • <strong>Major Product Launches:</strong> 7 days before and 3 days after scheduled launch dates
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              6. Risk Assessment Requirements
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              All changes must document business impact, technical risk level, affected systems, and rollback procedures. Risk levels are categorized as Low, Medium, or High based on potential service disruption, data exposure, and recovery complexity. High-risk changes require additional stakeholder approval and enhanced testing procedures.
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              7. Change Advisory Board (CAB)
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              The CAB meets weekly on Wednesdays at 2:00 PM EST to review Normal and Emergency changes. The board includes representatives from IT Operations, Security, Application Development, and Business Units. CAB reviews assess technical feasibility, business impact, resource requirements, and scheduling constraints.
            </MD>

            <LG style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 12, marginTop: 24 }}>
              8. Compliance and Audit
            </LG>
            <MD style={{ color: PALETTE.grey[700], lineHeight: '24px', marginBottom: 24 }}>
              All changes must maintain audit trails documenting approvals, implementation details, and post-change validation. Change records are retained for seven years to support regulatory compliance and internal audits. Non-compliance with this policy may result in disciplinary action and mandatory change management training.
            </MD>
          </div>
        </div>
      )}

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
    </ContentWrapper>
  );
}
