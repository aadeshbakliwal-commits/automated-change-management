import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button, Anchor } from '@zendeskgarden/react-buttons';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Tag } from '@zendeskgarden/react-tags';
import { Table } from '@zendeskgarden/react-tables';
import CopyIcon from '@zendeskgarden/svg-icons/src/16/copy-stroke.svg?react';
import SparkleIcon from '@zendeskgarden/svg-icons/src/16/sparkle-fill.svg?react';
import InfoIcon from '@zendeskgarden/svg-icons/src/16/info-stroke.svg?react';
import ShieldIcon from '@zendeskgarden/svg-icons/src/16/shield-stroke.svg?react';
import AlertWarningIcon from '@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react';
import UserGroupIcon from '@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react';
import FileDocumentIcon from '@zendeskgarden/svg-icons/src/16/file-document-stroke.svg?react';
import LinkIcon from '@zendeskgarden/svg-icons/src/16/link-stroke.svg?react';
import ClockIcon from '@zendeskgarden/svg-icons/src/16/clock-stroke.svg?react';
import PlayCircleIcon from '@zendeskgarden/svg-icons/src/16/play-circle-stroke.svg?react';
import CheckCircleIcon from '@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react';
import ClipboardCheckIcon from '@zendeskgarden/svg-icons/src/16/clipboard-check-stroke.svg?react';
import ArrowReverseIcon from '@zendeskgarden/svg-icons/src/16/arrow-reverse-stroke.svg?react';
import ShareIcon from '@zendeskgarden/svg-icons/src/16/share-stroke.svg?react';
import ChevronRightIcon from '@zendeskgarden/svg-icons/src/12/chevron-right-stroke.svg?react';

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
  margin-bottom: 12px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PageHeaderWithActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
`;

const PageTitleSection = styled.div`
  flex: 1;
`;

const PageTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0;
  color: ${PALETTE.grey[800]};
  font-weight: 600;
`;

const ActionButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 8px 0;
  line-height: 20px;
`;

const MetaText = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 32px 0;
`;

const PurpleSparkleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.1315 0.593875C9.02575 0.241392 8.70133 0 8.33333 0C7.96533 0 7.64092 0.241392 7.53517 0.593875C6.93567 2.59205 6.15863 4.01702 5.08782 5.08782C4.01702 6.15863 2.59205 6.93567 0.593875 7.53517C0.241392 7.64092 0 7.96533 0 8.33333C0 8.70133 0.241392 9.02575 0.593875 9.1315C2.59205 9.731 4.01702 10.508 5.08782 11.5788C6.15863 12.6497 6.93567 14.0746 7.53517 16.0728C7.64092 16.4253 7.96533 16.6667 8.33333 16.6667C8.70133 16.6667 9.02575 16.4253 9.1315 16.0728C9.731 14.0746 10.508 12.6497 11.5788 11.5788C12.6497 10.508 14.0746 9.731 16.0728 9.1315C16.4253 9.02575 16.6667 8.70133 16.6667 8.33333C16.6667 7.96533 16.4253 7.64092 16.0728 7.53517C14.0746 6.93567 12.6497 6.15863 11.5788 5.08782C10.508 4.01702 9.731 2.59205 9.1315 0.593875Z" fill="#8D59B1"/>
  </svg>
);

const AISuggestionsSection = styled.div`
  margin-bottom: 40px;
`;

const AISuggestionsTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 16px 0;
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

const AISuggestionPill = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  background: rgba(100, 104, 100, 0.08);
  border: none;
  border-radius: 99px;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  cursor: pointer;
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
      rgba(141, 89, 177, 0.4) 0%,
      rgba(141, 89, 177, 0.16) 100%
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

  &:hover::before {
    opacity: 0.5;
    transition: opacity 300ms ease-in;
  }

  &:hover svg {
    color: ${PALETTE.purple[700]};
    transition: color 300ms ease-in;
  }

  &:active {
    background: rgba(141, 89, 177, 0.24);
  }

  &:active::before {
    opacity: 1;
    transform: translate(-50%, -50%) scale(4);
    transition: transform 600ms ease-out, opacity 600ms ease-out;
  }

  &:active svg {
    color: ${PALETTE.purple[800]};
  }

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.purple[600]};
    position: relative;
    z-index: 1;
    transition: color 0ms;
  }

  span {
    position: relative;
    z-index: 1;
  }
