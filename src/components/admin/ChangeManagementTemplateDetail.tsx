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
  OffsetPagination as Pagination,
} from '@zendesk-ui/react-components';
import SparkleIcon from '@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react';
import ChangeTypeLabel from '../ChangeTypeLabel';
import ApproverTag from '../ApproverTag';
// No Flora equivalent yet — Garden fallbacks (per flora-check).
import InfoCircleIcon from '@zendesk-ui/assets/icons/20px/circle-info-stroke.svg?react';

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
  margin: 0 0 32px 0;
  line-height: 20px;
  max-width: 720px;
`;


/* ── Cards ─────────────────────────────────────────────────── */

const Card = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
`;

// Two-column row placing the Request form (3/5) next to Approvals (2/5).
// Collapses to a single column on narrow viewports.
const SplitRow = styled.div`
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 24px;
  align-items: stretch;
  margin-bottom: 24px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const SplitCol = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const PaginationWrap = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 16px;
`;

// Section header shown ABOVE each card (title + description, no icon) —
// matches the "Change types" / "Risk assessment matrix" section headers.
const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const SectionSubtitle = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

// Matches the "Policy document" label styling (medium, semibold) used in the
// draft workspace, rather than the larger LG SectionTitle.
const PolicyDetailsLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0 0 12px 0;
  display: block;
`;

/* ── Info strip ────────────────────────────────────────────── */

const InfoStrip = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 24px;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px 24px;
  align-items: start;
`;

const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

const InfoLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  margin: 0;
`;

const InfoValue = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const PolicyLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
`;

const SparkleButton = styled(Button)`
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  border: none;
  border-radius: 99px;
  background: rgba(100, 104, 100, 0.08);
  color: #2f3130;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;

  &:hover,
  &:focus,
  &:focus-visible {
    background: rgba(100, 104, 100, 0.14);
    color: #2f3130;
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;

// Table styled to match the Flora "regular table" reference: uniform body
// text, a semibold header row, and clean row dividers. No extra features.
const RequestFormTable = styled(Table)`
  [data-garden-id='tables.header_cell'] {
    color: ${PALETTE.grey[900]};
    font-weight: 600;
  }
`;

const FormFieldName = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0;
`;

const FormFieldValue = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const FormFieldType = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0;
  white-space: nowrap;
`;

// Stacked label-above / value-below rows, matching the info-item style used in
// the template's info strip ("Last updated" / date).
const ApprovalInfoRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const ApprovalInfoLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  margin: 0;
`;

const ApprovalInfoValue = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
  white-space: pre-line;
`;

const ApproverTagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const WideApproverTag = styled(ApproverTag)`
  padding: 2px 10px 2px 2px;
  width: fit-content;
  border-radius: 16px;
`;

/* ── No-approval notice (Flora alert / info well) ──────────── */

const NoApprovalNotice = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 16px 40px 16px 12px;
  background: #eae9e8;
  border-radius: 16px;
`;

const NoApprovalIconWrap = styled.div`
  flex-shrink: 0;
  display: flex;
  color: ${PALETTE.grey[900]};
  svg { width: 20px; height: 20px; }
`;

const NoApprovalText = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const NoApprovalTitle = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
  letter-spacing: -0.154px;
`;

const NoApprovalBody = styled.span`
  font-size: 14px;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
  letter-spacing: -0.154px;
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
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  margin: 0 0 20px 0; /* space.md */
`;

const NumberedItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px; /* space.sm */
  margin-bottom: 12px; /* space.sm */

  &:last-child {
    margin-bottom: 0;
  }
`;

