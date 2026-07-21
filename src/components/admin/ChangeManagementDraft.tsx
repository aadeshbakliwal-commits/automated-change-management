import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import {
  ThemeProvider,
  XXL,
  LG,
  MD,
  SM,
  PALETTE,
  getColor,
  Button,
  Well,
  Modal,
  Tag,
  Breadcrumb,
  Table,
  FileUpload,
  Field,
  File as FileComponent,
  Skeleton,
} from '@zendesk-ui/react-components';
import CalendarIcon from '@zendesk-ui/assets/icons/20px/calendar-fill.svg?react';
import InfoIcon from '@zendesk-ui/assets/icons/20px/circle-info-stroke.svg?react';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react';
import NewWindowIcon from '@zendesk-ui/assets/icons/20px/external-link-fill.svg?react';
import XStrokeIcon from '@zendesk-ui/assets/icons/20px/x-fill.svg?react';
// No Flora 20px equivalent yet — Garden fallback (per flora-check).
import DownloadIcon from '@zendeskgarden/svg-icons/src/16/download-stroke.svg?react';
import ClockIcon from '@zendeskgarden/svg-icons/src/16/clock-stroke.svg?react';
import AlertWarningIcon from '@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react';
import CircleStrokeIcon from '@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react';
import ApproverTag from '../ApproverTag';
import { defaultPlaybooks } from './ChangeManagementTemplates';
import RiskPill from '../RiskPill';

// Flora exposes these as compound subcomponents of Modal.
const Header = Modal.Header;
const Body = Modal.Body;
const Footer = Modal.Footer;
const ModalClose = Modal.Close;
const PageWrapper = styled.div`
  padding: 32px 40px;
  position: relative;
  box-sizing: border-box;
  min-width: 600px;
  /* Content width 1280px plus the left/right 40px gutters. */
  max-width: 1360px;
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

const PageContentSection = styled.div`
  margin-bottom: 24px;
`;

const ActionFooter = styled.div`
  padding: 20px 0;
  background-color: ${PALETTE.white};
  border-top: 1px solid ${PALETTE.grey[300]};
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 10;
`;

// Constrains the footer content to the same column width as the page content
// above, so the actions align to the content's right edge (not the screen's).
const ActionFooterInner = styled.div`
  max-width: 1360px;
  padding: 0 40px;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
`;

const FooterInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${PALETTE.grey[700]};

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.grey[600]};
    flex-shrink: 0;
  }
`;

const FooterActions = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;


const ContentCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  min-width: 0;
  box-sizing: border-box;`;

const IconChip = styled.div<{ $bg: string }>`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: ${props => props.$bg};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const PolicyDocLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 12px 0;
  display: block;
`;

const PolicyDocCard = styled.div<{ $clickable?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  box-sizing: border-box;
  cursor: ${props => (props.$clickable ? 'pointer' : 'default')};
  transition: background 0.1s ease, border-color 0.1s ease;

  &:hover {
    background: ${props => (props.$clickable ? PALETTE.grey[100] : PALETTE.white)};
    border-color: ${props => (props.$clickable ? PALETTE.grey[400] : PALETTE.grey[300])};
  }
`;

const PolicyDocIcon = styled.div`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.blue[100]};
  border-radius: 8px;
  flex-shrink: 0;
`;

const PolicyDocText = styled.div`
  flex: 1;
  min-width: 0;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const InfoRow = styled.div`
  display: flex;
  gap: 24px;
  margin-bottom: 12px;
  align-items: flex-start;

  &:last-child {
    margin-bottom: 0;
  }
`;

const InfoLabel = styled.div`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
  /* Fixed width so the value always starts at the same spot; long labels wrap
     to the next line instead of pushing the value. */
  width: 140px;
  flex-shrink: 0;
  overflow-wrap: break-word;
`;

const InfoValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  flex: 1;
`;

const ScopeLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 12px 0;
`;

const TagColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
`;

const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ScopeText = styled(MD)`
  color: ${PALETTE.grey[700]};
`;

