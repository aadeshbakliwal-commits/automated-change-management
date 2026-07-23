import { useState } from 'react';
import type { ComponentType, SVGProps } from 'react';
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
  Alert,
  Modal,
} from '@zendesk-ui/react-components';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react';
import SparkleIcon from '@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react';
import ChangeTypeLabel from '../ChangeTypeLabel';
import ApproverTag from '../ApproverTag';
import RiskPill from '../RiskPill';
import { defaultPlaybooks } from './ChangeManagementTemplates';
import { getStageTagColors } from '../stageColors';
import { usePlaybookDraft, publishDraft } from './playbookDraftStore';
// No Flora equivalent yet — Garden fallbacks (per flora-check).
import UserGroupIcon from '@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react';
import LightningBoltIcon from '@zendeskgarden/svg-icons/src/16/lightning-bolt-stroke.svg?react';
import ArrowReverseIcon from '@zendeskgarden/svg-icons/src/16/arrow-reverse-stroke.svg?react';
import ClipboardCheckIcon from '@zendeskgarden/svg-icons/src/16/clipboard-check-stroke.svg?react';
// Field-type icons shown in front of each request-form field (Flora / Garden 16px).
import TextTypeIcon from '@zendeskgarden/svg-icons/src/16/text-stroke.svg?react';
import ParagraphTypeIcon from '@zendeskgarden/svg-icons/src/16/align-left-stroke.svg?react';
import DateTypeIcon from '@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react';
import MultiSelectTypeIcon from '@zendeskgarden/svg-icons/src/16/check-box-stroke.svg?react';
import DropdownTypeIcon from '@zendeskgarden/svg-icons/src/16/list-bullet-stroke.svg?react';
import UrlTypeIcon from '@zendeskgarden/svg-icons/src/16/link-stroke.svg?react';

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
  background: ${PALETTE.white};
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
  position: sticky;
  top: 0;
  background: ${PALETTE.white};
  z-index: 2;
  padding-top: 4px;
  padding-bottom: 4px;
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

const SectionHeader = styled.div`
  /* Uniform spacing above and below every section header. */
  margin: 40px 0 16px 0;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const SectionDesc = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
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

// Each attribute is sized to its own content and the leftover space is spread
// evenly between them (justify-content: space-between), so the gap between every
// pair is visually consistent regardless of label length.
const InfoStrip = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: start;
  flex-wrap: wrap;
  gap: 24px 32px; /* row-gap space.lg-ish, column-gap Flora space.lg (32px) */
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
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  font-size: 14px;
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
  align-items: stretch;
`;

const EqualHeightCard = styled(Card)`
  margin-bottom: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 640px;
`;


const ScrollBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;

  /* room so the scrollbar doesn't overlap content */
  padding-right: 4px;
  margin-right: -4px;
`;

// Field name is preceded by a type icon so the field's input type reads at a
// glance (replaces the separate "Type" column).
const FormFieldNameRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`;

const FieldTypeIcon = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[600]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const FormFieldName = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  font-size: 14px;
  margin: 0;
`;

const FormFieldValue = styled(MD)`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  margin: 0;
  line-height: 20px;
`;

// Maps a request-form field's input type to its Flora field-type icon.
const FIELD_TYPE_ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  'Textbox': TextTypeIcon,
  'Text area': ParagraphTypeIcon,
  'Date picker': DateTypeIcon,
  'Multi-select': MultiSelectTypeIcon,
  'Dropdown': DropdownTypeIcon,
  'URL': UrlTypeIcon,
};

// Approvals card laid out as a label / value grid: a fixed grey label column
// on the left and the value on the right, one row per attribute.
const ApprovalGrid = styled.div`
  display: grid;
  grid-template-columns: 140px 1fr;
  row-gap: 20px;
  column-gap: 24px;
  align-items: start;
`;

const ApprovalRowLabel = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  margin: 0;
  padding-top: 2px;
`;

const ApprovalAccessTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
`;

const ApprovalValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  margin: 0;
  line-height: 20px;
`;

const ApprovalDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.15px;
  margin: 0;
  white-space: pre-line;
`;

const ApproverTagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const WideApproverTag = styled(ApproverTag)`
  padding: 6px 16px 6px 6px;
  min-width: 160px;
  border-radius: 20px;
`;

/* ── Post-approval actions ─────────────────────────────────── */

/* Spacing uses Garden space tokens: xs=8, sm=12, md=20, lg=32, xl=40 */
const PostActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px; /* space.md */
  align-items: stretch;
`;

