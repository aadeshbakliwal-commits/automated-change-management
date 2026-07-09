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
  DEFAULT_THEME,
  getColor,
  Button,
  Anchor,
  Breadcrumb,
  Tag,
  Table,
} from '@zendesk-ui/react-components';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react';
import SparkleIcon from '@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react';
import ChangeTypeLabel from '../ChangeTypeLabel';
import ApproverTag from '../ApproverTag';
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
  margin-bottom: 16px;
`;

const SectionTitle = styled(LG)`
  font-weight: 600;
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

const RISK_TOKENS: Record<string, { hue: string; shade: number }> = {
  High:   { hue: DEFAULT_THEME.colors.dangerHue,  shade: 700 },
  Medium: { hue: DEFAULT_THEME.colors.warningHue, shade: 700 },
  Low:    { hue: DEFAULT_THEME.colors.successHue, shade: 700 },
};
const getRiskToken = (risk: string) =>
  getColor({ theme: DEFAULT_THEME, hue: RISK_TOKENS[risk]?.hue ?? 'grey', shade: RISK_TOKENS[risk]?.shade ?? 600 });

const RiskPill = styled.span<{ $r: string }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: 6px;
  background: transparent;
  border: 1.5px solid ${p => getRiskToken(p.$r)};
  color: ${p => getRiskToken(p.$r)};
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
`;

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

/* WCAG 1.4.4 — 440px shows ~6 rows at 100%, ~3 rows at 200% zoom (min 2 required).
   tabIndex="0" satisfies WCAG 2.1.1 — keyboard users can focus and scroll with arrow keys. */
const TableScrollBody = styled.div`
  max-height: 440px;
  overflow-y: auto;
  border-radius: 0 0 12px 12px;

  /* Fade bottom edge to signal more content */
  mask-image: linear-gradient(to bottom, black calc(100% - 32px), transparent 100%);

  /* Ensure scrollbar is visible and not overlapping */
  scrollbar-width: thin;
  scrollbar-color: ${PALETTE.grey[400]} transparent;

  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: ${PALETTE.grey[400]}; border-radius: 3px; }
  &:focus { outline: 2px solid ${PALETTE.blue[600]}; outline-offset: 2px; }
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

const FormFieldType = styled(MD)`
  color: ${PALETTE.grey[600]};
  font-size: 14px;
  margin: 0;
  white-space: nowrap;
`;

const ApprovalMessageBox = styled.div`
  padding-bottom: 16px;
  margin-bottom: 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

const ApprovalSubject = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 8px 0;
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

const ApprovalStep = styled.div`
  padding: 16px 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &[data-last='true'] {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

const StepHeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
`;



const StepTitleText = styled(MD)`
  color: ${PALETTE.grey[700]};
  font-weight: 600;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.15px;
  margin: 0;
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
  gap: 40px; /* space.xl */
`;

const PostCol = styled.div`
  min-width: 0;
`;

const PostColHeader = styled(MD)`
  color: ${PALETTE.grey[700]};
  font-weight: 600;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.15px;
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 8px;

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
  const statusStyle = isDraftPlaybook
    ? { background: PALETTE.grey[100], color: PALETTE.grey[800] }
    : { background: PALETTE.green[100], color: PALETTE.green[700] };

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
        <Tag size="medium" style={{ background: statusStyle.background, color: statusStyle.color, borderColor: 'transparent' }}>
          <span>{displayStatus}</span>
        </Tag>
        {isDraftPlaybook ? (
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
        Last updated at {templateData.updatedDate} · Modified by {templateData.owner}
      </MetaText>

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
            <ChangeTypeLabel type={templateData.changeType} />
          </div>
        </InfoItem>
        <InfoItem>
          <InfoLabel>Risk</InfoLabel>
          <div>
            <RiskPill $r={templateData.riskLevel}>{templateData.riskLevel}</RiskPill>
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
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Table>
          <Table.Head>
            <Table.HeaderRow>
              <Table.HeaderCell width="25%">Field</Table.HeaderCell>
              <Table.HeaderCell>Example value</Table.HeaderCell>
              <Table.HeaderCell width="20%">Type</Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
        </Table>
        <TableScrollBody tabIndex={0} role="region" aria-label="Request form fields">
          <Table>
            <Table.Body>
              {templateData.requestForm.map((field, index) => (
                <Table.Row key={index}>
                  <Table.Cell isTruncated={false} width="25%">
                    <FormFieldName>{field.name}</FormFieldName>
                  </Table.Cell>
                  <Table.Cell isTruncated={false}>
                    <FormFieldValue>{field.value}</FormFieldValue>
                  </Table.Cell>
                  <Table.Cell isTruncated={false} width="20%">
                    <FormFieldType>{field.type}</FormFieldType>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </TableScrollBody>
      </Card>

      {/* Approvals */}
      <SectionHeader style={{ marginTop: 40 }}>
        <SectionTitle>Approvals</SectionTitle>
        <SectionDesc>Who must approve before implementation.</SectionDesc>
      </SectionHeader>
      <Card>
        <ApprovalMessageBox style={{ padding: '0 0 16px 0', margin: '0 0 0 0' }}>
          <ApprovalSubject>Subject: {templateData.approvals.subject}</ApprovalSubject>
          <ApprovalDescription>Please review and approve this access request. Your sign-off is required before provisioning can proceed.</ApprovalDescription>
        </ApprovalMessageBox>

        {templateData.approvals.steps.map((step, index, arr) => (
          <ApprovalStep key={index} data-last={index === arr.length - 1}>
            <StepHeaderRow>
              <StepTitleText>{step.title}</StepTitleText>
            </StepHeaderRow>
            <ApproverTagsRow>
              {step.approvers.map((approver, aIndex) => (
                <WideApproverTag key={aIndex} name={approver.role} />
              ))}
            </ApproverTagsRow>
          </ApprovalStep>
        ))}
      </Card>

      {/* Post-approval actions */}
      <SectionHeader style={{ marginTop: 40 }}>
        <SectionTitle>Post-approval actions</SectionTitle>
        <SectionDesc>Manual tasks that trigger after approval — happy path, rollback, and wrap-up.</SectionDesc>
      </SectionHeader>
      <Card>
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
