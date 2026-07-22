import { useState } from 'react';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { Button, Anchor, IconButton } from '@zendeskgarden/react-buttons';
import { Well } from '@zendeskgarden/react-notifications';
import { Accordion } from '@zendeskgarden/react-accordions';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Tabs, TabList, Tab, TabPanel } from '@zendeskgarden/react-tabs';
import { Tag } from '@zendeskgarden/react-tags';
import UploadIcon from '@zendeskgarden/svg-icons/src/16/upload-stroke.svg?react';
import FileDocumentIcon from '@zendeskgarden/svg-icons/src/16/file-document-stroke.svg?react';
import DownloadIcon from '@zendeskgarden/svg-icons/src/16/download-stroke.svg?react';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import LockIcon from '@zendeskgarden/svg-icons/src/16/lock-locked-stroke.svg?react';

const PageWrapper = styled.div`
  padding: 32px 40px;
  /* Content width 1280px plus the left/right 40px gutters. */
  max-width: 1360px;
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

const PageTitleRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

const PageContentSection = styled.div`
  margin-bottom: 40px;
  max-width: 630px;
`;

// Empty State
const EmptyStateContainer = styled(Well)`
  padding: 64px 40px;
  text-align: center;
  background: ${PALETTE.grey[100]};
  border: 2px dashed ${PALETTE.grey[400]};
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: ${PALETTE.blue[600]};
    background: ${PALETTE.blue[100]};
  }
`;

const UploadIconWrapper = styled.div`
  width: 64px;
  height: 64px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.grey[200]};
  border-radius: 50%;
  color: ${PALETTE.grey[700]};

  svg {
    width: 32px;
    height: 32px;
  }
`;

const EmptyStateTitle = styled(LG)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px 0;
`;

const EmptyStateDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 24px 0;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const EmptyStateHint = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

// Active Policy State
const ActivePolicyCard = styled(Well)`
  padding: 32px;
  border-radius: 8px;
`;

const PolicyHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
`;

const PolicyInfo = styled.div`
  flex: 1;
`;

const PolicyTitle = styled(LG)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PolicyMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const MetaLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
`;

const MetaValue = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const ImpactMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid ${PALETTE.grey[300]};
`;

const Metric = styled.div`
  text-align: center;
`;

const MetricValue = styled.div`
  font-size: 32px;
  font-weight: 600;
  color: ${PALETTE.blue[600]};
  margin-bottom: 4px;
`;

const MetricLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
`;

// Version History
const VersionHistorySection = styled.div`
  margin-top: 40px;
  max-width: 630px;
`;

const VersionCapsule = styled.div`
  display: flex;
  flex-direction: column;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  overflow: hidden;
`;

const VersionHistoryHeader = styled.div`
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
`;

const VersionHistoryTextContent = styled.div`
  flex: 1;
`;

const VersionHistoryTitle = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const VersionHistoryDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const StyledIconButton = styled(IconButton)<{ $isExpanded: boolean }>`
  flex-shrink: 0;
  transform: rotate(${props => props.$isExpanded ? '180deg' : '0deg'});
  transition: transform 0.2s ease;
`;

const VersionHistoryContent = styled.div<{ $isExpanded: boolean }>`
  display: ${props => props.$isExpanded ? 'block' : 'none'};
  padding: 20px;
  border-top: 1px solid ${PALETTE.grey[300]};
`;

const VersionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const VersionItem = styled(Well)`
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
`;

const VersionIcon = styled.div`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.grey[200]};
  border-radius: 4px;
  color: ${PALETTE.grey[600]};
  flex-shrink: 0;
`;

const VersionDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const VersionFileName = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const VersionMeta = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

// Tabs
const StyledTabs = styled(Tabs)`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin-bottom: 40px;
`;

const StyledTabList = styled(TabList)`
  margin-bottom: 32px;
`;