// Each phase now sits in its own bordered card (matching the "Planned tasks"
// workspace design), with a colored phase badge + task count in the header.
const PostCol = styled.div`
  min-width: 0;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 20px; /* space.md */
`;

const PostColHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px; /* space.xs */
  margin: 0 0 16px 0;
`;

// Colored phase badge. Colors are supplied by the shared getStageTagColors()
// status tokens (Implementation = yellow, Review = kale, Rollback = orange),
// so the badges stay in sync with status tags elsewhere in the app.
const PhaseBadge = styled.span<{ $bg: string; $fg: string }>`
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  background: ${(p) => p.$bg};
  color: ${(p) => p.$fg};
`;

const PhaseCount = styled(SM).attrs({ tag: 'span' })`
  color: ${PALETTE.grey[700]};
`;

// "Editable" access badge — solid green (matches the earlier Flora tag color),
// sized to match the phase badges (Implementation / Review / Rollback).
const EditableBadge = styled.span`
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  background: ${PALETTE.green[700]};
  color: ${PALETTE.white};
`;

const NumberedItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px; /* space.sm */
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

// Solid grey circle with a sequential step number inside.
const TaskCircle = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-top: 1px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[900]};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
`;

const TaskBody = styled.div`
  min-width: 0;
`;

const ItemText = styled(MD).attrs({ tag: 'p' })`
  color: ${PALETTE.grey[900]};
  margin: 0;
  line-height: 20px;
`;

