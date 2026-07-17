import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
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
  Well,
  OffsetPagination,
  Tooltip,
  Modal,
} from "@zendesk-ui/react-components";
import FileDocumentIcon from "@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react";
import ChangeTypeLabel from "../ChangeTypeLabel";
import ApproverTag from "../ApproverTag";
import RiskPill from "../RiskPill";
import { getStageTagColors } from "../stageColors";
import { PLANNED_TASK_PREVIEW_TOOLTIP } from "../ticket/taskAssignment";
import { defaultPlaybooks } from "./ChangeManagementTemplates";
// No Flora equivalent yet — Garden fallbacks (per flora-check).
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import CircleStrokeIcon from "@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react";

const ContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  height: 100%;
  min-height: 0;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  box-sizing: border-box;
`;

const ScrollArea = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  max-width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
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
  flex-shrink: 0;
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

const PageTitle = styled(XXL).attrs({ tag: "h1" })`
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
  background: ${(props) => HUE_TINTS[props.$hue || "blue"].bg};

  svg {
    width: 20px;
    height: 20px;
    color: ${(props) => HUE_TINTS[props.$hue || "blue"].fg};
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
  grid-template-columns: ${(props) => (props.$stacked ? "1fr" : "1fr 420px")};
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
  mask-image: linear-gradient(
    to bottom,
    black calc(100% - 32px),
    transparent 100%
  );

  /* Ensure scrollbar is visible and not overlapping */
  scrollbar-width: thin;
  scrollbar-color: ${PALETTE.grey[400]} transparent;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${PALETTE.grey[400]};
    border-radius: 3px;
  }
  &:focus {
    outline: 2px solid ${PALETTE.blue[600]};
    outline-offset: 2px;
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

const FormFieldType = styled(MD)`
  color: ${PALETTE.grey[600]};
  font-size: 14px;
  margin: 0;
  white-space: nowrap;
`;

const ApprovalWell = styled(Well)`
  padding: 20px;
  color: ${PALETTE.grey[900]};
`;

const ApprovalInfoRow = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const ApprovalInfoLabel = styled.div`
  width: 92px;
  flex-shrink: 0;
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
`;

const ApprovalInfoValue = styled(MD)`
  flex: 1;
  min-width: 0;
  margin: 0;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
`;

const ApprovalApproverList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

/* ── Planned tasks ─────────────────────────────────────────── */

const PlannedTasksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 24px;

  @media (max-width: 992px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const PlannedTaskGroupWell = styled(Well)`
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 16px;
  color: ${PALETTE.grey[900]};
`;

const PlannedTaskGroupHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
`;

const PlannedTaskCount = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[700]};
`;

const PlannedTaskList = styled.div`
  flex: 1;
`;

const PlannedTaskRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;

  & + & {
    margin-top: 12px;
  }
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

const PlannedTaskBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const PlannedTaskTitle = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0;
  line-height: 20px;
`;

const PlannedTaskDescription = styled(SM)`
  margin: 2px 0 0;
  color: ${PALETTE.grey[700]};
  line-height: 18px;
`;

const PlannedTaskPagination = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid ${PALETTE.grey[200]};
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
    {
      name: "Request date",
      value: "Auto (submission timestamp)",
      type: "Date picker",
    },
    {
      name: "Change ID",
      value: "Auto-generated (CHG-XXXXXX)",
      type: "Textbox",
    },
    {
      name: "Affected systems",
      value:
        "Production service(s), PagerDuty, Status page, Argo CD / deploy pipeline",
      type: "Multi-select",
    },
    { name: "Severity", value: "High", type: "Dropdown" },
    { name: "Hotfix artifact", value: "", type: "URL" },
    {
      name: "Blast radius",
      value:
        "Affects ~3% of active tenants on the EU-west cluster using the v2 mailer pipeline. Read paths and dashboards remain unaffected. No data loss expected; queued messages will retry automatically. Internal tools (admin console, billing) are not impacted.",
      type: "Text area",
    },
    { name: "Rollback plan", value: "", type: "Text area" },
    {
      name: "Customer comms draft",
      value:
        "We're investigating an issue impacting outbound email delivery for a subset of Gmail and Outlook recipients. A fix is being rolled out and we expect full recovery within the next 15 minutes. No customer action is required. We'll post the next update on status.acme.com within 10 minutes.",
      type: "Text area",
    },
    { name: "Test Plan", value: "", type: "Text area" },
    { name: "Lead time", value: "72 hours", type: "Text area" },
    { name: "Planned start date", value: "", type: "Date picker" },
    { name: "Planned end date", value: "", type: "Date picker" },
  ],
  approvals: {
    subject: "Approval requested: User Access Provisioning",
    description:
      "Please review and approve this access request. Your sign-off is required before provisioning can proceed.",
    steps: [
      {
        title: "Step 1",
        approvers: [{ role: "Line manager 1", hint: "Always required" }],
      },
      {
        title: "Step 2",
        approvers: [
          { role: "System owner 1", hint: "Required for privileged roles" },
          { role: "Line manager 2", hint: "Required for cross-team access" },
          { role: "System owner 2", hint: "Required for production systems" },
          {
            role: "Security reviewer",
            hint: "Required for elevated permissions",
          },
          {
            role: "IT operations",
            hint: "Required for infrastructure changes",
          },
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

const PLANNED_TASK_DESCRIPTIONS: Record<string, string> = {
  "Create identity record in Okta":
    "Provision the user's account in Okta as the source of identity.",
  "Assign requested AD/Okta group membership":
    "Add the user to the Active Directory and Okta groups approved in the request.",
  "Trigger downstream sync to Google Workspace and SaaS apps":
    "Push the new identity and group membership to Google Workspace and connected SaaS apps.",
  "Notify requester with access summary":
    "Send the requester a summary of the access that was granted.",
  "Remove user from assigned groups":
    "Take the user out of the AD and Okta groups added during provisioning.",
  "Revoke SaaS entitlements via SCIM":
    "Use SCIM to withdraw the entitlements synced to downstream SaaS apps.",
  "Log rollback reason in change record":
    "Record why the change was rolled back in the change record.",
  "Mark change as Implemented in ITSM":
    "Update the change status to Implemented in the ITSM system.",
  "Send closure notification to requester and manager":
    "Notify the requester and their manager that the change is complete.",
  "Attach approval evidence and validation screenshots":
    "Add the approval evidence and validation screenshots to the change record.",
};

interface PlannedTaskGroup {
  label: string;
  stageKey: string;
  tasks: string[];
}

const PLANNED_TASKS_PER_PAGE = 6;

function PlannedTaskGroupCard({ group }: { group: PlannedTaskGroup }) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(group.tasks.length / PLANNED_TASKS_PER_PAGE);
  const visiblePage = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleTasks = group.tasks.slice(
    (visiblePage - 1) * PLANNED_TASKS_PER_PAGE,
    visiblePage * PLANNED_TASKS_PER_PAGE,
  );

  return (
    <PlannedTaskGroupWell>
      <PlannedTaskGroupHeader>
        <Tag size="medium" style={getStageTagColors(group.stageKey)}>
          <span>{group.label}</span>
        </Tag>
        <PlannedTaskCount>
          {group.tasks.length} {group.tasks.length === 1 ? "task" : "tasks"}
        </PlannedTaskCount>
      </PlannedTaskGroupHeader>
      <PlannedTaskList>
        {visibleTasks.map((task) => (
          <PlannedTaskRow key={task}>
            <Tooltip content={PLANNED_TASK_PREVIEW_TOOLTIP} size="medium">
              <PlannedTaskMarker>
                <CircleStrokeIcon aria-hidden="true" />
              </PlannedTaskMarker>
            </Tooltip>
            <PlannedTaskBody>
              <PlannedTaskTitle>{task}</PlannedTaskTitle>
              {PLANNED_TASK_DESCRIPTIONS[task] && (
                <PlannedTaskDescription>
                  {PLANNED_TASK_DESCRIPTIONS[task]}
                </PlannedTaskDescription>
              )}
            </PlannedTaskBody>
          </PlannedTaskRow>
        ))}
      </PlannedTaskList>
      {totalPages > 1 && (
        <PlannedTaskPagination>
          <OffsetPagination
            totalPages={totalPages}
            currentPage={visiblePage}
            onChange={setCurrentPage}
          />
        </PlannedTaskPagination>
      )}
    </PlannedTaskGroupWell>
  );
}

interface ChangeManagementTemplateDetailProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementTemplateDetail(
  props: ChangeManagementTemplateDetailProps = {},
) {
  return (
    <ThemeProvider>
      <ChangeManagementTemplateDetailContent {...props} />
    </ThemeProvider>
  );
}

function ChangeManagementTemplateDetailContent({
  copilotMessageHandler,
}: ChangeManagementTemplateDetailProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  // Extract template ID from URL and look up the matching playbook.
  const urlParts = location.pathname.split("/");
  const urlTemplateId = urlParts[urlParts.length - 1];
  const matchedPlaybook = defaultPlaybooks.find((p) => p.id === urlTemplateId);

  const displayName = matchedPlaybook
    ? matchedPlaybook.name
    : templateData.name;
  // CHG-DB-001 is the playbook created via the "Create new playbook" copilot flow,
  // so it should present as a Draft (with the Publish/Cancel footer) on its detail page.
  const rawStatus =
    urlTemplateId === "CHG-DB-001"
      ? "draft"
      : matchedPlaybook
        ? matchedPlaybook.status
        : templateData.status;
  const displayStatus =
    rawStatus === "draft"
      ? "Draft"
      : rawStatus === "inactive"
        ? "Inactive"
        : "Active";
  const statusStyle =
    rawStatus === "draft" || rawStatus === "inactive"
      ? { background: PALETTE.grey[100], color: PALETTE.grey[800] }
      : { background: PALETTE.green[100], color: PALETTE.green[700] };
  const displayChangeType = matchedPlaybook
    ? matchedPlaybook.changeType
    : templateData.changeType;
  const displayCategory = matchedPlaybook
    ? matchedPlaybook.category
    : templateData.category;
  const displayRisk = matchedPlaybook
    ? matchedPlaybook.riskLevel
    : templateData.riskLevel;
  const displayLastUpdated = matchedPlaybook
    ? matchedPlaybook.lastUpdated
    : templateData.updatedDate;
  const noApprovalsRequired = matchedPlaybook
    ? !matchedPlaybook.approvalsRequired
    : false;
  const plannedTaskGroups: PlannedTaskGroup[] = [
    {
      label: "Implementation",
      stageKey: "Implementation",
      tasks: templateData.postActions.implementation,
    },
    {
      label: "Review",
      stageKey: "Review",
      tasks: templateData.postActions.postImplementation,
    },
    {
      label: "Rollback",
      stageKey: "Rolled back",
      tasks: templateData.postActions.ifFails,
    },
  ];

  const handleBack = () => {
    navigate("/admin/change-process/templates");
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
  };

  const handleClone = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(
        `Clone the "${templateData.name}" playbook`,
      );
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case "low":
        return "green";
      case "medium":
        return "yellow";
      case "high":
        return "red";
      default:
        return "grey";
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
            <Tag
              size="medium"
              hue={rawStatus === "active" ? "green" : undefined}
            >
              <span>{displayStatus}</span>
            </Tag>
            {rawStatus === "draft" ? (
              <Button
                onClick={handleEdit}
                style={{
                  marginLeft: "auto",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <SparkleIcon style={{ width: 16, height: 16 }} />
                Edit
              </Button>
            ) : (
              <Button onClick={handleClone} style={{ marginLeft: "auto" }}>
                Clone
              </Button>
            )}
          </PageTitleRow>
          <PageDescription>
            Select this playbook to request standard user access provisioning.
            It includes predefined access details, blast radius tracking, and
            required lead times.
          </PageDescription>
          <MetaText>
            Last updated at {displayLastUpdated} · Modified by{" "}
            {templateData.owner}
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
            <SectionDesc>
              What the requester sees after picking this template.
            </SectionDesc>
          </SectionHeader>
          <Card style={{ padding: "8px 16px", overflow: "hidden" }}>
            <Table>
              <Table.Head>
                <Table.HeaderRow>
                  <Table.HeaderCell width="25%">Field</Table.HeaderCell>
                  <Table.HeaderCell>Example value</Table.HeaderCell>
                  <Table.HeaderCell width="20%">Type</Table.HeaderCell>
                </Table.HeaderRow>
              </Table.Head>
            </Table>
            <TableScrollBody
              tabIndex={0}
              role="region"
              aria-label="Request form fields"
            >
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
          <SectionHeader>
            <SectionTitle>Approvals</SectionTitle>
            <SectionDesc>Who must approve before implementation.</SectionDesc>
          </SectionHeader>
          {noApprovalsRequired ? (
            <Alert type="info">
              <Alert.Title>No approvals required</Alert.Title>
              This playbook is pre-approved. Changes submitted using this
              template do not require sign-off from any approver and will move
              directly to the implementation stage.
            </Alert>
          ) : (
            <ApprovalWell>
              {templateData.approvals.steps.map((step) => (
                <ApprovalInfoRow key={step.title}>
                  <ApprovalInfoLabel>{step.title}</ApprovalInfoLabel>
                  <ApprovalInfoValue>
                    <ApprovalApproverList>
                      {step.approvers.map((approver) => (
                        <ApproverTag
                          key={approver.role}
                          name={approver.role}
                        />
                      ))}
                    </ApprovalApproverList>
                  </ApprovalInfoValue>
                </ApprovalInfoRow>
              ))}
              <ApprovalInfoRow>
                <ApprovalInfoLabel>Subject</ApprovalInfoLabel>
                <ApprovalInfoValue>
                  {templateData.approvals.subject}
                </ApprovalInfoValue>
              </ApprovalInfoRow>
              <ApprovalInfoRow>
                <ApprovalInfoLabel>Description</ApprovalInfoLabel>
                <ApprovalInfoValue>
                  {templateData.approvals.description}
                </ApprovalInfoValue>
              </ApprovalInfoRow>
            </ApprovalWell>
          )}

          {/* Post-approval actions (Implementation when no approvals are required) */}
          <SectionHeader>
            <SectionTitle tag="h2">
              {noApprovalsRequired ? 'Implementation' : 'Post-approval actions'}
            </SectionTitle>
            <SectionDesc>
              Tasks planned for each step of the change.
            </SectionDesc>
          </SectionHeader>
          <PlannedTasksGrid>
            {plannedTaskGroups.map((group) => (
              <PlannedTaskGroupCard key={group.label} group={group} />
            ))}
          </PlannedTasksGrid>
        </PageWrapper>
      </ScrollArea>

      {rawStatus === "draft" ? (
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
