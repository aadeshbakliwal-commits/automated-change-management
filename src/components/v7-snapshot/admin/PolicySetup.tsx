import { useState } from 'react';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button } from '@zendeskgarden/react-buttons';
import { Field, Input, Label, Hint } from '@zendeskgarden/react-forms';
import { Well } from '@zendeskgarden/react-notifications';
import { Alert, Title as AlertTitle } from '@zendeskgarden/react-notifications';
import { Dots } from '@zendeskgarden/react-loaders';
import { Tag } from '@zendeskgarden/react-tags';
import UploadIcon from '@zendeskgarden/svg-icons/src/16/upload-stroke.svg?react';
import DownloadIcon from '@zendeskgarden/svg-icons/src/16/download-stroke.svg?react';
import CheckCircleIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';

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

// State A: Empty State
const EmptyStateContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 500px;
  max-width: 800px;
  margin: 0 auto;
`;

const UploadZone = styled.div`
  width: 100%;
  border: 2px dashed ${PALETTE.grey[400]};
  border-radius: 8px;
  padding: 64px 48px;
  text-align: center;
  background: ${PALETTE.grey[100]};
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 32px;

  &:hover {
    border-color: ${PALETTE.blue[600]};
    background: ${PALETTE.blue[100]};
  }

  svg {
    width: 48px;
    height: 48px;
    color: ${PALETTE.grey[600]};
    margin-bottom: 16px;
  }
`;

const UploadTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 8px 0;
`;

const UploadDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

const HelperText = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 24px 0;
  text-align: center;
  line-height: 1.5;
`;

const OrDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  margin: 24px 0;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${PALETTE.grey[300]};
  }
`;

const OrText = styled(SM)`
  color: ${PALETTE.grey[600]};
  font-weight: 600;
`;

// State B: Processing State
const ProcessingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 500px;
`;

const StatusText = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin-top: 24px;
  font-weight: 500;
`;

// State C: Needs Clarification
const SplitLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 450px;
  gap: 24px;
  min-height: 600px;
`;

const MainPanel = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 32px;
`;

const ChatbotPlaceholder = styled(Well)`
  background: ${PALETTE.yellow[100]};
  border: 2px solid ${PALETTE.yellow[400]};
  border-radius: 8px;
  padding: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 600px;
`;

const PlaceholderText = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  text-align: center;
  line-height: 1.6;
`;

// State D: Review & Activation
const ReviewContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const MetadataCard = styled(Well)`
  padding: 16px 24px;
  background: ${PALETTE.blue[100]};
  border: 1px solid ${PALETTE.blue[300]};
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const MetadataText = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const PreviewPane = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 32px;
  max-height: 500px;
  overflow-y: auto;
`;

const PreviewTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 16px 0;
`;

const PreviewContent = styled.div`
  color: ${PALETTE.grey[700]};
  line-height: 1.6;

  h3 {
    color: ${PALETTE.grey[900]};
    font-weight: 600;
    margin: 24px 0 12px 0;
  }

  ul {
    margin: 12px 0;
    padding-left: 24px;
  }

  li {
    margin: 8px 0;
  }
`;

const FixedCTAContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 16px;
  padding: 24px 0;
  border-top: 1px solid ${PALETTE.grey[300]};
  margin-top: 24px;
`;

// State E: Active Dashboard
const ActiveDashboard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const StatusCard = styled(Well)`
  background: ${PALETTE.green[100]};
  border: 1px solid ${PALETTE.green[400]};
  border-radius: 8px;
  padding: 24px;
`;

const StatusHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const ActiveBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: ${PALETTE.green[600]};
  color: ${PALETTE.white};
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${PALETTE.white};
  }
`;

const VersionInfo = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-top: 16px;
`;

const InfoItem = styled.div``;

const InfoLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin: 0 0 4px 0;
  font-size: 11px;
`;

const InfoValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const ActionCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 24px;
`;

type PolicyState = 'empty' | 'processing' | 'clarification' | 'review' | 'active';

export default function PolicySetup() {
  const [state, setState] = useState<PolicyState>('empty');
  const [processingMessage, setProcessingMessage] = useState('Reading policy document...');

  const handleFileUpload = () => {
    setState('processing');

    const messages = [
      'Reading policy document...',
      'Extracting change templates...',
      'Mapping risk thresholds...'
    ];

    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setProcessingMessage(messages[index]);
    }, 2000);

    // Simulate processing -> review
    setTimeout(() => {
      clearInterval(interval);
      setState('review');
    }, 6000);
  };

  const handleActivate = () => {
    setState('active');
  };

  return (
    <PageWrapper>
      <PageHeader>
        <PageTitle>Policy Setup</PageTitle>
        <PageDescription>
          Upload your change management policy to automatically provision platform rules
        </PageDescription>
      </PageHeader>

      {/* State A: Empty State */}
      {state === 'empty' && (
        <EmptyStateContainer>
          <UploadZone onClick={handleFileUpload}>
            <UploadIcon />
            <UploadTitle>Drop your policy document here</UploadTitle>
            <UploadDescription>
              Supports PDF, DOC, DOCX (up to 10MB)
            </UploadDescription>
            <Button isPrimary size="large">
              Browse files
            </Button>
          </UploadZone>

          <HelperText>
            Upload or link your existing change management policy to automatically provision your platform rules.
            Our task agent will extract your workflows, risk matrices, and gates in under a minute.
          </HelperText>

          <OrDivider>
            <OrText>OR</OrText>
          </OrDivider>

          <Field>
            <Label>Link to your policy document</Label>
            <Hint>Google Doc, Confluence, or any accessible URL</Hint>
            <Input placeholder="https://docs.google.com/..." />
          </Field>

          <Button isPrimary size="large" style={{ marginTop: 16 }}>
            Import from link
          </Button>
        </EmptyStateContainer>
      )}

      {/* State B: Processing State */}
      {state === 'processing' && (
        <ProcessingContainer>
          <Dots size={64} color={PALETTE.blue[600]} />
          <StatusText>{processingMessage}</StatusText>
        </ProcessingContainer>
      )}

      {/* State C: Needs Clarification */}
      {state === 'clarification' && (
        <SplitLayout>
          <MainPanel>
            <LG isBold style={{ marginBottom: 16 }}>Extracted Policy Data</LG>
            <MD style={{ color: PALETTE.grey[700] }}>
              We've extracted the core elements from your policy. Please review and clarify any ambiguous items.
            </MD>
          </MainPanel>

          <ChatbotPlaceholder>
            <PlaceholderText>
              [PLACEHOLDER: CONVERSATIONAL CHATBOT WORKSPACE FOR ADMIN CLARIFICATIONS - CUSTOM DESIGNS TO BE APPLIED]
            </PlaceholderText>
          </ChatbotPlaceholder>
        </SplitLayout>
      )}

      {/* State D: Review & Activation */}
      {state === 'review' && (
        <ReviewContainer>
          <MetadataCard>
            <CheckCircleIcon style={{ color: PALETTE.green[600], width: 20, height: 20 }} />
            <MetadataText>Extracted from Change_Management_Policy_v2.pdf • Just Now</MetadataText>
          </MetadataCard>

          <Alert type="info">
            <AlertTitle>Read-only configuration</AlertTitle>
            Manual editing is out of scope for this MVP. To make changes, upload a revised policy document.
          </Alert>

          <PreviewPane>
            <PreviewTitle>Change Management Policy Artifact</PreviewTitle>
            <PreviewContent>
              <h3>Change Templates</h3>
              <ul>
                <li><strong>Standard Changes:</strong> Routine patching, password resets, software installations</li>
                <li><strong>Normal Changes:</strong> Infrastructure upgrades, application deployments, network configuration</li>
                <li><strong>Emergency Changes:</strong> Production hotfixes, critical incident response</li>
              </ul>

              <h3>Risk Assessment Matrix</h3>
              <ul>
                <li>Standard changes: Low to Medium risk based on priority</li>
                <li>Normal changes: Low to High risk based on priority and scope</li>
                <li>Emergency changes: Medium to High risk with expedited approval</li>
              </ul>

              <h3>Approval Workflows</h3>
              <ul>
                <li>Standard: Auto-approved for authorized requesters</li>
                <li>Normal: Requires Change Advisory Board (CAB) approval</li>
                <li>Emergency: Expedited Emergency CAB (ECAB) with post-implementation review</li>
              </ul>

              <h3>Workflow Gates</h3>
              <ul>
                <li>Draft → Pending Approval: All required fields complete</li>
                <li>Pending Approval → Scheduled: CAB approval obtained</li>
                <li>Scheduled → In Progress: Implementation window reached</li>
                <li>In Progress → Completed: All tasks checked off + completion notes</li>
              </ul>

              <h3>Role Permissions</h3>
              <ul>
                <li>Change Requester: Create and submit change requests</li>
                <li>Change Approver: Review and approve normal changes</li>
                <li>CAB Member: Participate in change advisory board reviews</li>
                <li>Change Manager: Oversee all change processes</li>
                <li>Implementer: Execute approved changes</li>
              </ul>

              <h3>Blackout Windows</h3>
              <ul>
                <li>Year-end freeze: December 15 - January 5</li>
                <li>Quarter-end freeze: Last 3 days of each quarter</li>
                <li>Peak business hours: Monday-Friday 9am-5pm (normal changes only)</li>
              </ul>
            </PreviewContent>
          </PreviewPane>

          <FixedCTAContainer>
            <Button size="large">Cancel</Button>
            <Button isPrimary size="large" onClick={handleActivate}>
              Activate Policy Version
            </Button>
          </FixedCTAContainer>
        </ReviewContainer>
      )}

      {/* State E: Active Dashboard */}
      {state === 'active' && (
        <ActiveDashboard>
          <StatusCard>
            <StatusHeader>
              <ActiveBadge>Active</ActiveBadge>
            </StatusHeader>

            <VersionInfo>
              <InfoItem>
                <InfoLabel>Version</InfoLabel>
                <InfoValue>2.0</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Activated by</InfoLabel>
                <InfoValue>Sarah Chen</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Activated on</InfoLabel>
                <InfoValue>June 4, 2026 at 9:42 AM</InfoValue>
              </InfoItem>
            </VersionInfo>
          </StatusCard>

          <ActionCard>
            <LG isBold style={{ marginBottom: 16 }}>Policy Artifact</LG>
            <MD style={{ color: PALETTE.grey[700], marginBottom: 24 }}>
              Download the complete policy artifact document with all extracted configurations.
            </MD>
            <Button size="large">
              <DownloadIcon />
              Download Policy Artifact (PDF)
            </Button>
          </ActionCard>

          <Alert type="info">
            <AlertTitle>Want to make changes?</AlertTitle>
            Upload a revised policy document to create a new version. The system will re-extract configurations and prompt you to activate the updated version.
          </Alert>
        </ActiveDashboard>
      )}
    </PageWrapper>
  );
}
