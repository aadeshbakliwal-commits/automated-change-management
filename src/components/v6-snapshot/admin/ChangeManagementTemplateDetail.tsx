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
  Button,
  Anchor,
  Breadcrumb,
  Tag,
  Table,
} from '@zendesk-ui/react-components';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react';
// No Flora equivalent yet — Garden fallbacks (per flora-check).
import UserGroupIcon from '@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react';
import LightningBoltIcon from '@zendeskgarden/svg-icons/src/16/lightning-bolt-stroke.svg?react';
import ArrowReverseIcon from '@zendeskgarden/svg-icons/src/16/arrow-reverse-stroke.svg?react';
import ClipboardCheckIcon from '@zendeskgarden/svg-icons/src/16/clipboard-check-stroke.svg?react';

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

const ScrollArea = styled.div`
  flex: 1;
  min-width: 0;
  max-width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  height: 100%;
  padding-bottom: 88px;
  box-sizing: border-box;
`;

const PageWrapper = styled.div`
  padding: 32px 40px;
  width: 100%;
  background: ${PALETTE.grey[100]};
  box-sizing: border-box;
`;

const ActionFooter = styled.div`
  padding: 20px 40px;
  background-color: ${PALETTE.white};
  border-top: 1px solid ${PALETTE.grey[300]};
  position: absolute;
  bottom: 48px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  z-index: 10;
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PageTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 700;
`;

const VersionText = styled(SM)`
  color: ${PALETTE.grey[600]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 8px 0;
  line-height: 20px;
  max-width: 720px;
`;

const MetaText = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 40px 0;
`;

/* ── Refine with admin copilot ─────────────────────────────── */

const PurpleSparkleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.1315 0.593875C9.02575 0.241392 8.70133 0 8.33333 0C7.96533 0 7.64092 0.241392 7.53517 0.593875C6.93567 2.59205 6.15863 4.01702 5.08782 5.08782C4.01702 6.15863 2.59205 6.93567 0.593875 7.53517C0.241392 7.64092 0 7.96533 0 8.33333C0 8.70133 0.241392 9.02575 0.593875 9.1315C2.59205 9.731 4.01702 10.508 5.08782 11.5788C6.15863 12.6497 6.93567 14.0746 7.53517 16.0728C7.64092 16.4253 7.96533 16.6667 8.33333 16.6667C8.70133 16.6667 9.02575 16.4253 9.1315 16.0728C9.731 14.0746 10.508 12.6497 11.5788 11.5788C12.6497 10.508 14.0746 9.731 16.0728 9.1315C16.4253 9.02575 16.6667 8.70133 16.6667 8.33333C16.6667 7.96533 16.4253 7.64092 16.0728 7.53517C14.0746 6.93567 12.6497 6.15863 11.5788 5.08782C10.508 4.01702 9.731 2.59205 9.1315 0.593875Z" fill={PALETTE.purple[700]}/>
  </svg>
);

// Flora palette colors are hex — this derives the rgba() needed for the glow
// effect below from PALETTE + theme.opacity, instead of hardcoding rgba().
const hexToRgba = (hex: string, alpha: number) => {
  const value = hex.replace('#', '');
  const r = parseInt(value.substring(0, 2), 16);
  const g = parseInt(value.substring(2, 4), 16);
  const b = parseInt(value.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const AISuggestionsSection = styled.div`
  margin-bottom: 32px;
`;

const AISuggestionsTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px 0;
  font-weight: 600;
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

const AISuggestionPill = styled(Button)`
  height: 40px;
  background: ${hexToRgba(PALETTE.grey[700], 0.08)};
  border: none;
  color: ${PALETTE.grey[900]};
  font-weight: 400;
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
      ${hexToRgba(PALETTE.purple[700], 0.4)} 0%,
      ${hexToRgba(PALETTE.purple[700], 0.16)} 100%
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

  &:hover {
    background: ${hexToRgba(PALETTE.grey[700], 0.08)};
  }

  &:hover::before {
    opacity: 0.5;
    transition: opacity 300ms ease-in;
  }

  &:active {
    background: ${hexToRgba(PALETTE.purple[700], 0.24)};
  }

  &:active::before {
    opacity: 1;
    transform: translate(-50%, -50%) scale(4);
    transition: transform 600ms ease-out, opacity 600ms ease-out;
  }

  span {
    position: relative;
    z-index: 1;
  }
