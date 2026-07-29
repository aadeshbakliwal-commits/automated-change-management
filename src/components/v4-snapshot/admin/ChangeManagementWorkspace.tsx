import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button, Anchor } from '@zendeskgarden/react-buttons';
import { Well } from '@zendeskgarden/react-notifications';
import { FileUpload, Field, Label, Message, File as FileComponent } from '@zendeskgarden/react-forms';
import { Modal, Header, Body, Footer, Close as ModalClose } from '@zendeskgarden/react-modals';
import { IconButton } from '@zendeskgarden/react-buttons';
import XStrokeIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';
import { Alert, Title as AlertTitle } from '@zendeskgarden/react-notifications';
import { Dots, Skeleton } from '@zendeskgarden/react-loaders';
import { Tag } from '@zendeskgarden/react-tags';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Table } from '@zendeskgarden/react-tables';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import OverflowIcon from '@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react';
import UploadIcon from '@zendeskgarden/svg-icons/src/16/upload-stroke.svg?react';
import DownloadIcon from '@zendeskgarden/svg-icons/src/16/download-stroke.svg?react';
import InfoIcon from '@zendeskgarden/svg-icons/src/16/info-stroke.svg?react';
import CheckCircleIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';
import FileDocumentIcon from '@zendeskgarden/svg-icons/src/16/file-document-stroke.svg?react';
import NewWindowIcon from '@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react';
import SparkleStrokeIcon from '@zendeskgarden/svg-icons/src/16/sparkle-stroke.svg?react';
import CalendarIcon from '@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react';
import ClockIcon from '@zendeskgarden/svg-icons/src/16/clock-stroke.svg?react';
import AlertWarningIcon from '@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react';

// Policy state is stored per release so publishing in this version cannot
// change what the other versions of the prototype show.
const STORAGE_PREFIX = 'v4:';

// === Standard Admin Page Layout ===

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

const SectionHeader = styled.div`
  margin-bottom: 20px;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const SectionDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

// === Phase 1: Empty State ===

const EmptyStateContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 96px 0px;
  gap: 20px;
  background: ${PALETTE.white};
`;

const EmptyIconWrapper = styled.div`
  color: ${PALETTE.grey[700]};

  svg {
    width: 32px;
    height: 32px;
  }
`;

const EmptyStateContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
`;

const EmptyStateTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0;
  text-align: center;
`;

const EmptyStateDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  text-align: center;
`;

const EmptyStateButtonWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 0px 0px;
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


const ProcessingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  max-width: 630px;
`;

const StatusText = styled(LG)`
  color: ${PALETTE.grey[700]};
  margin-top: 24px;
  font-weight: 500;
`;

// === Phase 1: Preview Section ===


const PreviewEmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 64px 32px;
  min-height: 300px;
`;

// === Phase 2: Refinement Layout ===

const DraftBanner = styled.div`
  background: ${PALETTE.yellow[400]};
  color: ${PALETTE.grey[900]};
  padding: 12px 20px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: -32px -40px 32px -40px;
`;

const ContentCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 24px;
  margin-bottom: 64px;
`;

const CardTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 16px 0;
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

const RightPanel = styled.div`
  background: ${PALETTE.white};
  border-left: 1px solid ${PALETTE.grey[300]};
  padding: 24px;
  overflow-y: auto;
`;

const PanelTitle = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 16px 0;
`;

const ChatbotPlaceholder = styled(Well)`
  background: ${PALETTE.yellow[100]};
  border: 2px dashed ${PALETTE.yellow[600]};
  border-radius: 4px;
  padding: 32px 16px;
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
`;

const PlaceholderMessage = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  line-height: 1.6;
`;

const SplitScreenHeader = styled.div`
  position: sticky;
  top: 0;
  background: ${PALETTE.white};
  border-bottom: 1px solid ${PALETTE.grey[300]};
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 20;
  margin: -32px -40px 24px -40px;
`;

const FixedCTABar = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: ${PALETTE.white};
  border-top: 1px solid ${PALETTE.grey[300]};
  padding: 16px 20px;
  display: flex;
  justifyContent: flex-end;
  gap: 8px;
  z-index: 100;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);
`;

// === Phase 3: Active State ===

const ActiveBanner = styled.div`
  background: ${PALETTE.green[600]};
  color: ${PALETTE.white};
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -32px -40px 32px -40px;
`;

const BannerLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const BannerBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 14px;

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${PALETTE.white};
  }
`;

const BannerMeta = styled.div`
  display: flex;
  gap: 20px;
  font-size: 13px;
  opacity: 0.95;
`;