// Secondary line under each task title — the step description.
const TaskDesc = styled(SM).attrs({ tag: 'p' })`
  color: ${PALETTE.grey[700]};
  margin: 4px 0 0 0;
  line-height: 18px;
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
    { name: "Lead time", value: "72 hours", type: "Text area" },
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
      { title: "Create identity record in Okta", description: "Provision the user's account in Okta as the source of identity." },
      { title: "Assign requested AD/Okta group membership", description: "Add the user to the Active Directory and Okta groups approved in the request." },
      { title: "Trigger downstream sync to Google Workspace and SaaS apps", description: "Push the new identity and group membership to Google Workspace and connected SaaS apps." },
      { title: "Notify requester with access summary", description: "Send the requester a summary of the access that was granted." },
    ],
    review: [
      { title: "Mark change as Implemented in ITSM", description: "Update the change status to Implemented in the ITSM system." },
      { title: "Send closure notification to requester and manager", description: "Notify the requester and their manager that the change is complete." },
      { title: "Attach approval evidence and validation screenshots", description: "Add the approval evidence and validation screenshots to the change record." },
    ],
    rollback: [
      { title: "Remove user from assigned groups", description: "Take the user out of the AD and Okta groups added during provisioning." },
      { title: "Revoke SaaS entitlements via SCIM", description: "Use SCIM to withdraw the entitlements synced to downstream SaaS apps." },
      { title: "Log rollback reason in change record", description: "Record why the change was rolled back in the change record." },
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
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  // Extract template ID from URL and look up the matching playbook.
  const urlParts = location.pathname.split('/');
  const urlTemplateId = urlParts[urlParts.length - 1];
  const matchedPlaybook = defaultPlaybooks.find(p => p.id === urlTemplateId);

  // Shared draft store (copilot edits + publish status) for the CHG-DB-001 demo flow.
  const draft = usePlaybookDraft();
  const isDemoPlaybook = urlTemplateId === 'CHG-DB-001';

  const displayName = matchedPlaybook ? matchedPlaybook.name : templateData.name;
  // CHG-DB-001 is the playbook created via the "Create new playbook" copilot flow.
  // It presents as a Draft (with Publish/Cancel footer) until published via the store.
  const rawStatus = isDemoPlaybook
    ? draft.status // 'draft' until Publish, then 'active'
    : (matchedPlaybook ? matchedPlaybook.status : templateData.status);
  const displayStatus = rawStatus === 'draft' ? 'Draft' : rawStatus === 'inactive' ? 'Inactive' : 'Active';
  const statusStyle = (rawStatus === 'draft' || rawStatus === 'inactive')
    ? { background: PALETTE.grey[100], color: PALETTE.grey[800] }
    : { background: PALETTE.green[100], color: PALETTE.green[700] };
  const displayChangeType = matchedPlaybook ? matchedPlaybook.changeType : templateData.changeType;
  const displayCategory = matchedPlaybook ? matchedPlaybook.category : templateData.category;
  const displayRisk = matchedPlaybook ? matchedPlaybook.riskLevel : templateData.riskLevel;
  const displayLastUpdated = matchedPlaybook ? matchedPlaybook.lastUpdated : templateData.updatedDate;
  const noApprovalsRequired = matchedPlaybook ? !matchedPlaybook.approvalsRequired : false;

  // Merge any copilot-added approvers (from the shared draft store) into the steps.
  const approvalSteps = templateData.approvals.steps.map((step, i) => {
    if (!isDemoPlaybook) return step;
    const added = draft.extraApprovers
      .filter(a => a.step === i + 1)
      .map(a => ({ role: a.role, hint: 'Added via copilot' }));
    return added.length ? { ...step, approvers: [...step.approvers, ...added] } : step;
  });

  const handleBack = () => {
    navigate('/admin/change-process/templates');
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
    setIsPublishModalOpen(false);
    setIsEditing(false);
    setIsSaved(false);
    if (isDemoPlaybook) {
      // Move the draft into the Active group in the list and navigate there.
      publishDraft();
      navigate(`${location.pathname.split('/change-process')[0]}/change-process/templates`);
    }
  };

  const handleClone = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(`Clone the "${templateData.name}" playbook`);
    }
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


  return (
    <ContentWrapper>
    <ScrollArea>
    <PageWrapper>
      {/* Breadcrumbs */}
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <Anchor onClick={handleBack}>Change playbooks</Anchor>
          <span>{displayName}</span>
        </Breadcrumb>
      </BreadcrumbSection>

      {/* Title + status */}
      <PageTitleRow>
        <PageTitle>{displayName}</PageTitle>
        <Tag size="medium" hue={rawStatus === 'active' ? 'green' : undefined}>
          <span>{displayStatus}</span>
        </Tag>
        {rawStatus === 'draft' ? (
          <Button onClick={handleEdit} style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <SparkleIcon style={{ width: 16, height: 16 }} />
            Edit
          </Button>
        ) : (
          <Button onClick={handleClone} style={{ marginLeft: 'auto' }}>
            Clone
          </Button>
        )}
      </PageTitleRow>
      <PageDescription>
        Select this playbook to request standard user access provisioning. It includes predefined access details, blast radius tracking, and required lead times.
      </PageDescription>
      <MetaText>
        Last updated at {displayLastUpdated} · Modified by {templateData.owner}
      </MetaText>

      {/* Info strip */}
      <InfoStrip>
        <InfoItem>
          <InfoLabel>ID</InfoLabel>
          <InfoValue>{templateData.id}</InfoValue>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Category</InfoLabel>
          <InfoValue>{displayCategory}</InfoValue>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Implementation mode</InfoLabel>
          <InfoValue>Manual</InfoValue>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Change type</InfoLabel>
          <div>
            <ChangeTypeLabel type={displayChangeType} />
          </div>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Risk</InfoLabel>
          <div>
            <RiskPill level={displayRisk} />
          </div>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Linked policy</InfoLabel>
          <PolicyLink href={templateData.policyUrl} isExternal>
            {templateData.policyReference}
          </PolicyLink>
        </InfoItem>
      </InfoStrip>

      {/* Request form */}
      <SectionHeader>
        <SectionTitle>Request form</SectionTitle>
        <SectionDesc>What the requester sees after picking this template.</SectionDesc>
      </SectionHeader>
      <Card style={{ padding: '8px 16px', overflow: 'hidden' }}>
        <Table>
          <Table.Head>
            <Table.HeaderRow>
              <Table.HeaderCell width="25%">Field</Table.HeaderCell>
              <Table.HeaderCell>Example value</Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
          <Table.Body>
            {templateData.requestForm.map((field, index) => {
              const TypeIcon = FIELD_TYPE_ICONS[field.type];
              const isLast = index === templateData.requestForm.length - 1;
              return (
                <Table.Row key={index} style={isLast ? { borderBottom: 'none' } : undefined}>
                  <Table.Cell isTruncated={false} width="25%">
                    <FormFieldNameRow>
                      {TypeIcon && (
                        <FieldTypeIcon aria-label={field.type} title={field.type}>
                          <TypeIcon />
                        </FieldTypeIcon>
                      )}
                      <FormFieldName>{field.name}</FormFieldName>
                    </FormFieldNameRow>
                  </Table.Cell>
                  <Table.Cell isTruncated={false}>
                    <FormFieldValue>{field.value}</FormFieldValue>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table>
      </Card>

      {/* Approvals */}
      <SectionHeader>
        <SectionTitle>Approvals</SectionTitle>
        <SectionDesc>Who must approve before implementation.</SectionDesc>
      </SectionHeader>
      {noApprovalsRequired ? (
        <Alert type="info">
          <Alert.Title>No approvals required</Alert.Title>
          This playbook is pre-approved. Changes submitted using this template do not require sign-off from any approver and will move directly to the implementation stage.
        </Alert>
      ) : (
        <Card>
          <ApprovalGrid>
            <ApprovalRowLabel>Subject</ApprovalRowLabel>
            <ApprovalValue>{templateData.approvals.subject}</ApprovalValue>

            <ApprovalRowLabel>Description</ApprovalRowLabel>
            <ApprovalValue>Please review and approve this access request. Your sign-off is required before provisioning can proceed.</ApprovalValue>

            <ApprovalRowLabel>Approver editing</ApprovalRowLabel>
            <div>
              <ApprovalAccessTitleRow>
                <EditableBadge>Editable</EditableBadge>
              </ApprovalAccessTitleRow>
              <ApprovalDescription>
                Allow editing approvals during change request creation. When turned off, only admins can edit approvals for this playbook. Agents can request changes through Copilot.
              </ApprovalDescription>
            </div>

            <ApprovalRowLabel>Approvers</ApprovalRowLabel>
            <ApproverTagsRow>
              {approvalSteps.flatMap((step) => step.approvers).map((approver, aIndex) => (
                <WideApproverTag key={aIndex} name={approver.role} />
              ))}
            </ApproverTagsRow>
          </ApprovalGrid>
        </Card>
      )}

      {/* Post-approval actions */}
      <SectionHeader>
        <SectionTitle>{noApprovalsRequired ? 'Implementation' : 'Post-approval actions'}</SectionTitle>
        <SectionDesc>{noApprovalsRequired ? 'Manual tasks for implementation — happy path, rollback, and wrap-up.' : 'Manual tasks that trigger after approval — happy path, rollback, and wrap-up.'}</SectionDesc>
      </SectionHeader>
      <PostActionsGrid>
        {[
          { label: 'Implementation', statusKey: 'Implementation', tasks: templateData.postActions.implementation },
          { label: 'Review', statusKey: 'Review', tasks: templateData.postActions.review },
          { label: 'Rollback', statusKey: 'Rolled back', tasks: templateData.postActions.rollback },
        ].map((phase) => {
          const colors = getStageTagColors(phase.statusKey);
          return (
          <PostCol key={phase.label}>
            <PostColHeader>
              <PhaseBadge $bg={colors.background} $fg={colors.color}>{phase.label}</PhaseBadge>
              <PhaseCount>{phase.tasks.length} {phase.tasks.length === 1 ? 'task' : 'tasks'}</PhaseCount>
            </PostColHeader>
            {phase.tasks.map((task, index) => (
              <NumberedItem key={index}>
                <TaskCircle>{index + 1}</TaskCircle>
                <TaskBody>
                  <ItemText>{task.title}</ItemText>
                  {task.description && <TaskDesc>{task.description}</TaskDesc>}
                </TaskBody>
              </NumberedItem>
            ))}
          </PostCol>
          );
        })}
      </PostActionsGrid>

    </PageWrapper>
    </ScrollArea>

      {rawStatus === 'draft' ? (
        <ActionFooter>
          <Button isBasic onClick={handleCancel}>
            Cancel
          </Button>
          <Button isPrimary onClick={() => setIsPublishModalOpen(true)}>
            Publish
          </Button>
        </ActionFooter>
      ) : isEditing ? (
        <ActionFooter>
          <Button isBasic onClick={handleCancel}>
            Cancel
          </Button>
          {isSaved ? (
            <Button isPrimary onClick={() => setIsPublishModalOpen(true)}>
              Publish changes
            </Button>
          ) : (
            <Button isPrimary onClick={handleSaveChanges}>
              Save changes
            </Button>
          )}
        </ActionFooter>
      ) : null}

      {isPublishModalOpen && (
        <Modal onClose={() => setIsPublishModalOpen(false)}>
          <Modal.Header>Publish</Modal.Header>
          <Modal.Body>
            Once you submit this change for Publish, you can't edit it.
          </Modal.Body>
          <Modal.Footer>
            <Modal.FooterItem>
              <Button isBasic onClick={() => setIsPublishModalOpen(false)}>
                Cancel
              </Button>
            </Modal.FooterItem>
            <Modal.FooterItem>
              <Button isPrimary onClick={handlePublishChanges}>
                Publish
              </Button>
            </Modal.FooterItem>
          </Modal.Footer>
          <Modal.Close aria-label="Close" />
        </Modal>
      )}
    </ContentWrapper>
  );
}