`;

const ShowMoreButton = styled(Anchor)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  padding: 10px 8px;
  white-space: nowrap;

  &:hover {
    color: ${PALETTE.grey[700]};
  }
`;

/* ── Cards ─────────────────────────────────────────────────── */

const Card = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;

const HUE_TINTS: Record<string, { bg: string; fg: string }> = {
  blue: { bg: PALETTE.blue[100], fg: PALETTE.blue[600] },
  green: { bg: PALETTE.green[100], fg: PALETTE.green[700] },
  red: { bg: PALETTE.red[100], fg: PALETTE.red[600] },
  yellow: { bg: PALETTE.yellow[100], fg: PALETTE.yellow[700] },
  purple: { bg: PALETTE.purple[100], fg: PALETTE.purple[600] },
};

const IconChip = styled.div<{ $hue?: keyof typeof HUE_TINTS }>`
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => HUE_TINTS[props.$hue || 'blue'].bg};

  svg {
    width: 20px;
    height: 20px;
    color: ${props => HUE_TINTS[props.$hue || 'blue'].fg};
  }
`;

const CardTitle = styled(MD)`
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin: 0;
  font-size: 16px;
`;

const CardDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

/* ── Info strip ────────────────────────────────────────────── */

const InfoStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  align-items: start;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
`;

const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

const InfoLabel = styled(SM)`
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  font-size: 11px;
  margin: 0;
`;

const InfoValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const PolicyLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
`;

/* ── Two-column: Request form + Approvals ──────────────────── */

const TwoCol = styled.div<{ $stacked?: boolean }>`
  display: grid;
  grid-template-columns: ${props => (props.$stacked ? '1fr' : '1fr 420px')};
  gap: 24px;
  align-items: ${props => (props.$stacked ? 'start' : 'stretch')};
`;

/* Side-by-side: cards share height & scroll internally.
   Stacked (Option B): cards grow naturally, no height cap. */
const EqualHeightCard = styled(Card)<{ $stacked?: boolean }>`
  margin-bottom: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-height: ${props => (props.$stacked ? 'none' : '640px')};
`;


const ScrollBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;

  /* room so the scrollbar doesn't overlap content */
  padding-right: 4px;
  margin-right: -4px;
`;

const FormFieldName = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 500;
  margin: 0;
`;

const FormFieldValue = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  line-height: 20px;
`;

const FormFieldType = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
  white-space: nowrap;
`;

const ApprovalMessageBox = styled.div`
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 16px;
`;

const ApprovalSubject = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 8px 0;
`;

const ApprovalDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  line-height: 18px;
  white-space: pre-line;
`;

const ApprovalStep = styled.div`
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 10px;
  padding: 16px;
`;

const StepHeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
`;

const StepBadge = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: ${PALETTE.grey[900]};
  color: ${PALETTE.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
`;

const StepTitleText = styled(SM)`
  color: ${PALETTE.grey[700]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  font-size: 11px;
  margin: 0;
`;

const ApproverBox = styled.div`
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
  background: ${PALETTE.white};
  padding: 10px 12px;
  margin-bottom: 8px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const ApproverName = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0;
  font-weight: 500;
`;

/* ── Post-approval actions ─────────────────────────────────── */

/* Spacing uses Garden space tokens: xs=8, sm=12, md=20, lg=32, xl=40 */
const PostActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px; /* space.xl */
`;

const PostCol = styled.div`
  min-width: 0;
`;

const PostColHeader = styled(SM)`
  color: ${PALETTE.grey[700]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  font-size: 11px;
  margin: 0 0 20px 0; /* space.md */
  display: flex;
  align-items: center;
  gap: 8px; /* space.xs */

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.grey[600]};
    flex-shrink: 0;
  }
`;

const NumberedItem = styled.div`
  display: flex;
  align-items: baseline;
  gap: 12px; /* space.sm */
  margin-bottom: 12px; /* space.sm */

  &:last-child {
    margin-bottom: 0;
  }
`;

const NumLabel = styled(SM)`
  color: ${PALETTE.grey[600]};
  font-weight: 600;
  flex-shrink: 0;
`;

const ItemText = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0;
  line-height: 20px;
`;