// Stepper-style number badge (circular), matching the Flora stepper.
const NumLabel = styled.div`
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[900]};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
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

  // Paginate the request-form fields once there are more than a page's worth.
  const REQUEST_FORM_ROWS_PER_PAGE = 10;
  const [requestFormPage, setRequestFormPage] = useState(1);
  const requestFormTotalPages = Math.max(
    1,
    Math.ceil(templateData.requestForm.length / REQUEST_FORM_ROWS_PER_PAGE),
  );
  const requestFormRows = templateData.requestForm.slice(
    (requestFormPage - 1) * REQUEST_FORM_ROWS_PER_PAGE,
    requestFormPage * REQUEST_FORM_ROWS_PER_PAGE,
  );

  // Detect which playbook was opened from the URL.
  const isDraftPlaybook = location.pathname.includes('CHG-HOTFIX-001');
  const NO_APPROVAL_IDS = ['CHG-ACCESS-001', 'CHG-PATCH-001', 'CHG-CICD-001', 'CHG-SSL-001', 'CHG-DNS-001', 'CHG-BACKUP-001', 'CHG-CLOUD-001'];
  const isNoApprovalPlaybook = NO_APPROVAL_IDS.some(id => location.pathname.includes(id));
  const displayName = isDraftPlaybook ? 'Production Hotfix' : templateData.name;
  const displayStatus = isDraftPlaybook ? 'Draft' : templateData.status;
  const statusStyle = { background: PALETTE.grey[100], color: PALETTE.grey[800] };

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
    if (isEditing) {
      setIsEditing(false);
    } else {
      handleBack();
    }
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  const handleActivate = () => {
    // Prototype: activating a draft playbook.
    setIsEditing(false);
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
        return 'kale';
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
        {isDraftPlaybook ? (
          <Tag size="medium" style={{ background: statusStyle.background, color: statusStyle.color, borderColor: 'transparent' }}>
            <span>{displayStatus}</span>
          </Tag>
        ) : (
          <Tag hue="green" size="medium">
            <span>{displayStatus}</span>
          </Tag>
        )}
        {isDraftPlaybook ? (
          <SparkleButton onClick={handleEdit}>
            <SparkleIcon />
            Edit
          </SparkleButton>
        ) : (
          <Button onClick={handleClone} style={{ marginLeft: 'auto' }}>
            Clone
          </Button>
        )}
      </PageTitleRow>
      <PageDescription>
        Playbook used when raising a change request. Pre-fills the form, attaches approvers, and triggers tasks when required.
      </PageDescription>

      {/* Info strip (label/value grid) */}
      <PolicyDetailsLabel>Policy details</PolicyDetailsLabel>
      <InfoStrip>
        <InfoGrid>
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
          <InfoItem>
            <InfoLabel>Last updated</InfoLabel>
            <InfoValue>{templateData.updatedDate}</InfoValue>
          </InfoItem>
          <InfoItem>
            <InfoLabel>Modified by</InfoLabel>
            <InfoValue>{templateData.owner}</InfoValue>
          </InfoItem>
        </InfoGrid>
      </InfoStrip>

      {/* Request form (2/3) + Approvals (1/3) side by side */}
      <SplitRow>
        <SplitCol>
      <SectionTitle>Request form</SectionTitle>
      <SectionSubtitle>What the requester sees after picking this template.</SectionSubtitle>
      <Card style={{ marginBottom: 0, flex: 1 }}>
        <RequestFormTable size="small">
          <Table.Head>
            <Table.HeaderRow>
              <Table.HeaderCell width="25%">Field</Table.HeaderCell>
              <Table.HeaderCell width="25%">Type</Table.HeaderCell>
              <Table.HeaderCell>Example value</Table.HeaderCell>
            </Table.HeaderRow>
          </Table.Head>
          <Table.Body>
            {requestFormRows.map((field) => (
              <Table.Row key={field.name}>
                <Table.Cell isTruncated={false}>
                  <FormFieldName>{field.name}</FormFieldName>
                </Table.Cell>
                <Table.Cell isTruncated={false}>
                  <FormFieldType>{field.type}</FormFieldType>
                </Table.Cell>
                <Table.Cell isTruncated={false}>
                  <FormFieldValue>{field.value}</FormFieldValue>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </RequestFormTable>
        {requestFormTotalPages > 1 && (
          <PaginationWrap>
            <Pagination
              totalPages={requestFormTotalPages}
              currentPage={requestFormPage}
              onChange={(page) => setRequestFormPage(page)}
            />
          </PaginationWrap>
        )}
      </Card>
        </SplitCol>
        <SplitCol>
      {/* Approvals (redesigned like the ticket "Approval request" well) */}
      <SectionTitle>Approvals</SectionTitle>
      <SectionSubtitle>Who must approve before implementation.</SectionSubtitle>
      <Card style={{ marginBottom: 0, flex: 1 }}>
        {isNoApprovalPlaybook ? (
          <NoApprovalNotice role="note" aria-label="No approvals required">
            <NoApprovalIconWrap aria-hidden="true"><InfoCircleIcon /></NoApprovalIconWrap>
            <NoApprovalText>
              <NoApprovalTitle>No approvals required</NoApprovalTitle>
              <NoApprovalBody>
                This playbook is pre-approved. Changes submitted using this template do not require sign-off from any approver and will move directly to the implementation stage.
              </NoApprovalBody>
            </NoApprovalText>
          </NoApprovalNotice>
        ) : (
          <>
            {templateData.approvals.steps.map((step, index) => (
              <ApprovalInfoRow key={index}>
                <ApprovalInfoLabel>{step.title}</ApprovalInfoLabel>
                <ApprovalInfoValue>
                  <ApproverTagsRow>
                    {step.approvers.map((approver, aIndex) => (
                      <WideApproverTag key={aIndex} name={approver.role} />
                    ))}
                  </ApproverTagsRow>
                </ApprovalInfoValue>
              </ApprovalInfoRow>
            ))}

            <ApprovalInfoRow>
              <ApprovalInfoLabel>Subject</ApprovalInfoLabel>
              <ApprovalInfoValue>{templateData.approvals.subject}</ApprovalInfoValue>
            </ApprovalInfoRow>

            <ApprovalInfoRow>
              <ApprovalInfoLabel>Description</ApprovalInfoLabel>
              <ApprovalInfoValue>
                {templateData.approvals.description.replace(/^Description:\s*/, '')}
              </ApprovalInfoValue>
            </ApprovalInfoRow>
          </>
        )}
      </Card>
        </SplitCol>
      </SplitRow>

      {/* Post-approval actions */}
      <SectionTitle>Post-approval actions</SectionTitle>
      <SectionSubtitle>Manual tasks that trigger after approval — happy path, rollback, and wrap-up.</SectionSubtitle>
      <Card>
        <PostActionsGrid>
          <PostCol>
            <PostColHeader>Implementation steps</PostColHeader>
            {templateData.postActions.implementation.map((item, index) => (
              <NumberedItem key={index}>
                <NumLabel>{index + 1}</NumLabel>
                <ItemText>{item}</ItemText>
              </NumberedItem>
            ))}
          </PostCol>

          <PostCol>
            <PostColHeader>If implementation fails</PostColHeader>
            {templateData.postActions.ifFails.map((item, index) => (
              <NumberedItem key={index}>
                <NumLabel>{index + 1}</NumLabel>
                <ItemText>{item}</ItemText>
              </NumberedItem>
            ))}
          </PostCol>

          <PostCol>
            <PostColHeader>If implementation is successful</PostColHeader>
            {templateData.postActions.postImplementation.map((item, index) => (
              <NumberedItem key={index}>
                <NumLabel>{index + 1}</NumLabel>
                <ItemText>{item}</ItemText>
              </NumberedItem>
            ))}
          </PostCol>
        </PostActionsGrid>
      </Card>

    </PageWrapper>
    </ScrollArea>

      {/* A draft keeps "Save draft" + "Activate" until it's activated. Once
          active there's no footer, except while editing a clone (Save only). */}
      {isDraftPlaybook ? (
        <ActionFooter>
          <Button isBasic onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save draft</Button>
          <Button isPrimary onClick={handleActivate}>
            Activate
          </Button>
        </ActionFooter>
      ) : isEditing ? (
        <ActionFooter>
          <Button isBasic onClick={handleCancel}>
            Cancel
          </Button>
          <Button isPrimary onClick={handleSave}>
            Save
          </Button>
        </ActionFooter>
      ) : null}
    </ContentWrapper>
  );
}
