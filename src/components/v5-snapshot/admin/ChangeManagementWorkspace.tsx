import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button, Anchor } from '@zendeskgarden/react-buttons';
import { Well } from '@zendeskgarden/react-notifications';
import { FileUpload, Field, Label, Message, File as FileComponent } from '@zendeskgarden/react-forms';
import { Modal, Header, Body, Footer, Close as ModalClose } from '@zendeskgarden/react-modals';
import { Alert } from '@zendeskgarden/react-notifications';
import { Skeleton } from '@zendeskgarden/react-loaders';
import { Tag } from '@zendeskgarden/react-tags';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Table } from '@zendeskgarden/react-tables';
import UploadIcon from '@zendeskgarden/svg-icons/src/16/upload-stroke.svg?react';
import InfoIcon from '@zendeskgarden/svg-icons/src/16/info-stroke.svg?react';
import FileDocumentIcon from '@zendeskgarden/svg-icons/src/16/file-document-stroke.svg?react';
import SparkleStrokeIcon from '@zendeskgarden/svg-icons/src/16/sparkle-stroke.svg?react';

// Policy state is stored per release so publishing in this version cannot
// change what the other versions of the prototype show.
const STORAGE_PREFIX = 'v5:';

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

// === Empty State (full-page upload form) ===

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

const UploadFormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
`;

// === Content Card ===

const ContentCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 64px;`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
`;

// === Active Version Card ===

const VersionCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const VersionCardTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const VersionCardActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const MetaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
`;

const MetaItemBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const MetaLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  margin: 0;
`;

const MetaValue = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const CardDivider = styled.div`
  border-top: 1px solid ${PALETTE.grey[300]};
  margin: 24px 0;
`;

const SectionLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  margin: 0 0 12px 0;
  display: block;
`;

const SummaryRow = styled.div`
  display: flex;
  gap: 24px;
  margin-bottom: 10px;

  &:last-of-type {
    margin-bottom: 0;
  }
`;

const SummaryRowLabel = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  min-width: 180px;
  flex-shrink: 0;
`;

// === Policy Document Card ===

const PolicyDocumentCard = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  box-sizing: border-box;
  transition: background 0.1s ease, border-color 0.1s ease;

  &:hover {
    background: ${PALETTE.grey[100]};
    border-color: ${PALETTE.grey[400]};
  }
`;

const PolicyDocumentIconWrap = styled.div`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.blue[100]};
  border-radius: 8px;
  flex-shrink: 0;
`;

const PolicyDocumentText = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;


// === AI Summary Callout ===

const SummaryCallout = styled.div`
  background: ${PALETTE.grey[100]};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
  padding: 20px 24px;
  margin-top: 24px;
`;

const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

const SummaryHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const SummaryIconWrap = styled.div`
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.grey[200]};
  border-radius: 50%;
  color: ${PALETTE.grey[700]};
  flex-shrink: 0;
`;

const SummaryParagraph = styled(MD)`
  color: ${PALETTE.grey[800]};
  line-height: 22px;
  margin: 0 0 12px 0;

  &:last-child {
    margin-bottom: 0;
  }
`;

type WorkspacePhase = 'empty' | 'processing' | 'active';

const DEFAULT_POLICY_DOCUMENT = 'change-management-policy-v1.pdf';