const templateData = {
  id: "PB-001",
  name: "User Access Provisioning",
  changeType: "Standard",
  status: "Active",
  version: "v1.0",
  category: "Access management",
  riskLevel: "Low",
  policyReference: "Change Management Policy v3.2",
  policyUrl: "#",
  // What the requester sees after picking this template.
  requestForm: [
    { name: "Title", value: "", type: "Textbox" },
    { name: "Description", value: "", type: "Text area" },
    { name: "Requester", value: "Auto from logged-in user", type: "Textbox" },
    { name: "Request date", value: "Auto (submission timestamp)", type: "Date picker" },
    { name: "Change ID", value: "Auto-generated (CHG-XXXXXX)", type: "Textbox" },
    { name: "Affected systems", value: "Production service(s), PagerDuty, Status page, Argo CD / deploy pipeline", type: "Multi-select" },
    { name: "Severity", value: "High", type: "Dropdown" },
    { name: "Hotfix artifact", value: "", type: "URL" },
    { name: "Blast radius", value: "Affects ~3% of active tenants on the EU-west cluster using the v2 mailer pipeline. Read paths and dashboards remain unaffected. No data loss expected; queued messages will retry automatically. Internal tools (admin console, billing) are not impacted.", type: "Text area" },
    { name: "Rollback plan", value: "", type: "Text area" },
    { name: "Customer comms draft", value: "We're investigating an issue impacting outbound email delivery for a subset of Gmail and Outlook recipients. A fix is being rolled out and we expect full recovery within the next 15 minutes. No customer action is required. We'll post the next update on status.acme.com within 10 minutes.", type: "Text area" },
    { name: "Test Plan", value: "", type: "Text area" },
    { name: "Planned start date", value: "", type: "Date picker" },
    { name: "Planned end date", value: "", type: "Date picker" },
  ],
  approvals: {
    subject: "Approval requested: User Access Provisioning",
    description:
      "Description:\nPlease review and approve this access request. Your sign-off is required before provisioning can proceed.",
    steps: [
      {
        title: "Step 1",
        approvers: [
          { role: "Line manager 1", hint: "Always required" },
        ],
      },
      {
        title: "Step 2",
        approvers: [
          { role: "System owner 1", hint: "Required for privileged roles" },
          { role: "Line manager 2", hint: "Required for cross-team access" },
          { role: "System owner 2", hint: "Required for production systems" },
          { role: "Security reviewer", hint: "Required for elevated permissions" },
          { role: "IT operations", hint: "Required for infrastructure changes" },
        ],
      },
    ],
    cabRequirement: "Not required – pre-approved standard change",
  },
  postActions: {
    implementation: [
      "Create identity record in Okta",
      "Assign requested AD/Okta group membership",
      "Trigger downstream sync to Google Workspace and SaaS apps",
      "Notify requester with access summary",
    ],
    ifFails: [
      "Remove user from assigned groups",
      "Revoke SaaS entitlements via SCIM",
      "Log rollback reason in change record",
    ],
    postImplementation: [
      "Mark change as Implemented in ITSM",
      "Send closure notification to requester and manager",
      "Attach approval evidence and validation screenshots",
    ],
  },
  updatedDate: "Jun 10, 2026",
  owner: "Vyankatesh P",
};

interface ChangeManagementTemplateDetailProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementTemplateDetail(props: ChangeManagementTemplateDetailProps = {}) {
  return (
    <ThemeProvider>
      <ChangeManagementTemplateDetailContent {...props} />
    </ThemeProvider>
  );
}