const TwoColumnRow = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: stretch;
`;

const Column = styled.div`
  flex: 1;
  min-width: 280px;
  display: flex;
  flex-direction: column;
`;

const CheckList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const CheckItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: ${PALETTE.grey[800]};
  font-size: 14px;
  line-height: 20px;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

const PlannedTaskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const PlannedTaskItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
`;

const PlannedTaskMarker = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  height: 20px;
  color: ${PALETTE.grey[600]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const PlannedTaskText = styled(MD)`
  margin: 0;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
`;

// Playbook tile, mirroring the create-wizard's playbook selection tiles:
// a card with title, description, and change-type + risk tags.
const PlaybookTile = styled.a`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  box-sizing: border-box;
  text-decoration: none;
  min-width: 0;
  transition: background-color 0.25s ease-in-out, border-color 0.25s ease-in-out;

  &:hover {
    border-color: ${props => getColor({ theme: props.theme, variable: 'border.primaryEmphasis' })};
    background-color: ${props => getColor({ theme: props.theme, variable: 'background.primaryEmphasis', transparency: props.theme.opacity[100] })};
  }
`;

const PlaybookTileHead = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;

  & > svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.grey[600]};
    flex-shrink: 0;
  }
`;

const PlaybookTileTitle = styled.span`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  min-width: 0;
`;

const PlaybookTileDesc = styled.span`
  color: ${PALETTE.grey[700]};
  font-size: 13px;
  line-height: 18px;
`;

const PlaybookTileTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
`;

// Playbook status tag — matches the playbooks table (Active is green, the rest
// use the neutral default).
const PLAYBOOK_STATUS_HUE: Record<string, string | undefined> = {
  active: 'green',
  draft: undefined,
  inactive: undefined,
  archived: undefined,
};

const PLAYBOOK_STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  draft: 'Draft',
  inactive: 'Inactive',
  archived: 'Archived',
};

const WorkflowsCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;  overflow: hidden;
`;

const WorkflowRow = styled.div`
  padding: 20px;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &:last-child {
    border-bottom: none;
  }
`;

const SectionSubtitle = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

const ChangeTypeDesc = styled(MD)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const WORKFLOWS = [
  {
    type: 'Standard',
    color: PALETTE.green[600],
    description: 'Pre-approved, low-risk changes that follow a documented, repeatable procedure. No CAB review is needed, so they take the fast path and can be implemented on demand.',
    steps: ['Draft', 'Auto-approved', 'Scheduled', 'In progress', 'Completed'],
  },
  {
    type: 'Normal',
    color: PALETTE.blue[600],
    description: 'Production-impacting changes that need formal assessment before they go ahead. The Change Advisory Board (CAB) reviews each one for risk, impact, and timing, then schedules it for release.',
    steps: ['Draft', 'Peer review', 'CAB review', 'Scheduled', 'In progress', 'Validation', 'Completed'],
  },
  {
    type: 'Emergency',
    color: PALETTE.red[600],
    description: 'Urgent changes that respond to a live incident or critical vulnerability. They follow an expedited path with executive sign-off, then a post-implementation review once service is restored.',
    steps: ['Draft', 'Emergency approval', 'In progress', 'Post-implementation review', 'Completed'],
  },
];

const REQUIRED_FIELDS = [
  'Change description',
  'Affected systems',
  'Implementation date',
  'Implementation plan',
  'Rollback plan',
  'Test plan',
  'Emergency justification',
  'Post-implementation',
];

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
  gap: 16px;
  min-width: 0;
`;

const TemplateCard = styled.div`
  padding: 20px;
  min-width: 0;
  box-sizing: border-box;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;`;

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