`;

const ShowMoreButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  padding: 10px 8px;
  white-space: nowrap;

  &:hover {
    color: ${PALETTE.grey[700]};
  }
`;

const TwoColumnGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  align-items: stretch;
`;

const ThreeCardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 20px;
  align-items: stretch;
`;

const ApprovalsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px 24px;
`;

const Card = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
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
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  margin: 0;
`;

const CardDescription = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const MetadataGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(3, auto);
  grid-auto-flow: column;
  gap: 16px 24px;
`;

const MetadataItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const MetadataLabel = styled(SM)`
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin: 0;
  font-size: 11px;
`;

const MetadataValue = styled(MD)`
  color: ${PALETTE.grey[800]};
  margin: 0;
`;

const SystemTagsContainer = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
`;

const PolicyLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 16px;
  font-size: 14px;

  svg {
    width: 12px;
    height: 12px;
  }
`;

const ApprovalsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ApprovalRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

const ApprovalLabel = styled(MD)`
  color: ${PALETTE.grey[800]};
  font-weight: 500;
  margin: 0;
`;

const ApprovalRequirement = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
  text-align: right;
`;

const CABRequirementSection = styled.div`
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid ${PALETTE.grey[200]};
`;

const CABLabel = styled(SM)`
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin: 0 0 8px 0;
  font-size: 11px;
`;

const CABValue = styled(SM)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const ThreeColumnGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 32px;
`;

const FieldColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ColumnHeader = styled(SM)`
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin: 0 0 8px 0;
  font-size: 11px;
`;

const FieldItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const FieldName = styled(MD)`
  color: ${PALETTE.grey[800]};
  font-weight: 500;
  margin: 0;
`;

const FieldHint = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const RiskMetadataRow = styled.div`
  display: flex;
  gap: 24px;
  align-items: center;
  margin-bottom: 20px;
`;

const RiskMetadataItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const SystemsSection = styled.div`
  margin-top: 16px;
`;

const PolicyTitle = styled(MD)`
  color: ${PALETTE.grey[800]};
  font-weight: 500;
  margin: 16px 0 0 0;
`;

const ExecutionGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 32px;
  row-gap: 32px;
  align-items: start;
`;

const SectionLabel = styled(SM)`
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin: 0 0 12px 0;
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 6px;

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.grey[600]};
  }
`;

const ChecklistItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.green[600]};
    margin-top: 2px;
    flex-shrink: 0;
  }
`;

const ChecklistText = styled(MD)`
  color: ${PALETTE.grey[800]};
  margin: 0;
  line-height: 20px;
`;

const StepItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
`;