function ChangeManagementTemplateDetailContent({ copilotMessageHandler }: ChangeManagementTemplateDetailProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Detect which playbook was opened from the URL.
  const isDraftPlaybook = location.pathname.includes('CHG-HOTFIX-001');
  const displayName = isDraftPlaybook ? 'Production Hotfix' : templateData.name;
  const displayStatus = isDraftPlaybook ? 'Draft' : templateData.status;
  const statusHue = isDraftPlaybook ? 'yellow' : 'green';

  const handleBack = () => {
    // Stay on the version being viewed rather than falling through to the latest release.
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    navigate(
      versionMatch
        ? `/${versionMatch[1]}/admin/change-process/templates`
        : '/admin/change-process/templates',
    );
  };

  const handleEdit = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(`Edit the "${displayName}" playbook`);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsSaved(false);
  };

  const handleSaveChanges = () => {
    setIsSaved(true);
  };

  const handlePublishChanges = () => {
    setIsEditing(false);
    setIsSaved(false);
  };

  const handleClone = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(`Clone the "${templateData.name}" playbook`);
    }
  };

  const handleEditWithCopilot = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
    }
  };

  const handlePillMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--glow-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--glow-y', `${e.clientY - rect.top}px`);
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low':
        return 'green';
      case 'medium':
        return 'yellow';
      case 'high':
        return 'red';
      default:
        return 'grey';
    }
  };

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case 'Standard':
        return 'green';
      case 'Normal':
        return 'blue';
      case 'Emergency':
        return 'red';
      default:
        return 'grey';
    }
  };

  return (
    <ContentWrapper>
    <ScrollArea>
    <PageWrapper>
      {/* Breadcrumbs */}
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <Anchor onClick={handleBack}>Change Playbooks</Anchor>
          <span>{displayName}</span>
        </Breadcrumb>
      </BreadcrumbSection>

      {/* Title + status */}
      <PageTitleRow>
        <PageTitle>{displayName}</PageTitle>
        <Tag hue={statusHue} size="medium">
          <span>{displayStatus}</span>
        </Tag>
        <VersionText>{templateData.version}</VersionText>
        {isDraftPlaybook ? (
          <Button onClick={handleEdit} style={{ marginLeft: 'auto' }}>
            Edit
          </Button>
        ) : (
          <Button onClick={handleClone} style={{ marginLeft: 'auto' }}>
            Clone
          </Button>
        )}
      </PageTitleRow>
      <PageDescription>
        Playbook used when raising a change request. Pre-fills the form, attaches approvers, and triggers tasks when required.
      </PageDescription>
      <MetaText>
        Last updated at {templateData.updatedDate} · Modified by {templateData.owner}
      </MetaText>

      {/* Refine with admin copilot */}
      <AISuggestionsSection>
        <AISuggestionsTitle>
          Refine with admin copilot
          <PurpleSparkleIcon />
        </AISuggestionsTitle>
        <AISummaryText>
          Your change process is well-structured. Consider refining approval requirements and rollback procedures.
        </AISummaryText>
        <AISuggestionPills>
          <AISuggestionPill isBasic onMouseMove={handlePillMouseMove} onClick={handleClone}>
            <span>Clone</span>
          </AISuggestionPill>
          <AISuggestionPill isBasic onMouseMove={handlePillMouseMove} onClick={handleEditWithCopilot}>
            <span>Edit with admin copilot</span>
          </AISuggestionPill>
          <ShowMoreButton
            href="#"
            onClick={(e) => {
              e.preventDefault();
              copilotMessageHandler?.openCopilot();
            }}
          >
            Show more
          </ShowMoreButton>
        </AISuggestionPills>
      </AISuggestionsSection>

      {/* Info strip */}
      <InfoStrip>
        <InfoItem>
          <InfoLabel>ID</InfoLabel>
          <InfoValue>{templateData.id}</InfoValue>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Category</InfoLabel>
          <InfoValue>{templateData.category}</InfoValue>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Change type</InfoLabel>
          <div>
            <Tag hue={getChangeTypeColor(templateData.changeType)} size="medium">
              <span>{templateData.changeType}</span>
            </Tag>
          </div>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Risk</InfoLabel>
          <div>
            <Tag hue={getRiskColor(templateData.riskLevel)} size="medium">
              <span>{templateData.riskLevel}</span>
            </Tag>
          </div>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Linked policy</InfoLabel>
          <PolicyLink href={templateData.policyUrl} isExternal>
            {templateData.policyReference}
          </PolicyLink>
        </InfoItem>
      </InfoStrip>

      {/* Request form + Approvals (side by side) */}
      <TwoCol>
        {/* Request form */}
        <EqualHeightCard>
          <CardHeader>
            <IconChip $hue="blue"><FileDocumentIcon /></IconChip>
            <div>
              <CardTitle>Request form</CardTitle>
              <CardDescription>What the requester sees after picking this template.</CardDescription>
            </div>
          </CardHeader>
          <ScrollBody>
            <Table>
              <Table.Head>
                <Table.HeaderRow>
                  <Table.HeaderCell width="28%">Field</Table.HeaderCell>
                  <Table.HeaderCell>Example value</Table.HeaderCell>
                  <Table.HeaderCell width="15%">Type</Table.HeaderCell>
                </Table.HeaderRow>
              </Table.Head>
              <Table.Body>
                {templateData.requestForm.map((field, index) => (
                  <Table.Row key={index}>
                    <Table.Cell isTruncated={false}>
                      <FormFieldName>{field.name}</FormFieldName>
                    </Table.Cell>
                    <Table.Cell isTruncated={false}>
                      <FormFieldValue>{field.value}</FormFieldValue>
                    </Table.Cell>
                    <Table.Cell isTruncated={false}>
                      <FormFieldType>{field.type}</FormFieldType>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </ScrollBody>
        </EqualHeightCard>

        {/* Approvals */}
        <EqualHeightCard>
          <CardHeader>
            <IconChip $hue="green"><UserGroupIcon /></IconChip>
            <div>
              <CardTitle>Approvals</CardTitle>
              <CardDescription>Who must approve before implementation.</CardDescription>
            </div>
          </CardHeader>

          <ScrollBody>
            <ApprovalMessageBox>
              <ApprovalSubject>Subject: {templateData.approvals.subject}</ApprovalSubject>
              <ApprovalDescription>{templateData.approvals.description}</ApprovalDescription>
            </ApprovalMessageBox>

            {templateData.approvals.steps.map((step, index) => (
              <div key={index} style={{ marginTop: index === 0 ? 0 : 16 }}>
                <ApprovalStep>
                  <StepHeaderRow>
                    <StepBadge>{index + 1}</StepBadge>
                    <StepTitleText>{step.title}</StepTitleText>
                  </StepHeaderRow>
                  {step.approvers.map((approver, aIndex) => (
                    <ApproverBox key={aIndex}>
                      <ApproverName>{approver.role}</ApproverName>
                    </ApproverBox>
                  ))}
                </ApprovalStep>
              </div>
            ))}
          </ScrollBody>
        </EqualHeightCard>
      </TwoCol>

      {/* Post-approval actions */}
      <Card style={{ marginTop: 24 }}>
        <CardHeader style={{ marginBottom: 40 }}>
          <IconChip $hue="purple"><LightningBoltIcon /></IconChip>
          <div>
            <CardTitle>Post-approval actions</CardTitle>
            <CardDescription>Manual tasks that trigger after approval — happy path, rollback, and wrap-up.</CardDescription>
          </div>
        </CardHeader>

        <PostActionsGrid>
          <PostCol>
            <PostColHeader><LightningBoltIcon /> Implementation steps</PostColHeader>
            {templateData.postActions.implementation.map((item, index) => (
              <NumberedItem key={index}>
                <NumLabel>{index + 1}.</NumLabel>
                <ItemText>{item}</ItemText>
              </NumberedItem>
            ))}
          </PostCol>

          <PostCol>
            <PostColHeader><ArrowReverseIcon /> If implementation fails</PostColHeader>
            {templateData.postActions.ifFails.map((item, index) => (
              <NumberedItem key={index}>
                <NumLabel>{index + 1}.</NumLabel>
                <ItemText>{item}</ItemText>
              </NumberedItem>
            ))}
          </PostCol>

          <PostCol>
            <PostColHeader><ClipboardCheckIcon /> If implementation is successful</PostColHeader>
            {templateData.postActions.postImplementation.map((item, index) => (
              <NumberedItem key={index}>
                <NumLabel>{index + 1}.</NumLabel>
                <ItemText>{item}</ItemText>
              </NumberedItem>
            ))}
          </PostCol>
        </PostActionsGrid>
      </Card>

    </PageWrapper>
    </ScrollArea>

      {isEditing && (
        <ActionFooter>
          <Button isBasic onClick={handleCancel}>
            Cancel
          </Button>
          {isSaved ? (
            <Button isPrimary onClick={handlePublishChanges}>
              Publish changes
            </Button>
          ) : (
            <Button isPrimary onClick={handleSaveChanges}>
              Save changes
            </Button>
          )}
        </ActionFooter>
      )}
    </ContentWrapper>
  );
}