export default function ChangeManagementWorkspace() {
  const navigate = useNavigate();
  const location = useLocation();

  // Default to an active published policy (1.0) so a clean load shows the published state
  const [activeVersion, setActiveVersion] = useState(() => {
    return localStorage.getItem(`${STORAGE_PREFIX}changeProcessActiveVersion`) || '1.0';
  });
  const [previousVersions, setPreviousVersions] = useState<string[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`);
    return saved ? JSON.parse(saved) : [];
  });

  const [phase, setPhase] = useState<WorkspacePhase>(() => {
    if (location.state?.activated || location.state?.savedAsDraft) {
      return 'active';
    }
    return activeVersion ? 'active' : 'empty';
  });

  const [policyDocument, setPolicyDocument] = useState(() => {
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
          if (!prev.includes(location.state.previousVersion)) {
            const updated = [location.state.previousVersion, ...prev];
            localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify(updated));
            return updated;
          }
          return prev;
        });
      }
      window.history.replaceState({}, document.title);
    }

    const versionKey = `${STORAGE_PREFIX}changeProcessPolicyDocument_${activeVersion}`;
    const storedPolicy = localStorage.getItem(versionKey);
    if (storedPolicy !== policyDocument) {
      setPolicyDocument(storedPolicy);
    }
  }, [location.state, policyDocument, activeVersion]);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showFileError, setShowFileError] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [versionToActivate, setVersionToActivate] = useState<string>('');

  const documentName = policyDocument || DEFAULT_POLICY_DOCUMENT;

  const handleFileSelect = (files: File[]) => {
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setShowFileError(false);
    }
  };

  const handleFileUploadClick = () => {
    // Mock: create a fake file when clicking the file upload area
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
    if (!selectedFile) {
      setShowFileError(true);
      return;
    }

    const fileName = selectedFile.name;
    const version = activeVersion || '1.0';

    // Close modal and show processing state; draft page persists on publish
    setIsUploadModalOpen(false);
    setShowFileError(false);
    setPhase('processing');

    // Uploading a file is always a NEW policy -> major version bump (e.g. 1.5 -> 2.0).
    // (Edit keeps isActive: true for a minor bump, e.g. 1.0 -> 1.1.)
    setTimeout(() => {
      navigate('./draft', {
        state: {
          isActive: false,
          currentVersion: version,
          policyDocument: fileName
        }
      });
      setSelectedFile(null);
    }, 3000);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setSelectedFile(null);
    setShowFileError(false);
  };

  const handleViewDocument = () => {
    navigate('./document');
  };

  const handleViewPolicy = (version: string = activeVersion) => {
    navigate('./draft', {
      state: {
        isActive: true,
        currentVersion: version,
        policyDocument: documentName,
      },
    });
  };

  // Opening an archived version publishes as a new major version above the active one
  const handleOpenPreviousVersion = (version: string) => {
    navigate('./draft', {
      state: {
        isPrevious: true,
        currentVersion: version,
        policyDocument: documentName,
      },
    });
  };

  const handleDeactivate = () => {
    setPreviousVersions(prev => [activeVersion, ...prev]);
    localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify([activeVersion, ...previousVersions]));

    setActiveVersion('');
    localStorage.removeItem(`${STORAGE_PREFIX}changeProcessActiveVersion`);

    setShowDeactivateModal(false);
    setPhase('empty');
  };

  const handleActivateClick = (version: string) => {
    setVersionToActivate(version);
    setShowActivateModal(true);
  };

  const handleConfirmActivate = () => {
    if (activeVersion) {
      setPreviousVersions(prev => {
        const updated = [activeVersion, ...prev];
        localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify(updated));
        return updated;
      });
    }

    setPreviousVersions(prev => {
      const updated = prev.filter(v => v !== versionToActivate);
      localStorage.setItem(`${STORAGE_PREFIX}changeProcessPreviousVersions`, JSON.stringify(updated));
      return updated;
    });

    setActiveVersion(versionToActivate);
    localStorage.setItem(`${STORAGE_PREFIX}changeProcessActiveVersion`, versionToActivate);

    setShowActivateModal(false);
    setPhase('active');
  };

  // Shared previous-versions table (Version / Modified by / Last modified / Actions)
  const renderPreviousVersionsTable = () => (
    <Table>
      <Table.Head>
        <Table.HeaderRow>
          <Table.HeaderCell width="15%">Version</Table.HeaderCell>
          <Table.HeaderCell width="25%">Modified by</Table.HeaderCell>
          <Table.HeaderCell width="30%">Last modified</Table.HeaderCell>
          <Table.HeaderCell width="30%" style={{ textAlign: 'right' }}>Actions</Table.HeaderCell>
        </Table.HeaderRow>
      </Table.Head>
      <Table.Body>
        {previousVersions.length === 0 ? (
          <Table.Row style={{ borderBottom: 'none' }}>
            <Table.Cell colSpan={4} style={{ padding: 0, border: 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '40px 0', background: PALETTE.white }}>
                <div style={{ width: 32, height: 32, color: PALETTE.grey[600] }}>
                  <InfoIcon style={{ width: 32, height: 32 }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', textAlign: 'center' }}>
                  <LG style={{ color: PALETTE.grey[900], margin: 0 }}>No previous versions</LG>
                  <MD style={{ color: PALETTE.grey[600], margin: 0 }}>
                    All versions will be stored here once you update the policy.
                  </MD>
                </div>
              </div>
            </Table.Cell>
          </Table.Row>
        ) : (
          previousVersions.map((version) => (
            <Table.Row key={version}>
              <Table.Cell>
                <Anchor
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`./document/${version}`);
                  }}
                >
                  {version}
                </Anchor>
              </Table.Cell>
              <Table.Cell>
                <MD>Sarah Chen</MD>
              </Table.Cell>
              <Table.Cell>
                <MD>June 4, 2026 at 9:42 AM</MD>
              </Table.Cell>
              <Table.Cell style={{ textAlign: 'right', verticalAlign: 'middle' }}>
                <Anchor
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenPreviousVersion(version);
                  }}
                >
                  Open
                </Anchor>
              </Table.Cell>
            </Table.Row>
          ))
        )}
      </Table.Body>
    </Table>
  );

  // Shared upload modal
  const renderUploadModal = () => (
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
  );

  // === PHASE 1: Empty State ===
  if (phase === 'empty') {
    return (
      <PageWrapper>
        <BreadcrumbSection>
          <Breadcrumb>
            <span>IT Service Management</span>
            <span>Change management</span>
            <span>Change policy</span>
          </Breadcrumb>
        </BreadcrumbSection>

        <PageHeaderSection>
          <PageTitle>Change policy</PageTitle>
          <PageDescription>
            Upload a new policy document to update your change templates, risk matrices, and workflow configurations.
          </PageDescription>
        </PageHeaderSection>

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

        <UploadFormActions>
          <Button isPrimary onClick={handleSaveFile}>
            Upload policy
          </Button>
        </UploadFormActions>

        {previousVersions.length > 0 && (
          <PageContentSection>
            <SectionTitle style={{ marginBottom: 20, fontWeight: 400 }}>Previous versions</SectionTitle>

            <div style={{ marginBottom: 16 }}>
              <Alert type="info">
                Only one policy can be active at a time. Uploading a new version archives your current policy. The new version applies only to future actions.
              </Alert>
            </div>

            {renderPreviousVersionsTable()}
          </PageContentSection>
        )}

        {isUploadModalOpen && renderUploadModal()}
      </PageWrapper>
    );
  }

  // === PHASE 2: Processing ===
  if (phase === 'processing') {
    return (
      <PageWrapper>
        <BreadcrumbSection>
          <Breadcrumb>
            <span>IT Service Management</span>
            <span>Change management</span>
            <span>Change policy</span>
          </Breadcrumb>
        </BreadcrumbSection>

        <PageHeaderSection>
          <PageTitle>Change policy</PageTitle>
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
              <div><Skeleton height="120px" /></div>
              <div><Skeleton height="120px" /></div>
              <div><Skeleton height="120px" /></div>
            </CardGrid>
          </ContentCard>
        </PageContentSection>
      </PageWrapper>
    );
  }

  // === PHASE 3: Active (Published) ===
  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <span>Change policy</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitle>Change policy</PageTitle>
          <PageDescription>
            Manage your active policy and version history
          </PageDescription>
        </PageTitleSection>
        <Button isPrimary onClick={() => setIsUploadModalOpen(true)}>
          <Button.StartIcon>
            <UploadIcon />
          </Button.StartIcon>
          Upload new policy
        </Button>
      </PageHeaderWithActions>

      <ContentCard>
        <VersionCardHeader>
          <VersionCardTitleRow>
            <SectionTitle style={{ margin: 0 }}>Version {activeVersion}</SectionTitle>
            <Tag hue="green">
              <span>Active</span>
            </Tag>
          </VersionCardTitleRow>
          <VersionCardActions>
            <Anchor
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleViewPolicy();
              }}
            >
              Open
            </Anchor>
          </VersionCardActions>
        </VersionCardHeader>

        <MetaGrid>
          <MetaItemBlock>
            <MetaLabel>Modified by</MetaLabel>
            <MetaValue>Sarah Chen</MetaValue>
          </MetaItemBlock>
          <MetaItemBlock>
            <MetaLabel>Last modified</MetaLabel>
            <MetaValue>Jun 16, 2026</MetaValue>
          </MetaItemBlock>
        </MetaGrid>

        <CardDivider />

        <SectionLabel>Scheduling</SectionLabel>
        <SummaryRow>
          <SummaryRowLabel>Maintenance windows</SummaryRowLabel>
          <MetaValue>Tue–Thu 10 PM–2 AM · Sat–Sun 12–6 AM EST</MetaValue>
        </SummaryRow>
        <SummaryRow>
          <SummaryRowLabel>CAB meetings</SummaryRowLabel>
          <MetaValue>Wednesdays 2:00 PM EST · submit 48h prior</MetaValue>
        </SummaryRow>
        <SummaryRow>
          <SummaryRowLabel>Change freeze periods</SummaryRowLabel>
          <MetaValue>Q4 holidays · end of quarter · major launches</MetaValue>
        </SummaryRow>

        <CardDivider />

        <SectionLabel>Policy document</SectionLabel>
        <PolicyDocumentCard onClick={handleViewDocument}>
          <PolicyDocumentIconWrap>
            <FileDocumentIcon style={{ width: 20, height: 20, color: PALETTE.blue[600] }} />
          </PolicyDocumentIconWrap>
          <PolicyDocumentText>
            <MD style={{ color: PALETTE.grey[900], fontWeight: 600, margin: 0 }}>
              {documentName}
            </MD>
          </PolicyDocumentText>
          <Anchor
            href="#"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleViewDocument();
            }}
          >
            View document
          </Anchor>
        </PolicyDocumentCard>

        <SummaryCallout>
          <SummaryHeader>
            <SummaryHeaderLeft>
              <SummaryIconWrap>
                <SparkleStrokeIcon style={{ width: 14, height: 14 }} />
              </SummaryIconWrap>
              <MD style={{ color: PALETTE.grey[900], fontWeight: 600, margin: 0 }}>
                Policy summary
              </MD>
              <Tag hue={PALETTE.grey[200]}>
                <span style={{ color: PALETTE.grey[700], fontWeight: 600 }}>AI GENERATED</span>
              </Tag>
            </SummaryHeaderLeft>
          </SummaryHeader>

          <SummaryParagraph>
            This policy establishes a risk-based approach with three change types: Standard changes follow pre-approved procedures for routine activities, Normal changes require formal CAB review for production impacts, and Emergency changes use expedited approval for critical incidents.
          </SummaryParagraph>
          <SummaryParagraph>
            All changes must document business impact, technical risk, and rollback procedures. CAB meetings occur weekly on Wednesdays, with submissions due 48 hours prior. Standard maintenance windows are Tuesday–Thursday evenings and weekend nights.
          </SummaryParagraph>
          <SummaryParagraph>
            Change freeze periods include Q4 holidays, end of quarter blackouts, and major product launch windows. Only Emergency changes are permitted during freeze periods.
          </SummaryParagraph>
        </SummaryCallout>
      </ContentCard>

      <PageContentSection>
        <SectionTitle style={{ marginBottom: 20, fontWeight: 400 }}>Previous versions</SectionTitle>

        <div style={{ marginBottom: 16 }}>
          <Alert type="info">
            Only one policy can be active at a time. Uploading a new version archives your current policy. The new version applies only to future actions.
          </Alert>
        </div>

        {renderPreviousVersionsTable()}
      </PageContentSection>

      {isUploadModalOpen && renderUploadModal()}

      {showDeactivateModal && (
        <Modal onClose={() => setShowDeactivateModal(false)}>
          <Header isDanger>
            Deactivate change policy
            <ModalClose aria-label="Close modal" />
          </Header>
          <Body>
            <MD>
              This will deactivate version {activeVersion} and move it to previous versions. You won't have an active change policy until you activate another version.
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
                : `Version ${versionToActivate} will be activated as your change policy.`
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