const MetaItem = styled.div``;

type WorkspacePhase = 'empty' | 'processing' | 'active';

export default function ChangeManagementWorkspace() {
  console.log('🔥🔥🔥 ChangeManagementWorkspace RELOADED - VERSION 2');
  const navigate = useNavigate();
  const location = useLocation();

  // Initialize with default active policy
  const [activeVersion, setActiveVersion] = useState(() => {
    return localStorage.getItem(`${STORAGE_PREFIX}changeProcessActiveVersion`) || '1.0';
  });
  const [previousVersions, setPreviousVersions] = useState<string[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`);
    return saved ? JSON.parse(saved) : [];
  });

  const [phase, setPhase] = useState<WorkspacePhase>(() => {
    // Check if we're coming from activation or save
    if (location.state?.activated || location.state?.savedAsDraft) {
      return 'active';
    }
    // Default to active if there's an active version (including default)
    return activeVersion ? 'active' : 'empty';
  });

  const [policyDocument, setPolicyDocument] = useState(() => {
    // Load policy for the current active version
    const versionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${activeVersion}`;
    return localStorage.getItem(versionKey) || null;
  });

  // Update version if coming from save
  useEffect(() => {
    if (location.state?.newVersion) {
      setActiveVersion(location.state.newVersion);
      localStorage.setItem(`${STORAGE_PREFIX}changeProcessActiveVersion`, location.state.newVersion);

      if (location.state.previousVersion) {
        setPreviousVersions(prev => {
          // Only add if not already in the list
          if (!prev.includes(location.state.previousVersion)) {
            const updated = [location.state.previousVersion, ...prev];
            localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify(updated));
            return updated;
          }
          return prev;
        });
      }
      // Clear location state after reading it
      window.history.replaceState({}, document.title);
    }

    // Sync policy document from localStorage for the current active version
    const versionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${activeVersion}`;
    const storedPolicy = localStorage.getItem(versionKey);
    if (storedPolicy !== policyDocument) {
      setPolicyDocument(storedPolicy);
    }
  }, [location.state, policyDocument]);
  const [processingMessage, setProcessingMessage] = useState('Reading policy document...');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFileError, setShowFileError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [versionToActivate, setVersionToActivate] = useState<string>('');

  const handleFileSelect = (files: File[]) => {
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setShowFileError(false);
    }
  };

  const handleFileUploadClick = () => {
    // Mock: Create a fake file when clicking the file upload area
    const fakeFile = new File(['mock content'], 'IT_Change_Management_Policy_v2.pdf', {
      type: 'application/pdf'
    });
    setSelectedFile(fakeFile);
    setShowFileError(false);
  };

  const handleDeleteFile = () => {
    setSelectedFile(null);
    setShowFileError(false);
  };

  const handleSaveFile = () => {
    console.log('handleSaveFile called', { selectedFile, phase, activeVersion });

    if (!selectedFile) {
      setShowFileError(true);
      return;
    }

    const fileName = selectedFile.name;
    const wasActive = phase === 'active';
    const version = activeVersion || '1.0';

    console.log('About to set phase to processing', { fileName, wasActive, version });

    // Don't save to localStorage yet - that happens when user saves the draft
    // Just pass the filename to the draft page via navigation state

    // Close modal immediately and show processing state
    setIsUploadModalOpen(false);
    setShowFileError(false);
    setPhase('processing');

    console.log('Phase set to processing, setTimeout starting');

    // Simulate processing then navigate to draft page
    setTimeout(() => {
      console.log('Navigating to draft', { wasActive, version, fileName });
      navigate('./draft', {
        state: {
          isActive: wasActive,
          currentVersion: version,
          policyDocument: fileName
        }
      });
      setSelectedFile(null);
    }, 3000);
  };

  const handleUploadNewVersion = () => {
    setIsUploadModalOpen(true);
  };

  const handleCreateNew = () => {
    // Navigate to draft page for creating a new change process
    navigate('./draft');
  };

  const handleOpenUploadModal = () => {
    setIsUploadModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setSelectedFile(null);
    setShowFileError(false);
  };

  const handleActivate = () => {
    setPhase('active');
  };

  const handleCancelRefinement = () => {
    setPhase('empty');
  };

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return 'green';
      case 'medium': return 'yellow';
      case 'high': return 'red';
    }
  };

  console.log('Rendering with phase:', phase);

  // === PHASE 1: Empty State ===
  if (phase === 'empty') {
    console.log('Rendering empty state');
    return (
      <PageWrapper>
        <BreadcrumbSection>
          <Breadcrumb>
            <span>IT Service Management</span>
            <span>Change management</span>
            <span>Change process</span>
          </Breadcrumb>
        </BreadcrumbSection>

        <PageHeaderSection>
          <PageTitle>Change process</PageTitle>
          <PageDescription>
            Upload your policy document to automatically generate change templates, risk matrices, and workflow configurations.{' '}
            <Anchor href="#" isExternal>
              Learn about change process configuration.
            </Anchor>
          </PageDescription>
        </PageHeaderSection>

        <EmptyStateContainer>
          <EmptyIconWrapper>
            <UploadIcon />
          </EmptyIconWrapper>
          <EmptyStateContent>
            <EmptyStateTitle>No change process configured</EmptyStateTitle>
            <EmptyStateDescription>
              Create a change process to configure change templates, risk matrices, workflow gates, and role permissions.
            </EmptyStateDescription>
          </EmptyStateContent>
          <EmptyStateButtonWrapper>
            <Button isPrimary size="large" onClick={handleOpenUploadModal}>
              Create change process
            </Button>
          </EmptyStateButtonWrapper>
        </EmptyStateContainer>

        {previousVersions.length > 0 && (
          <PageContentSection>
            <SectionTitle style={{ marginBottom: 20, fontWeight: 400 }}>Previous versions</SectionTitle>

            <Table>
              <Table.Head>
                <Table.HeaderRow>
                  <Table.HeaderCell width="10%">Version</Table.HeaderCell>
                  <Table.HeaderCell width="30%">Policy document</Table.HeaderCell>
                  <Table.HeaderCell width="15%">Modified by</Table.HeaderCell>
                  <Table.HeaderCell width="20%">Last modified</Table.HeaderCell>
                  <Table.HeaderCell width="15%">Status</Table.HeaderCell>
                  <Table.HeaderCell hasOverflow width="10%"></Table.HeaderCell>
                </Table.HeaderRow>
              </Table.Head>
              <Table.Body>
                {previousVersions.map((version, index) => (
                  <Table.Row key={version}>
                    <Table.Cell>
                      <Anchor href="#" onClick={(e) => e.preventDefault()}>
                        <MD style={{ fontWeight: 600 }}>{version}</MD>
                      </Anchor>
                    </Table.Cell>
                    <Table.Cell isTruncated>
                      <Anchor href="#" onClick={(e) => { e.preventDefault(); }} title="IT_Change_Management_Policy_v2.pdf" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        IT_Change_Management_Policy_v2.pdf
                      </Anchor>
                    </Table.Cell>
                    <Table.Cell>
                      <MD>Sarah Chen</MD>
                    </Table.Cell>
                    <Table.Cell>
                      <MD>June 4, 2026 at 9:42 AM</MD>
                    </Table.Cell>
                    <Table.Cell>
                      <Tag size="medium">
                        <span>Inactive</span>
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
                        <Item value="activate" onClick={() => handleActivateClick(version)}>
                          Activate
                        </Item>
                        <Item value="clone">Clone</Item>
                      </Menu>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </PageContentSection>
        )}

        {isUploadModalOpen && (
          <Modal onClose={handleCloseUploadModal}>
            <Header>
              {phase === 'active' ? 'Upload new policy document' : 'Upload policy document'}
              <ModalClose aria-label="Close modal" />
            </Header>
            <Body>
              <MD style={{ marginBottom: 16 }}>
                {phase === 'active'
                  ? 'Upload a new policy document to update your change templates, risk matrices, and workflow configurations.'
                  : 'Your policy document will be used to generate change templates, risk matrices, and workflow configurations.'}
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
              <Button isBasic onClick={handleCloseUploadModal}>
                Cancel
              </Button>
              <Button isPrimary onClick={handleSaveFile}>
                Save
              </Button>
            </Footer>
          </Modal>
        )}
      </PageWrapper>
    );
  }

  // === PHASE 2: Processing ===
  if (phase === 'processing') {
    console.log('Rendering processing state');
    return (
      <PageWrapper>
        <BreadcrumbSection>
          <Breadcrumb>
            <span>IT Service Management</span>
            <span>Change management</span>
            <span>Change process</span>
          </Breadcrumb>
        </BreadcrumbSection>

        <PageHeaderSection>
          <PageTitle>Change process</PageTitle>
          <PageDescription>
            Processing your policy document...
          </PageDescription>
        </PageHeaderSection>

        <PageContentSection>
          <SectionHeader>
            <Skeleton height="24px" width="200px" />
          </SectionHeader>
          <ContentCard>
            <Skeleton height="20px" width="150px" style={{ marginBottom: 16 }} />
            <CardGrid>
              <div>
                <Skeleton height="120px" />
              </div>
              <div>
                <Skeleton height="120px" />
              </div>
              <div>
                <Skeleton height="120px" />
              </div>
            </CardGrid>
          </ContentCard>
        </PageContentSection>

        <PageContentSection>
          <SectionHeader>
            <Skeleton height="24px" width="240px" />
          </SectionHeader>
          <ContentCard>
            <Skeleton height="200px" />
          </ContentCard>
        </PageContentSection>

        <PageContentSection>
          <SectionHeader>
            <Skeleton height="24px" width="220px" />
          </SectionHeader>
          <ContentCard>
            <Skeleton height="150px" />
          </ContentCard>
        </PageContentSection>
      </PageWrapper>
    );
  }

  const handleEdit = () => {
    // Pass the policy document state when navigating to edit
    navigate('./draft', {
      state: {
        isActive: true,
        currentVersion: activeVersion,
        policyDocument: policyDocument
      }
    });
  };

  const handleDeactivate = () => {
    // Move current active version to previous versions
    setPreviousVersions(prev => [activeVersion, ...prev]);
    localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify([activeVersion, ...previousVersions]));

    // Clear active version
    setActiveVersion('');
    localStorage.removeItem(`${STORAGE_PREFIX}changeProcessActiveVersion`);

    // Close modal and go to empty state
    setShowDeactivateModal(false);
    setPhase('empty');
  };

  const handleActivateClick = (version: string) => {
    setVersionToActivate(version);
    setShowActivateModal(true);
  };

  const handleConfirmActivate = () => {
    // If there's an existing active version, move it to previous versions
    if (activeVersion) {
      setPreviousVersions(prev => {
        const updated = [activeVersion, ...prev];
        localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify(updated));
        return updated;
      });
    }

    // Remove the version to activate from previous versions
    setPreviousVersions(prev => {
      const updated = prev.filter(v => v !== versionToActivate);
      localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify(updated));
      return updated;
    });

    // Set as active version
    setActiveVersion(versionToActivate);
    localStorage.setItem(`${STORAGE_PREFIX}changeProcessActiveVersion`, versionToActivate);

    // Close modal and set to active state
    setShowActivateModal(false);
    setPhase('active');
  };

  // === PHASE 3: Active ===
  console.log('Rendering active state');
  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <span>Change process</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitle>Change process</PageTitle>
          <PageDescription>
            Active configuration with version history
          </PageDescription>
        </PageTitleSection>
        <Button isPrimary onClick={() => {
          console.log('Upload new policy button clicked');
          setIsUploadModalOpen(true);
        }}>
          Upload new policy
        </Button>
      </PageHeaderWithActions>

      <ContentCard>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <SectionTitle style={{ margin: 0 }}>Version {activeVersion}</SectionTitle>
            <Tag hue="green">
              <span>Active</span>
            </Tag>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button isBasic onClick={handleEdit}>
              Edit
            </Button>
            <Menu
              button={props => (
                <IconButton {...props} isBasic>
                  <OverflowIcon />
                </IconButton>
              )}
              placement="bottom-end"
            >
              <Item value="clone">Clone</Item>
              <Item value="deactivate" isDanger onClick={() => setShowDeactivateModal(true)}>
                Deactivate
              </Item>
            </Menu>
          </div>
        </div>

        {policyDocument && (
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 4 }}>
              <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
                Originally from:
              </SM>
              <Anchor href="#" style={{ fontSize: 13 }}>
                {policyDocument}
              </Anchor>
            </div>
            <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
              Last modified by Sarah Chen on June 4, 2026 at 9:42 AM
            </SM>
          </div>
        )}

        <div style={{ paddingTop: 24, borderTop: `1px solid ${PALETTE.grey[300]}` }}>
          <MD style={{ color: PALETTE.grey[900], fontWeight: 600, marginBottom: 16 }}>
            Policy summary
          </MD>
          <MD style={{ color: PALETTE.grey[700], lineHeight: '22px', marginBottom: 16 }}>
            This policy establishes a risk-based approach with three change types: Standard changes follow pre-approved procedures for routine activities, Normal changes require formal CAB review for production impacts, and Emergency changes use expedited approval for critical incidents.
          </MD>
          <MD style={{ color: PALETTE.grey[700], lineHeight: '22px', marginBottom: 16 }}>
            All changes must document business impact, technical risk, and rollback procedures. CAB meetings occur weekly on Wednesdays, with submissions due 48 hours prior. Standard maintenance windows are Tuesday–Thursday evenings and weekend nights.
          </MD>
          <MD style={{ color: PALETTE.grey[700], lineHeight: '22px', marginBottom: 0 }}>
            Change freeze periods include Q4 holidays, end of quarter blackouts, and major product launch windows. Only Emergency changes are permitted during freeze periods.
          </MD>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16 }}>
            <SparkleStrokeIcon style={{ width: 12, height: 12, color: PALETTE.grey[700] }} />
            <SM style={{ color: PALETTE.grey[700], margin: 0 }}>
              Generated by AI
            </SM>
          </div>
        </div>
      </ContentCard>

      <PageContentSection>
        <SectionTitle style={{ marginBottom: 20, fontWeight: 400 }}>Previous versions</SectionTitle>

        <Table>
          <Table.Head>
            <Table.HeaderRow>
              <Table.HeaderCell width="10%">Version</Table.HeaderCell>
              <Table.HeaderCell width="30%">Policy document</Table.HeaderCell>
              <Table.HeaderCell width="15%">Modified by</Table.HeaderCell>
              <Table.HeaderCell width="20%">Last modified</Table.HeaderCell>
              <Table.HeaderCell width="15%">Status</Table.HeaderCell>
              <Table.HeaderCell hasOverflow width="10%"></Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
          <Table.Body>
            {previousVersions.length === 0 ? (
              <Table.Row style={{ borderBottom: 'none' }}>
                <Table.Cell colSpan={6} style={{ padding: 0, border: 'none' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '40px 0', background: PALETTE.white }}>
                    <div style={{ width: 32, height: 32, color: PALETTE.grey[600] }}>
                      <InfoIcon style={{ width: 32, height: 32 }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', textAlign: 'center' }}>
                      <LG style={{ color: PALETTE.grey[900], margin: 0 }}>No previous versions</LG>
                      <MD style={{ color: PALETTE.grey[600], margin: 0 }}>
                        All previous versions will be stored here.
                      </MD>
                    </div>
                  </div>
                </Table.Cell>
              </Table.Row>
            ) : (
              previousVersions.map((version, index) => (
                <Table.Row key={version}>
                  <Table.Cell>
                    <Anchor href="#" onClick={(e) => e.preventDefault()}>
                      <MD style={{ fontWeight: 600 }}>{version}</MD>
                    </Anchor>
                  </Table.Cell>
                  <Table.Cell isTruncated>
                    <Anchor href="#" onClick={(e) => { e.preventDefault(); }} title="IT_Change_Management_Policy_v2.pdf" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      IT_Change_Management_Policy_v2.pdf
                    </Anchor>
                  </Table.Cell>
                  <Table.Cell>
                    <MD>Sarah Chen</MD>
                  </Table.Cell>
                  <Table.Cell>
                    <MD>June 4, 2026 at 9:42 AM</MD>
                  </Table.Cell>
                  <Table.Cell>
                    <Tag size="medium">
                      <span>Inactive</span>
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
                      <Item value="activate" onClick={() => handleActivateClick(version)}>
                        Activate
                      </Item>
                      <Item value="clone">Clone</Item>
                    </Menu>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </PageContentSection>

      {isUploadModalOpen && (
        <Modal onClose={handleCloseUploadModal}>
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
            <Button isBasic onClick={handleCloseUploadModal}>
              Cancel
            </Button>
            <Button isPrimary onClick={() => {
              console.log('Save button clicked in active state modal');
              handleSaveFile();
            }}>
              Save
            </Button>
          </Footer>
        </Modal>
      )}

      {showDeactivateModal && (
        <Modal onClose={() => setShowDeactivateModal(false)}>
          <Header isDanger>
            Deactivate change process
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD>
              This will deactivate version {activeVersion} and move it to previous versions. You won't have an active change process until you activate another version.
            </MD>
          </Body>
          <Footer style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button isBasic onClick={() => setShowDeactivateModal(false)}>
              Cancel
            </Button>
            <Button isPrimary isDanger onClick={handleDeactivate}>
              Deactivate
            </Button>
          </Footer>
        </Modal>
      )}

      {showActivateModal && (
        <Modal onClose={() => setShowActivateModal(false)}>
          <Header>
            Activate version
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD>
              {activeVersion
                ? `Activating version ${versionToActivate} will deactivate the current version (${activeVersion}) and move it to previous versions.`
                : `Version ${versionToActivate} will be activated as your change process.`
              }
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