// AI Blueprint Dashboard
const BlueprintWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 48px;
`;

const CategorySection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CategoryBadge = styled.div<{ $color: string }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${props => props.$color};
`;

const CategoryTitle = styled(LG)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const DataCardGrid = styled.div`
  display: grid;
  gap: 16px;
`;

const DataCard = styled(Well)`
  padding: 24px;
  border-radius: 8px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
`;

const DataRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const DataLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-weight: 600;
  min-width: 180px;
  flex-shrink: 0;
`;

const DataValue = styled(SM)`
  color: ${PALETTE.grey[900]};
  flex: 1;
`;

const SystemLockedBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: ${PALETTE.grey[200]};
  border-radius: 4px;
  color: ${PALETTE.grey[700]};
  font-size: 12px;
  font-weight: 600;

  svg {
    width: 12px;
    height: 12px;
  }
`;

const FormList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const FormName = styled(SM)`
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const FieldList = styled.ul`
  margin: 0;
  padding-left: 20px;
  color: ${PALETTE.grey[900]};

  li {
    margin: 4px 0;
  }
`;

interface PolicyVersion {
  id: string;
  fileName: string;
  uploadedBy: string;
  uploadedAt: string;
  isActive?: boolean;
}

const MOCK_ACTIVE_POLICY: PolicyVersion = {
  id: '1',
  fileName: 'IT Infrastructure Change Management Policy v2.pdf',
  uploadedBy: 'Sarah Chen',
  uploadedAt: 'January 15, 2026',
  isActive: true
};

const MOCK_VERSION_HISTORY: PolicyVersion[] = [
  {
    id: '2',
    fileName: 'Change Management Policy 2025.pdf',
    uploadedBy: 'Michael Torres',
    uploadedAt: 'March 8, 2025'
  },
  {
    id: '3',
    fileName: 'IT Change Policy Q4 2024.pdf',
    uploadedBy: 'Sarah Chen',
    uploadedAt: 'October 12, 2024'
  }
];

export default function ChangeManagementLanding() {
  const [hasPolicy, setHasPolicy] = useState(true); // Toggle to false to see empty state
  const [isVersionHistoryExpanded, setIsVersionHistoryExpanded] = useState(false);
  const [selectedTab, setSelectedTab] = useState('control-plane');

  const handleFileUpload = () => {
    // Handle file upload
    console.log('File upload triggered');
  };

  const handleReplacePolicy = () => {
    // Handle policy replacement
    console.log('Replace policy triggered');
  };

  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT service management</span>
          <span>Change management</span>
          <span>Change management</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderSection>
        <PageTitleRow>
          <PageTitle>Change management</PageTitle>
        </PageTitleRow>
        <PageDescription>
          Configure general change management settings and enable the feature.
        </PageDescription>
      </PageHeaderSection>

      <StyledTabs selectedItem={selectedTab} onChange={setSelectedTab}>
        <StyledTabList>
          <Tab item="control-plane">Change management</Tab>
          <Tab item="ai-blueprint">AI blueprint</Tab>
        </StyledTabList>

        <TabPanel item="control-plane">

      <PageContentSection>
        {!hasPolicy ? (
          // State A: Empty/Onboarding State
          <EmptyStateContainer onClick={handleFileUpload}>
            <UploadIconWrapper>
              <UploadIcon />
            </UploadIconWrapper>
            <EmptyStateTitle>Upload your change management policy</EmptyStateTitle>
            <EmptyStateDescription>
              Upload your corporate change management policy document. Our AI will automatically extract change types, risk criteria, approval workflows, and permissions to configure your system.
            </EmptyStateDescription>
            <Button isPrimary>
              <UploadIcon />
              Upload policy document
            </Button>
            <EmptyStateHint>
              Supports PDF, Word documents, and Google Docs
            </EmptyStateHint>
          </EmptyStateContainer>
        ) : (
          // State B: Active Policy State
          <ActivePolicyCard>
            <PolicyHeader>
              <PolicyInfo>
                <PolicyTitle>
                  <FileDocumentIcon />
                  {MOCK_ACTIVE_POLICY.fileName}
                </PolicyTitle>
                <PolicyMeta>
                  <MetaItem>
                    <MetaLabel>Uploaded by</MetaLabel>
                    <MetaValue>{MOCK_ACTIVE_POLICY.uploadedBy}</MetaValue>
                  </MetaItem>
                  <MetaItem>
                    <MetaLabel>on</MetaLabel>
                    <MetaValue>{MOCK_ACTIVE_POLICY.uploadedAt}</MetaValue>
                  </MetaItem>
                </PolicyMeta>
                <Button isBasic size="small">
                  <DownloadIcon />
                  Download policy
                </Button>
              </PolicyInfo>
              <Button onClick={handleReplacePolicy}>
                <UploadIcon />
                Replace policy
              </Button>
            </PolicyHeader>

            <ImpactMetrics>
              <Metric>
                <MetricValue>3</MetricValue>
                <MetricLabel>Change templates created</MetricLabel>
              </Metric>
              <Metric>
                <MetricValue>12</MetricValue>
                <MetricLabel>Rules configured</MetricLabel>
              </Metric>
              <Metric>
                <MetricValue>6</MetricValue>
                <MetricLabel>Roles defined</MetricLabel>
              </Metric>
            </ImpactMetrics>
          </ActivePolicyCard>
        )}
      </PageContentSection>

          {/* Version History - Only show if there's an active policy */}
          {hasPolicy && (
            <VersionHistorySection>
              <VersionCapsule>
                <VersionHistoryHeader>
                  <VersionHistoryTextContent>
                    <VersionHistoryTitle>Policy version history</VersionHistoryTitle>
                    <VersionHistoryDescription>
                      Historical policy documents for compliance audits
                    </VersionHistoryDescription>
                  </VersionHistoryTextContent>
                  <StyledIconButton
                    $isExpanded={isVersionHistoryExpanded}
                    isBasic
                    aria-label={isVersionHistoryExpanded ? "Collapse" : "Expand"}
                    onClick={() => setIsVersionHistoryExpanded(!isVersionHistoryExpanded)}
                  >
                    <ChevronDownIcon />
                  </StyledIconButton>
                </VersionHistoryHeader>

                <VersionHistoryContent $isExpanded={isVersionHistoryExpanded}>
                  <VersionList>
                    {MOCK_VERSION_HISTORY.map((version) => (
                      <VersionItem key={version.id}>
                        <VersionIcon>
                          <FileDocumentIcon />
                        </VersionIcon>
                        <VersionDetails>
                          <VersionFileName>{version.fileName}</VersionFileName>
                          <VersionMeta>
                            Uploaded by {version.uploadedBy} on {version.uploadedAt}
                          </VersionMeta>
                        </VersionDetails>
                        <Button isBasic size="small">
                          <DownloadIcon />
                        </Button>
                      </VersionItem>
                    ))}
                  </VersionList>
                </VersionHistoryContent>
              </VersionCapsule>
            </VersionHistorySection>
          )}
        </TabPanel>

        <TabPanel item="ai-blueprint">
          <BlueprintWrapper>
            {/* Standard Changes */}
            <CategorySection>
              <CategoryHeader>
                <CategoryBadge $color={PALETTE.green[600]} />
                <CategoryTitle>Standard Changes</CategoryTitle>
                <SystemLockedBadge>
                  <LockIcon />
                  System-managed
                </SystemLockedBadge>
              </CategoryHeader>

              <DataCardGrid>
                <DataCard>
                  <DataRow>
                    <DataLabel>Mapped forms:</DataLabel>
                    <DataValue>
                      <FormList>
                        <FormName>• Password Reset Request</FormName>
                        <FormName>• Software Installation Request</FormName>
                        <FormName>• Access Permission Change</FormName>
                      </FormList>
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Approval workflow:</DataLabel>
                    <DataValue>
                      <Tag size="small" hue="grey">
                        <span>Auto-Approve</span>
                      </Tag>
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Authorization:</DataLabel>
                    <DataValue>All Authenticated Agents</DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Exit gates:</DataLabel>
                    <DataValue>None (pre-approved workflow)</DataValue>
                  </DataRow>
                </DataCard>
              </DataCardGrid>
            </CategorySection>

            {/* Normal Changes */}
            <CategorySection>
              <CategoryHeader>
                <CategoryBadge $color={PALETTE.blue[600]} />
                <CategoryTitle>Normal Changes</CategoryTitle>
                <SystemLockedBadge>
                  <LockIcon />
                  System-managed
                </SystemLockedBadge>
              </CategoryHeader>

              <DataCardGrid>
                <DataCard>
                  <DataRow>
                    <DataLabel>Mapped forms:</DataLabel>
                    <DataValue>
                      <FormList>
                        <FormName>• Infrastructure Change Request</FormName>
                        <FormName>• Application Deployment</FormName>
                        <FormName>• Network Configuration Change</FormName>
                        <FormName>• Database Schema Update</FormName>
                      </FormList>
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Required exit gate fields:</DataLabel>
                    <DataValue>
                      <FieldList>
                        <li>Implementation Plan (minimum 100 characters)</li>
                        <li>Test Plan (minimum 50 characters)</li>
                        <li>Backout Plan (minimum 50 characters)</li>
                        <li>Risk Assessment (required selection)</li>
                        <li>Affected Services (minimum 1 item)</li>
                      </FieldList>
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Approval workflow:</DataLabel>
                    <DataValue>
                      <Tag size="small" hue="blue">
                        <span>Required</span>
                      </Tag>
                      {' '}CAB (Change Advisory Board) group approval
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Authorization:</DataLabel>
                    <DataValue>Members of "IT Infrastructure" and "Engineering" groups</DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Scheduling constraints:</DataLabel>
                    <DataValue>Must comply with calendar blackout windows</DataValue>
                  </DataRow>
                </DataCard>
              </DataCardGrid>
            </CategorySection>

            {/* Emergency Changes */}
            <CategorySection>
              <CategoryHeader>
                <CategoryBadge $color={PALETTE.red[600]} />
                <CategoryTitle>Emergency Changes</CategoryTitle>
                <SystemLockedBadge>
                  <LockIcon />
                  System-managed
                </SystemLockedBadge>
              </CategoryHeader>

              <DataCardGrid>
                <DataCard>
                  <DataRow>
                    <DataLabel>Mapped forms:</DataLabel>
                    <DataValue>
                      <FormList>
                        <FormName>• Emergency Change Request</FormName>
                        <FormName>• Critical Incident Response</FormName>
                      </FormList>
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Justification validation:</DataLabel>
                    <DataValue>
                      Business justification text area (minimum 200 characters required)
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Approval workflow:</DataLabel>
                    <DataValue>
                      <Tag size="small" hue="red">
                        <span>Expedited</span>
                      </Tag>
                      {' '}Emergency CAB (ECAB) group approval – post-implementation review required
                    </DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Authorization:</DataLabel>
                    <DataValue>Members of "IT Leadership" and "On-Call Engineers" groups</DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Scheduling logic:</DataLabel>
                    <DataValue>Bypasses calendar blackout windows natively</DataValue>
                  </DataRow>
                  <DataRow>
                    <DataLabel>Audit requirements:</DataLabel>
                    <DataValue>Automatic escalation to compliance team for post-change review</DataValue>
                  </DataRow>
                </DataCard>
              </DataCardGrid>
            </CategorySection>
          </BlueprintWrapper>
        </TabPanel>
      </StyledTabs>
    </PageWrapper>
  );
}