const TemplateTitle = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const PillWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const TableCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  overflow: hidden;  padding: 8px 16px;

  tbody tr:last-child,
  tbody tr:last-child td {
    border-bottom: none;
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
  height: 100%;
  min-height: 0;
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

export default function ChangeManagementDraft(props: ChangeManagementDraftProps = {}) {
  return (
    <ThemeProvider>
      <ChangeManagementDraftContent {...props} />
    </ThemeProvider>
  );
}

function ChangeManagementDraftContent({ copilotMessageHandler }: ChangeManagementDraftProps = {}) {
  console.log('ChangeManagementDraft mounted', { hasCopilotHandler: !!copilotMessageHandler });
  const navigate = useNavigate();
  const location = useLocation();
  // Check if we're editing an active version, restoring an old one, or creating new
  const isActiveVersion = location.state?.isActive || false;
  const isRestoreMode = location.state?.isRestore || false;
  const isPreviousVersion = location.state?.isPrevious || false;
  const isCreatingNew = !location.state?.isActive && !isRestoreMode;
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [showPolicySheet, setShowPolicySheet] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFileError, setShowFileError] = useState(false);
  const [isProcessingPolicy, setIsProcessingPolicy] = useState(false);
  // Footer (Cancel/Publish) only shows once the user has actually made a change.
  // Arriving via a fresh upload counts as a change; just opening to view does not.
  const [hasChanges, setHasChanges] = useState(isCreatingNew && !isPreviousVersion);
  const currentVersion = location.state?.currentVersion || '1.0';
  const [uploadedPolicyName, setUploadedPolicyName] = useState<string | null>(() => {
    // First check if policy was passed via navigation state (from upload flow)
    if (location.state?.policyDocument) {
      return location.state.policyDocument;
    }
    // Otherwise load policy document for the current version being edited
    const versionKey = `changeProcessPolicyDocument_${currentVersion}`;
    return localStorage.getItem(versionKey) || null;
  });

  // Navigation state is the source of truth during the upload flow because the
  // prototype's default active version (1.0) may not be persisted yet.
  const storedActiveVersion = localStorage.getItem('changeProcessActiveVersion');
  const hasActiveVersion =
    location.state?.hasActiveVersion ??
    Boolean(storedActiveVersion || isActiveVersion || isPreviousVersion || isRestoreMode);
  const existingActiveVersion =
    storedActiveVersion ||
    location.state?.activeVersion ||
    (hasActiveVersion ? currentVersion : '1.0');

  // Calculate next version — every publish/upload/re-upload bumps the MAJOR
  // version by 1 (1.0 → 2.0 → 3.0). There are no minor (1.x) versions.
  const existingVersionParts = existingActiveVersion.split('.');
  // First publish (no active version yet) starts at 1.0; otherwise bump the major version
  const nextMajorVersion = hasActiveVersion ? `${parseInt(existingVersionParts[0]) + 1}.0` : '1.0';

  const nextVersion = nextMajorVersion;

  const handleCancel = () => {
    navigate(-1); // Go back to the main change process page
  };

  const handleActivate = () => {
    // Save policy document for the NEW version being activated
    if (uploadedPolicyName) {
      const versionKey = `changeProcessPolicyDocument_${nextVersion}`;
      localStorage.setItem(versionKey, uploadedPolicyName);
    }
    // Navigate back to the main change policy page with the newly published version
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, {
      state: {
        activated: true,
        newVersion: nextVersion,
        ...(hasActiveVersion ? { previousVersion: existingActiveVersion } : {}),
      },
    });
  };

  const handleSaveAsNewVersion = () => {
    if (isActiveVersion) {
      setShowSaveModal(true);
    } else {
      handleActivate();
    }
  };

  const handleActivateClick = () => {
    // If creating/restoring and there's already an active version, confirm the archive first
    if ((isCreatingNew || isRestoreMode) && hasActiveVersion) {
      setShowActivateModal(true);
    } else {
      handleActivate();
    }
  };

  const handleConfirmActivate = () => {
    // Save policy document for the new major version
    if (uploadedPolicyName) {
      const versionKey = `changeProcessPolicyDocument_${nextMajorVersion}`;
      localStorage.setItem(versionKey, uploadedPolicyName);
    }
    setShowActivateModal(false);
    // When activating a new change process, pass the new major version and deactivate existing
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, { state: { activated: true, newVersion: nextMajorVersion, previousVersion: existingActiveVersion } });
  };

  const handleConfirmSave = () => {
    // Save the policy document for the next major version (e.g., 1.0 → 2.0).
    if (uploadedPolicyName) {
      const versionKey = `changeProcessPolicyDocument_${nextVersion}`;
      localStorage.setItem(versionKey, uploadedPolicyName);
    }
    setShowSaveModal(false);
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
    navigate(basePath, { state: { activated: true, newVersion: nextVersion, previousVersion: currentVersion } });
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

    setHasChanges(true);

    // Simulate AI processing the policy document
    setTimeout(() => {
      setUploadedPolicyName(policyName);
      // Store policy for the NEW version (nextVersion), not current version
      // This way only the new version has the replacement policy document.
      const nextVersionKey = `changeProcessPolicyDocument_${nextVersion}`;
      localStorage.setItem(nextVersionKey, policyName);
      setIsProcessingPolicy(false);
    }, 3000);
  };

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return 'kale';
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
          <span>Change policy</span>
          <span>{isRestoreMode ? 'Restore' : (isActiveVersion || isPreviousVersion) ? 'Policy' : 'Create'}</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitleRow>
            <PageTitle>
              {isRestoreMode
                ? `Restore version ${currentVersion}`
                : (isActiveVersion || isPreviousVersion)
                ? 'Change policy'
                : 'Create change policy'}
            </PageTitle>
            <Tag
              size="medium"
              hue={!hasChanges && isActiveVersion ? 'green' : undefined}
            >
              <span>
                {hasChanges
                  ? 'Draft'
                  : isPreviousVersion || isRestoreMode
                    ? 'Inactive'
                    : isActiveVersion
                      ? 'Active'
                      : 'Draft'}
              </span>
            </Tag>
          </PageTitleRow>
          <PageDescription>
            {isRestoreMode && !hasChanges
              ? `Review version ${currentVersion} before publishing it.`
              : hasChanges
                ? `Version ${nextVersion}`
                : isActiveVersion || isPreviousVersion
                  ? `Version ${currentVersion}`
                  : `Version ${nextVersion}`}
          </PageDescription>
        </PageTitleSection>
      </PageHeaderWithActions>

      <div style={{ marginBottom: 32 }}>
        <PolicyDocLabel>Policy document</PolicyDocLabel>
        <PolicyDocCard
          $clickable={!isProcessingPolicy && !!uploadedPolicyName}
          onClick={!isProcessingPolicy && uploadedPolicyName ? () => setShowPolicySheet(true) : undefined}
        >
          <PolicyDocIcon>
            <FileDocumentIcon style={{ width: 20, height: 20, color: PALETTE.blue[600] }} />
          </PolicyDocIcon>
          <PolicyDocText>
            {isProcessingPolicy ? (
              <SM style={{ color: PALETTE.blue[600], margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Skeleton height="20px" width="260px" />
                <span>AI is reading your policy and updating templates...</span>
              </SM>
            ) : uploadedPolicyName ? (
              <MD style={{ color: PALETTE.grey[900], fontWeight: 600, margin: 0 }}>
                {uploadedPolicyName}
              </MD>
            ) : (
              <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                No policy document uploaded. Upload a policy to automatically generate templates and configurations.
              </SM>
            )}
          </PolicyDocText>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            {!isProcessingPolicy && uploadedPolicyName && (
              <Button
                isBasic
                onClick={(e) => {
                  e.stopPropagation();
                  const versionMatch = window.location.pathname.match(/\/(v\d+)/);
                  const basePath = versionMatch ? `/${versionMatch[1]}/admin/change-process` : '/admin/change-process';
                  navigate(`${basePath}/document`);
                }}
              >
                View
              </Button>
            )}
            {!isProcessingPolicy && (
              <Button
                isBasic
                onClick={(e) => {
                  e.stopPropagation();
                  setShowUploadModal(true);
                }}
              >
                {uploadedPolicyName ? 'Re-upload' : 'Upload policy'}
              </Button>
            )}
          </div>
        </PolicyDocCard>
      </div>

      <PageContentSection>
        <SectionTitle>Change types</SectionTitle>
        <SectionSubtitle>
          The categories of change this policy governs. Each type follows its own approval path, matched to its risk, impact, and urgency.
        </SectionSubtitle>
        {isProcessingPolicy ? (
          <CardGrid>
            <div style={{ padding: 20, background: 'white', borderRadius: 12, border: `1px solid ${PALETTE.grey[300]}` }}>
              <Skeleton height="80px" />
            </div>
            <div style={{ padding: 20, background: 'white', borderRadius: 12, border: `1px solid ${PALETTE.grey[300]}` }}>
              <Skeleton height="80px" />
            </div>
            <div style={{ padding: 20, background: 'white', borderRadius: 12, border: `1px solid ${PALETTE.grey[300]}` }}>
              <Skeleton height="80px" />
            </div>
          </CardGrid>
        ) : (
          <CardGrid>
            {WORKFLOWS.map(changeType => (
              <TemplateCard key={changeType.type}>
                <TemplateHeader>
                  <TemplateIcon $color={changeType.color} />
                  <TemplateTitle>{changeType.type}</TemplateTitle>
                </TemplateHeader>
                <ChangeTypeDesc>{changeType.description}</ChangeTypeDesc>
              </TemplateCard>
            ))}
          </CardGrid>
        )}
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Risk assessment matrix</SectionTitle>
        <SectionSubtitle>
          How change type and priority combine to set each request's risk level.
        </SectionSubtitle>
        {isProcessingPolicy ? (
          <div style={{ padding: 16, background: 'white', borderRadius: 8, border: `1px solid ${PALETTE.grey[300]}` }}>
            <Skeleton height="200px" />
          </div>
        ) : (
        <TableCard>
          <Table>
            <Table.Head>
              <Table.HeaderRow>
                <Table.HeaderCell width="25%">Change type</Table.HeaderCell>
                <Table.HeaderCell width="25%">Low priority</Table.HeaderCell>
                <Table.HeaderCell width="25%">Medium priority</Table.HeaderCell>
                <Table.HeaderCell width="25%">High priority</Table.HeaderCell>
              </Table.HeaderRow>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <TemplateIcon $color={PALETTE.green[600]} />
                    <strong>Standard</strong>
                  </span>
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="Low" />
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="Low" />
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="Medium" />
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <TemplateIcon $color={PALETTE.blue[600]} />
                    <strong>Normal</strong>
                  </span>
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="Low" />
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="Medium" />
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="High" />
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <TemplateIcon $color={PALETTE.red[600]} />
                    <strong>Emergency</strong>
                  </span>
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="Medium" />
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="High" />
                </Table.Cell>
                <Table.Cell>
                  <RiskPill level="High" />
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </TableCard>
        )}
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Approvals</SectionTitle>
        <SectionSubtitle>
          Who must sign off before each type of change can proceed.
        </SectionSubtitle>
        {isProcessingPolicy ? (
          <div style={{ padding: 20, background: 'white', borderRadius: 12, border: `1px solid ${PALETTE.grey[300]}` }}>
            <Skeleton height="160px" />
          </div>
        ) : (
          <TableCard>
            <Table>
              <Table.Head>
                <Table.HeaderRow>
                  <Table.HeaderCell width="30%">Change type</Table.HeaderCell>
                  <Table.HeaderCell width="70%">Approver groups/users</Table.HeaderCell>
                </Table.HeaderRow>
              </Table.Head>
              <Table.Body>
                <Table.Row>
                  <Table.Cell>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <TemplateIcon $color={PALETTE.green[600]} />
                      Standard
                    </span>
                  </Table.Cell>
                  <Table.Cell style={{ color: PALETTE.grey[700] }}>
                    Pre-approved (no CAB)
                  </Table.Cell>
                </Table.Row>
                <Table.Row>
                  <Table.Cell>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <TemplateIcon $color={PALETTE.blue[600]} />
                      Normal
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      <ApproverTag name="Line manager" isGroup />
                      <ApproverTag name="Change Advisory Board (CAB)" isGroup />
                      <ApproverTag name="Security team" isGroup />
                      <ApproverTag name="Infrastructure team" isGroup />
                    </div>
                  </Table.Cell>
                </Table.Row>
                <Table.Row>
                  <Table.Cell>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <TemplateIcon $color={PALETTE.red[600]} />
                      Emergency
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <ApproverTag name="Emergency approver" isGroup />
                  </Table.Cell>
                </Table.Row>
              </Table.Body>
            </Table>
          </TableCard>
        )}
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Scheduling</SectionTitle>
        <SectionSubtitle>
          Approved maintenance windows, CAB meeting times, and change freeze periods.
        </SectionSubtitle>

        {isProcessingPolicy ? (
          <div style={{ padding: 20, background: 'white', borderRadius: 12, border: `1px solid ${PALETTE.grey[300]}` }}>
            <Skeleton height="220px" />
          </div>
        ) : (
        <WorkflowsCard>
          <WorkflowRow>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <IconChip $bg={PALETTE.blue[100]}>
                <CalendarIcon style={{ width: 18, height: 18, color: PALETTE.blue[600] }} />
              </IconChip>
              <div style={{ flex: 1 }}>
                <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 4 }}>
                  Maintenance windows
                </MD>
                <MD style={{ color: PALETTE.grey[700], marginBottom: 16 }}>
                  Standard maintenance windows for scheduled changes
                </MD>
                <InfoRow>
                  <InfoLabel>Weekdays</InfoLabel>
                  <InfoValue>Tuesday–Thursday, 10:00 PM – 2:00 AM EST</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Weekends</InfoLabel>
                  <InfoValue>Saturday–Sunday, 12:00 AM – 6:00 AM EST</InfoValue>
                </InfoRow>
              </div>
            </div>
          </WorkflowRow>

          <WorkflowRow>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <IconChip $bg={PALETTE.green[100]}>
                <ClockIcon style={{ width: 18, height: 18, color: PALETTE.green[700] }} />
              </IconChip>
              <div style={{ flex: 1 }}>
                <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 4 }}>
                  CAB meetings
                </MD>
                <MD style={{ color: PALETTE.grey[700], marginBottom: 16 }}>
                  Change Advisory Board review schedule for Normal changes
                </MD>
                <InfoRow>
                  <InfoLabel>Frequency</InfoLabel>
                  <InfoValue>Every Wednesday at 2:00 PM EST</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Submission deadline</InfoLabel>
                  <InfoValue>Monday at 5:00 PM EST (48 hours before meeting)</InfoValue>
                </InfoRow>
              </div>
            </div>
          </WorkflowRow>

          <WorkflowRow>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <IconChip $bg={PALETTE.red[100]}>
                <AlertWarningIcon style={{ width: 18, height: 18, color: PALETTE.red[600] }} />
              </IconChip>
              <div style={{ flex: 1 }}>
                <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 4 }}>
                  Change freeze periods
                </MD>
                <MD style={{ color: PALETTE.grey[700], marginBottom: 16 }}>
                  Blackout windows where only Emergency changes are permitted
                </MD>
                <InfoRow>
                  <InfoLabel>Q4 holiday freeze</InfoLabel>
                  <InfoValue>December 15, 2026 – January 5, 2027</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>End of quarter</InfoLabel>
                  <InfoValue>Last 5 business days of each quarter</InfoValue>
                </InfoRow>
                <InfoRow>
                  <InfoLabel>Major product launches</InfoLabel>
                  <InfoValue>7 days before and 3 days after scheduled launch dates</InfoValue>
                </InfoRow>
              </div>
            </div>
          </WorkflowRow>
        </WorkflowsCard>
        )}
      </PageContentSection>

      <PageContentSection>
        <TwoColumnRow>
          <Column>
            <SectionTitle>Post-implementation</SectionTitle>
            <SectionSubtitle>
              Checks to verify, monitor, and review a change once it's live.
            </SectionSubtitle>
            <ContentCard style={{ marginBottom: 0, flex: 1 }}>
              <PlannedTaskList>
                <PlannedTaskItem>
                  <PlannedTaskMarker>
                    <CircleStrokeIcon aria-hidden="true" />
                  </PlannedTaskMarker>
                  <PlannedTaskText>
                    Verify implementation against the planned outcome within 24 hours.
                  </PlannedTaskText>
                </PlannedTaskItem>
                <PlannedTaskItem>
                  <PlannedTaskMarker>
                    <CircleStrokeIcon aria-hidden="true" />
                  </PlannedTaskMarker>
                  <PlannedTaskText>
                    Confirm monitoring stays healthy for 7 days post-deployment.
                  </PlannedTaskText>
                </PlannedTaskItem>
                <PlannedTaskItem>
                  <PlannedTaskMarker>
                    <CircleStrokeIcon aria-hidden="true" />
                  </PlannedTaskMarker>
                  <PlannedTaskText>
                    Conduct a post-implementation review for Emergency and failed changes.
                  </PlannedTaskText>
                </PlannedTaskItem>
              </PlannedTaskList>
            </ContentCard>
          </Column>

          <Column>
            <SectionTitle>Exceptions</SectionTitle>
            <SectionSubtitle>
              When a change may deviate from this policy, and who can authorize it.
            </SectionSubtitle>
            <ContentCard style={{ marginBottom: 0, flex: 1 }}>
              <CheckList>
                <CheckItem>
                  <AlertWarningIcon style={{ color: PALETTE.red[600] }} />
                  Freeze period override requires VP-level approval.
                </CheckItem>
                <CheckItem>
                  <AlertWarningIcon style={{ color: PALETTE.red[600] }} />
                  CAB bypass is only permitted for genuine Emergency changes.
                </CheckItem>
                <CheckItem>
                  <AlertWarningIcon style={{ color: PALETTE.red[600] }} />
                  Documentation waiver is never permitted. A rollback plan is mandatory.
                </CheckItem>
              </CheckList>
            </ContentCard>
          </Column>
        </TwoColumnRow>
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Required fields</SectionTitle>
        <SectionSubtitle>
          The details every change request must capture before it can be submitted.
        </SectionSubtitle>
        {isProcessingPolicy ? (
          <div style={{ padding: 20, background: 'white', borderRadius: 12, border: `1px solid ${PALETTE.grey[300]}` }}>
            <Skeleton height="60px" />
          </div>
        ) : (
          <ContentCard style={{ marginBottom: 0 }}>
            <PillWrap>
              {REQUIRED_FIELDS.map(field => (
                <Tag key={field} size="medium"><span>{field}</span></Tag>
              ))}
            </PillWrap>
          </ContentCard>
        )}
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Policy scope</SectionTitle>
        <SectionSubtitle>
          The systems and environments this change policy applies to.
        </SectionSubtitle>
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
              <ScopeLabel>Systems</ScopeLabel>
              <TagColumn>
                <Tag size="medium"><span>Production infrastructure</span></Tag>
                <Tag size="medium"><span>Customer-facing applications</span></Tag>
                <Tag size="medium"><span>Internal APIs and databases</span></Tag>
              </TagColumn>
            </TemplateCard>

            <TemplateCard>
              <ScopeLabel>Environments</ScopeLabel>
              <TagRow>
                <Tag size="medium"><span>Production</span></Tag>
                <Tag size="medium"><span>Pre-production / staging</span></Tag>
              </TagRow>
            </TemplateCard>

            <TemplateCard>
              <ScopeLabel>Out of scope</ScopeLabel>
              <ScopeText>Developer sandboxes · Local environments</ScopeText>
            </TemplateCard>
          </CardGrid>
        )}
      </PageContentSection>

      <PageContentSection>
        <SectionTitle>Related playbooks</SectionTitle>
        <SectionSubtitle>
          Reusable templates for recurring types of change. Each playbook lays out the required details, recommended actions, and step-by-step approvals to follow, so every request is consistent and nothing gets missed.
        </SectionSubtitle>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: 16 }}>
          {['CHG-ACCESS-001', 'CHG-HOTFIX-001', 'CHG-CICD-001']
            .map(id => defaultPlaybooks.find(p => p.id === id))
            .filter((p): p is (typeof defaultPlaybooks)[number] => Boolean(p))
            .map(playbook => (
              <PlaybookTile
                key={playbook.id}
                href="#"
                onClick={(e) => e.preventDefault()}
                style={{ flex: '1 1 220px' }}
              >
                <PlaybookTileHead>
                  <PlaybookTileTitle>{playbook.name}</PlaybookTileTitle>
                  <NewWindowIcon />
                </PlaybookTileHead>
                <PlaybookTileDesc>{playbook.shortDescription}</PlaybookTileDesc>
                <PlaybookTileTags>
                  <Tag size="small" hue={PLAYBOOK_STATUS_HUE[playbook.status]}>
                    <span>
                      {PLAYBOOK_STATUS_LABELS[playbook.status] ?? 'Inactive'}
                    </span>
                  </Tag>
                </PlaybookTileTags>
              </PlaybookTile>
            ))}
          <Button isBasic onClick={(e) => e.preventDefault()} style={{ flexShrink: 0, alignSelf: 'center' }}>
            More playbooks
            <Button.EndIcon>
              <NewWindowIcon />
            </Button.EndIcon>
          </Button>
        </div>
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
              Your policy document generates change templates, risk matrices, and workflow configurations.
            </MD>
            <Field>
              <Field.Label>Policy document</Field.Label>
              {!selectedFile ? (
                <StyledFileUpload
                  isDraggable
                  validation={showFileError ? 'error' : undefined}
                  onClick={handleFileUploadClick}
                >
                  Select a file or drag and drop here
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
                <Field.Message validation="error">Select a file to upload</Field.Message>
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
            Publish new version
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD>
              Version {nextVersion} will be published and become the active policy. Version {currentVersion} will be moved to version history.
            </MD>
          </Body>
          <Footer style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button isBasic onClick={() => setShowSaveModal(false)}>
              Cancel
            </Button>
            <Button isPrimary onClick={handleConfirmSave}>
              Publish
            </Button>
          </Footer>
        </Modal>
      )}

      {showActivateModal && (
        <Modal onClose={() => setShowActivateModal(false)}>
          <Header>
            Publish change policy
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD>
              Publishing this policy will deactivate the current active version and move it to version history. Do you want to continue?
            </MD>
          </Body>
          <Footer style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button isBasic onClick={() => setShowActivateModal(false)}>
              Cancel
            </Button>
            <Button isPrimary onClick={handleConfirmActivate}>
              Publish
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

      {hasChanges && (
        <ActionFooter>
          <ActionFooterInner>
          {hasActiveVersion ? (
            <FooterInfo>
              <InfoIcon />
              <SM style={{ margin: 0 }}>
                Version {existingActiveVersion} stays active until you publish this draft.
              </SM>
            </FooterInfo>
          ) : (
            <span />
          )}
          <FooterActions>
            <Button isBasic onClick={handleCancel} style={{ height: '40px', padding: '8px 16px' }}>
              Cancel
            </Button>
            {isRestoreMode ? (
              <Button isPrimary onClick={handleActivateClick} style={{ height: '40px', padding: '8px 16px' }}>
                Publish this as new version
              </Button>
            ) : (
              <Button
                isPrimary
                onClick={isActiveVersion ? handleSaveAsNewVersion : handleActivateClick}
                style={{ height: '40px', padding: '8px 16px' }}
              >
                {isPreviousVersion ? `Publish as new ${nextVersion}` : `Publish ${nextVersion}`}
              </Button>
            )}
          </FooterActions>
          </ActionFooterInner>
        </ActionFooter>
      )}
    </ContentWrapper>
  );
}