const StepNumber = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${PALETTE.grey[800]};
  color: ${PALETTE.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
`;

const StepContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`;

const StepTitle = styled(MD)`
  color: ${PALETTE.grey[800]};
  font-weight: 500;
  margin: 0;
`;

const StepDescription = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
  line-height: 18px;
`;

const ValidationList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`;

const ValidationItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

const ValidationText = styled(MD)`
  color: ${PALETTE.grey[800]};
  margin: 0;
  line-height: 20px;
`;

const RollbackItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;

  svg {
    width: 16px;
    height: 16px;
    color: ${PALETTE.red[600]};
    margin-top: 2px;
    flex-shrink: 0;
  }
`;

const RollbackText = styled(MD)`
  color: ${PALETTE.grey[800]};
  margin: 0;
  line-height: 20px;
`;

const ClosureGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 32px;
  row-gap: 0;
  margin-top: 12px;
`;

const StatesRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
  margin-bottom: 32px;
`;

const StateArrow = styled.span`
  color: ${PALETTE.grey[500]};
  font-size: 16px;
  display: inline-flex;
  align-items: center;
`;

const TransitionArrowCell = styled.span`
  display: inline-flex;
  align-items: center;
  color: ${PALETTE.grey[500]};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const TransitionTrigger = styled(MD)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const TransitionState = styled(MD)`
  color: ${PALETTE.grey[800]};
  margin: 0;
`;

const templateData = {
  id: "PB-001",
  name: "User Access Provisioning",
  changeType: "Standard",
  status: "Active",
  category: "Identity and Access Management",
  riskLevel: "Low",
  impactLevel: "Low",
  downtimeExpected: "None",
  affectedSystems: ["Okta", "Active Directory", "Google Workspace"],
  policyReference: "Change Management Policy v3.2 – §4.1 Standard Changes",
  policyUrl: "#",
  requiredApprovals: [
    { role: "Line manager 1", requirement: "Always required" },
    { role: "System owner 1", requirement: "Required for privileged roles" },
    { role: "Line manager 2", requirement: "Required for cross-team access" },
    { role: "System owner 2", requirement: "Required for production systems" },
    { role: "Security reviewer", requirement: "Required for elevated permissions" },
    { role: "IT operations", requirement: "Required for infrastructure changes" }
  ],
  cabRequirement: "Not required – pre-approved standard change",
  requestFields: {
    autoFilled: [
      { name: "Requester", hint: "Auto from logged-in user" },
      { name: "Request date", hint: "Auto (submission timestamp)" },
      { name: "Change ID", hint: "Auto-generated (CHG-XXXXXX)" },
      { name: "Source system", hint: "ServiceNow ITSM" }
    ],
    required: [
      { name: "Target user email", hint: "Must be a verified corporate email" },
      { name: "Role / group", hint: "Pick from approved RBAC catalog" },
      { name: "Business justification", hint: "Min. 50 characters" },
      { name: "Effective date", hint: "Cannot be in the past" }
    ],
    optional: [
      { name: "Access expiry date", hint: "Defaults to 12 months" },
      { name: "Manager note", hint: "Visible to approvers only" }
    ]
  },
  execution: {
    preChecks: [
      "Verify user exists in HRIS and is active",
      "Confirm requested role is in the approved catalog",
      "Check for SoD (segregation of duties) conflicts"
    ],
    steps: [
      {
        title: "Create identity record",
        description: "Provision user in Okta with default attributes."
      },
      {
        title: "Assign group membership",
        description: "Add user to the requested AD/Okta group(s)."
      },
      {
        title: "Trigger downstream sync",
        description: "Push entitlements to Google Workspace and SaaS apps."
      },
      {
        title: "Notify requester",
        description: "Send confirmation email with access summary."
      }
    ],
    validation: [
      "User can sign in to SSO portal",
      "Requested apps appear in the user's dashboard",
      "Audit log entry created in IAM system"
    ],
    rollback: [
      "Remove user from assigned groups",
      "Revoke SaaS entitlements via SCIM",
      "Log rollback reason in change record"
    ]
  },
  postImplementation: {
    closureSteps: [
      "Mark change as Implemented in ITSM",
      "Send closure notification to requester and manager",
      "Attach approval evidence and validation screenshots"
    ]
  },
  workflow: {
    states: [
      { label: "Draft", hue: "grey" },
      { label: "Submitted", hue: "blue" },
      { label: "Approved", hue: "green" },
      { label: "Provisioning", hue: "yellow" },
      { label: "Implemented", hue: "green" },
      { label: "Closed", hue: "grey" },
      { label: "Rejected", hue: "red" }
    ],
    transitions: [
      { from: "Draft", to: "Submitted", trigger: "Requester submits form" },
      { from: "Submitted", to: "Approved", trigger: "Line manager approves" },
      { from: "Submitted", to: "Rejected", trigger: "Approver rejects request" },
      { from: "Approved", to: "Provisioning", trigger: "Auto-trigger to IAM workflow" },
      { from: "Provisioning", to: "Implemented", trigger: "Provisioning job succeeds" },
      { from: "Implemented", to: "Closed", trigger: "Validation checks pass" }
    ]
  },
  updatedDate: "Jun 10, 2026",
  owner: "Identity team"
};

interface ChangeManagementTemplateDetailProps {
  copilotMessageHandler?: {
    sendMessage: (message: string) => void;
    openCopilot: () => void;
  } | null;
}

export default function ChangeManagementTemplateDetail({ copilotMessageHandler }: ChangeManagementTemplateDetailProps = {}) {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  const handleBack = () => {
    // Stay on the version being viewed rather than falling through to the latest release.
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    navigate(
      versionMatch
        ? `/${versionMatch[1]}/admin/change-process/templates`
        : '/admin/change-process/templates',
    );
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleEditWithCopilot = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
    }
  };

  const handleClone = () => {
    setIsEditing(true);
    if (copilotMessageHandler) {
      copilotMessageHandler.openCopilot();
      copilotMessageHandler.sendMessage(`Clone the "${templateData.name}" playbook`);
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
          <span>{templateData.name}</span>
        </Breadcrumb>
      </BreadcrumbSection>

      {/* Header with Actions */}
      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitleRow>
            <PageTitle>{templateData.name}</PageTitle>
            <Tag hue={getChangeTypeColor(templateData.changeType)} size="medium">
              <span>{templateData.changeType}</span>
            </Tag>
            <Tag hue="green" size="medium">
              <span>{templateData.status}</span>
            </Tag>
          </PageTitleRow>
          <PageDescription>
            Blueprint for how this change is captured, approved, executed, and verified. Tiles below are read-only — use the Admin copilot to make any change.
          </PageDescription>
          <MetaText>
            Updated {templateData.updatedDate} · Owned by {templateData.owner}
          </MetaText>
        </PageTitleSection>
        <ActionButtonGroup>
          <Button onClick={handleEditWithCopilot}>
            Edit
          </Button>
        </ActionButtonGroup>
      </PageHeaderWithActions>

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
          <AISuggestionPill onMouseMove={handlePillMouseMove} onClick={handleClone}>
            <span>Clone</span>
          </AISuggestionPill>
          <AISuggestionPill onMouseMove={handlePillMouseMove} onClick={handleEditWithCopilot}>
            <span>Edit with admin copilot</span>
          </AISuggestionPill>
          <ShowMoreButton onClick={() => copilotMessageHandler?.openCopilot()}>
            Show more
          </ShowMoreButton>
        </AISuggestionPills>
      </AISuggestionsSection>

      {/* Three Card Top Section */}
      <ThreeCardGrid>
        {/* Template Info Card */}
        <Card>
          <CardHeader>
            <IconChip $hue="blue"><InfoIcon /></IconChip>
            <div>
              <CardTitle>Template info</CardTitle>
              <CardDescription>Core identity of this playbook.</CardDescription>
            </div>
          </CardHeader>
          <MetadataGrid>
            <MetadataItem>
              <MetadataLabel>TEMPLATE NAME</MetadataLabel>
              <MetadataValue>{templateData.name}</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <MetadataLabel>ID</MetadataLabel>
              <MetadataValue>{templateData.id}</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <MetadataLabel>CATEGORY</MetadataLabel>
              <MetadataValue>{templateData.category}</MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <MetadataLabel>CHANGE TYPE</MetadataLabel>
              <MetadataValue>
                <Tag hue={getChangeTypeColor(templateData.changeType)} size="medium">
                  <span>{templateData.changeType}</span>
                </Tag>
              </MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <MetadataLabel>RISK LEVEL</MetadataLabel>
              <MetadataValue>
                <Tag hue={getRiskColor(templateData.riskLevel)} size="medium">
                  <span>{templateData.riskLevel}</span>
                </Tag>
              </MetadataValue>
            </MetadataItem>
            <MetadataItem>
              <MetadataLabel>STATUS</MetadataLabel>
              <MetadataValue>
                <Tag hue="green" size="medium">
                  <span>{templateData.status}</span>
                </Tag>
              </MetadataValue>
            </MetadataItem>
          </MetadataGrid>
        </Card>

        {/* Linked Policy Card */}
        <Card>
          <CardHeader>
            <IconChip $hue="purple"><ShieldIcon /></IconChip>
            <div>
              <CardTitle>Linked policy reference</CardTitle>
              <CardDescription>Policy this playbook inherits from.</CardDescription>
            </div>
          </CardHeader>
          <PolicyTitle>{templateData.policyReference}</PolicyTitle>
          <PolicyLink href={templateData.policyUrl} isExternal>
            Open policy
            <LinkIcon />
          </PolicyLink>
        </Card>

        {/* Risk & Impact Card */}
        <Card>
          <CardHeader>
            <IconChip $hue="red"><AlertWarningIcon /></IconChip>
            <div>
              <CardTitle>Risk & impact</CardTitle>
              <CardDescription>Blast radius and downtime expectations.</CardDescription>
            </div>
          </CardHeader>
          <RiskMetadataRow>
            <RiskMetadataItem>
              <MetadataLabel>RISK LEVEL</MetadataLabel>
              <Tag hue={getRiskColor(templateData.riskLevel)} size="medium">
                <span>{templateData.riskLevel}</span>
              </Tag>
            </RiskMetadataItem>
            <RiskMetadataItem>
              <MetadataLabel>IMPACT LEVEL</MetadataLabel>
              <Tag hue={getRiskColor(templateData.impactLevel)} size="medium">
                <span>{templateData.impactLevel}</span>
              </Tag>
            </RiskMetadataItem>
            <RiskMetadataItem>
              <MetadataLabel>DOWNTIME EXPECTED</MetadataLabel>
              <MetadataValue style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ClockIcon style={{ width: '16px', height: '16px' }} />
                {templateData.downtimeExpected}
              </MetadataValue>
            </RiskMetadataItem>
          </RiskMetadataRow>
          <SystemsSection>
            <MetadataLabel>AFFECTED SYSTEMS</MetadataLabel>
            <SystemTagsContainer>
              {templateData.affectedSystems.map((system, index) => (
                <Tag key={index} size="medium">
                  <span>{system}</span>
                </Tag>
              ))}
            </SystemTagsContainer>
          </SystemsSection>
        </Card>
      </ThreeCardGrid>

      {/* Full Width Approvals Card */}
      <Card>
        <CardHeader>
          <IconChip $hue="green"><UserGroupIcon /></IconChip>
          <div>
            <CardTitle>Approvals</CardTitle>
            <CardDescription>Who must approve before execution.</CardDescription>
          </div>
        </CardHeader>
        <MetadataLabel>REQUIRED APPROVALS</MetadataLabel>
        <ApprovalsGrid>
          {templateData.requiredApprovals.map((approval, index) => (
            <FieldItem key={index}>
              <FieldName>{approval.role}</FieldName>
              <FieldHint>{approval.requirement}</FieldHint>
            </FieldItem>
          ))}
        </ApprovalsGrid>
        <CABRequirementSection>
          <CABLabel>CAB REQUIREMENT</CABLabel>
          <CABValue>{templateData.cabRequirement}</CABValue>
        </CABRequirementSection>
      </Card>

      {/* Full Width Request Fields Card */}
      <Card>
        <CardHeader>
          <IconChip $hue="blue"><FileDocumentIcon /></IconChip>
          <div>
            <CardTitle>Request fields</CardTitle>
            <CardDescription>What the requester sees when raising this change.</CardDescription>
          </div>
        </CardHeader>
        <ThreeColumnGrid>
          <FieldColumn>
            <ColumnHeader>AUTO-FILLED FIELDS</ColumnHeader>
            {templateData.requestFields.autoFilled.map((field, index) => (
              <FieldItem key={index}>
                <FieldName>{field.name}</FieldName>
                <FieldHint>{field.hint}</FieldHint>
              </FieldItem>
            ))}
          </FieldColumn>
          <FieldColumn>
            <ColumnHeader>REQUIRED FIELDS</ColumnHeader>
            {templateData.requestFields.required.map((field, index) => (
              <FieldItem key={index}>
                <FieldName>{field.name}</FieldName>
                <FieldHint>{field.hint}</FieldHint>
              </FieldItem>
            ))}
          </FieldColumn>
          <FieldColumn>
            <ColumnHeader>OPTIONAL FIELDS</ColumnHeader>
            {templateData.requestFields.optional.map((field, index) => (
              <FieldItem key={index}>
                <FieldName>{field.name}</FieldName>
                <FieldHint>{field.hint}</FieldHint>
              </FieldItem>
            ))}
          </FieldColumn>
        </ThreeColumnGrid>
      </Card>

      {/* Execution Card */}
      <Card>
        <CardHeader>
          <IconChip $hue="green"><PlayCircleIcon /></IconChip>
          <div>
            <CardTitle>Execution</CardTitle>
            <CardDescription>Pre-checks, steps, validation, and rollback procedure.</CardDescription>
          </div>
        </CardHeader>

        <ExecutionGrid>
          {/* Pre-checks */}
          <div>
            <SectionLabel>PRE-CHECKS</SectionLabel>
            {templateData.execution.preChecks.map((check, index) => (
              <ChecklistItem key={index}>
                <ChecklistText>{check}</ChecklistText>
              </ChecklistItem>
            ))}
          </div>

          {/* Steps */}
          <div>
            <SectionLabel>STEPS</SectionLabel>
            {templateData.execution.steps.map((step, index) => (
              <StepItem key={index}>
                <StepNumber>{index + 1}</StepNumber>
                <StepContent>
                  <StepTitle>{step.title}</StepTitle>
                  <StepDescription>{step.description}</StepDescription>
                </StepContent>
              </StepItem>
            ))}
          </div>

          {/* Validation */}
          <div>
            <SectionLabel>VALIDATION</SectionLabel>
            <ValidationList>
              {templateData.execution.validation.map((item, index) => (
                <ValidationItem key={index}>
                  <ValidationText>{item}</ValidationText>
                </ValidationItem>
              ))}
            </ValidationList>
          </div>

          {/* Rollback */}
          <div>
            <SectionLabel>ROLLBACK</SectionLabel>
            {templateData.execution.rollback.map((item, index) => (
              <RollbackItem key={index}>
                <RollbackText>{item}</RollbackText>
              </RollbackItem>
            ))}
          </div>
        </ExecutionGrid>
      </Card>

      {/* Post-implementation Card */}
      <Card>
        <CardHeader>
          <IconChip $hue="yellow"><ClipboardCheckIcon /></IconChip>
          <div>
            <CardTitle>Post-implementation</CardTitle>
            <CardDescription>Closure steps once the change has been implemented.</CardDescription>
          </div>
        </CardHeader>

        <div>
          <SectionLabel>CLOSURE STEPS</SectionLabel>
          <ClosureGrid>
            {templateData.postImplementation.closureSteps.map((step, index) => (
              <ChecklistItem key={index}>
                <CheckCircleIcon />
                <ChecklistText>{step}</ChecklistText>
              </ChecklistItem>
            ))}
          </ClosureGrid>
        </div>
      </Card>

      {/* Workflow State Transitions Card */}
      <Card>
        <CardHeader>
          <IconChip $hue="purple"><ShareIcon /></IconChip>
          <div>
            <CardTitle>Workflow state transitions</CardTitle>
            <CardDescription>States this change moves through and what triggers each move.</CardDescription>
          </div>
        </CardHeader>

        {/* States */}
        <div>
          <SectionLabel>STATES</SectionLabel>
          <StatesRow>
            {templateData.workflow.states.map((state, index) => (
              <span key={state.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <Tag hue={state.hue} size="medium">
                  <span>{state.label}</span>
                </Tag>
                {index < templateData.workflow.states.length - 1 && (
                  <StateArrow>→</StateArrow>
                )}
              </span>
            ))}
          </StatesRow>
        </div>

        {/* Transitions */}
        <div>
          <SectionLabel>TRANSITIONS</SectionLabel>
          <Table style={{ marginTop: '12px' }}>
            <Table.Head>
              <Table.HeaderRow>
                <Table.HeaderCell width="30%">From</Table.HeaderCell>
                <Table.HeaderCell width="30%">To</Table.HeaderCell>
                <Table.HeaderCell width="40%">Trigger</Table.HeaderCell>
              </Table.HeaderRow>
            </Table.Head>
            <Table.Body>
              {templateData.workflow.transitions.map((transition, index) => (
                <Table.Row key={index}>
                  <Table.Cell>
                    <TransitionState>{transition.from}</TransitionState>
                  </Table.Cell>
                  <Table.Cell>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                      <TransitionArrowCell>
                        <ChevronRightIcon />
                      </TransitionArrowCell>
                      <TransitionState>{transition.to}</TransitionState>
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <TransitionTrigger>{transition.trigger}</TransitionTrigger>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
      </Card>
    </PageWrapper>
    </ScrollArea>

      {isEditing && (
        <ActionFooter>
          <Button isBasic onClick={handleCancel} style={{ height: '40px', padding: '8px 16px' }}>
            Cancel
          </Button>
          <Button isPrimary onClick={handleCancel} style={{ height: '40px', padding: '8px 16px' }}>
            Save Changes
          </Button>
        </ActionFooter>
      )}
    </ContentWrapper>
  );
}
