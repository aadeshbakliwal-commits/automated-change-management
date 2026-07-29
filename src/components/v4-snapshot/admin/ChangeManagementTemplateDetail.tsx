import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button, Anchor } from '@zendeskgarden/react-buttons';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Well } from '@zendeskgarden/react-notifications';
import { Tag } from '@zendeskgarden/react-tags';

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

const PageHeaderWithActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
`;

const PageTitleSection = styled.div``;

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
  margin: 0;
`;

const ContentSection = styled.div`
  margin-bottom: 32px;
`;

const ContentCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 24px;
  margin-bottom: 24px;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 16px 0;
  font-weight: 600;
`;

const FieldLabel = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 4px 0;
  font-weight: 600;
`;

const FieldValue = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 16px 0;
  white-space: pre-wrap;
`;

const ListItem = styled.li`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 20px;
  margin-bottom: 8px;
`;

const StyledList = styled.ul`
  margin: 0 0 16px 0;
  padding-left: 24px;
`;

const templateData = {
  id: "CHG-ACCESS-001",
  name: "User Access Provisioning",
  change_type: "Standard",
  category: "Identity and Access Management",
  subcategory: "Application Access",
  request_source: "HR event | employee request | manager request | ticket",
  business_reason: "New hire onboarding / role change / offboarding",
  automation_mode: "AI-assisted",
  impact: {
    service_impact: "Low",
    user_impact: "Single user",
    downtime_expected: false,
    data_risk: "Low",
    urgency: "Medium"
  },
  risk_assessment: {
    overall_risk: "Low",
    risk_factors: [
      "Privileged access requested",
      "Sensitive data exposure risk",
      "External compliance impact"
    ],
    mitigation: [
      "Least-privilege role mapping",
      "Manager approval",
      "System owner approval for privileged apps"
    ]
  },
  approvals: {
    required: ["Manager", "Application owner"],
    optional: ["Security", "Compliance"],
    cab_required: false
  },
  prechecks: [
    "Confirm user identity",
    "Check entitlement policy",
    "Confirm license availability",
    "Verify group/role mapping",
    "Check existing access for conflicts"
  ],
  implementation: {
    steps: [
      "Get the name of the software that we need access",
      "Use Intune integration to provision access provided we get approvals",
      "Provision access in target system",
      "Verify successful propagation",
      "Capture audit evidence"
    ]
  },
  rollback: {
    supported: true,
    steps: [
      "Remove newly granted access",
      "Restore previous access state",
      "Notify requester and owner"
    ]
  },
  validation: [
    "Confirm access is present/removed in target system",
    "Confirm no policy violations",
    "Confirm audit logs are attached"
  ],
  post_implementation: [
    "Update ticket status",
    "Notify stakeholders",
    "Store evidence for audit"
  ],
  sla: {
    target_completion: "15 minutes",
    escalation_threshold: "30 minutes"
  }
};

export default function ChangeManagementTemplateDetail() {
  const navigate = useNavigate();
  const { templateId } = useParams();

  const handleBack = () => {
    // Stay on the version being viewed rather than falling through to the latest release.
    const versionMatch = window.location.pathname.match(/\/(v\d+)/);
    navigate(
      versionMatch
        ? `/${versionMatch[1]}/admin/change-process/templates`
        : '/admin/change-process/templates',
    );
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
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <Anchor onClick={handleBack}>Templates</Anchor>
          <span>{templateData.name}</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeaderWithActions>
        <PageTitleSection>
          <PageTitleRow>
            <PageTitle>{templateData.name}</PageTitle>
            <Tag hue={getChangeTypeColor(templateData.change_type)} size="medium">
              <span>{templateData.change_type}</span>
            </Tag>
          </PageTitleRow>
          <PageDescription>
            {templateData.category} • {templateData.subcategory}
          </PageDescription>
        </PageTitleSection>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button isBasic onClick={handleBack}>
            Back
          </Button>
          <Button isPrimary>
            Edit template
          </Button>
        </div>
      </PageHeaderWithActions>

      <ContentSection>
        <ContentCard>
          <SectionTitle>Template information</SectionTitle>

          <FieldLabel>Template ID</FieldLabel>
          <FieldValue>{templateData.id}</FieldValue>

          <FieldLabel>Request source</FieldLabel>
          <FieldValue>{templateData.request_source}</FieldValue>

          <FieldLabel>Business reason</FieldLabel>
          <FieldValue>{templateData.business_reason}</FieldValue>

          <FieldLabel>Automation mode</FieldLabel>
          <FieldValue>{templateData.automation_mode}</FieldValue>
        </ContentCard>

        <ContentCard>
          <SectionTitle>Impact assessment</SectionTitle>

          <FieldLabel>Service impact</FieldLabel>
          <FieldValue>{templateData.impact.service_impact}</FieldValue>

          <FieldLabel>User impact</FieldLabel>
          <FieldValue>{templateData.impact.user_impact}</FieldValue>

          <FieldLabel>Downtime expected</FieldLabel>
          <FieldValue>{templateData.impact.downtime_expected ? 'Yes' : 'No'}</FieldValue>

          <FieldLabel>Data risk</FieldLabel>
          <FieldValue>
            <Tag hue={getRiskColor(templateData.impact.data_risk)} size="medium">
              <span>{templateData.impact.data_risk}</span>
            </Tag>
          </FieldValue>

          <FieldLabel>Urgency</FieldLabel>
          <FieldValue>{templateData.impact.urgency}</FieldValue>
        </ContentCard>

        <ContentCard>
          <SectionTitle>Risk assessment</SectionTitle>

          <FieldLabel>Overall risk</FieldLabel>
          <FieldValue>
            <Tag hue={getRiskColor(templateData.risk_assessment.overall_risk)} size="medium">
              <span>{templateData.risk_assessment.overall_risk}</span>
            </Tag>
          </FieldValue>

          <FieldLabel>Risk factors</FieldLabel>
          <StyledList>
            {templateData.risk_assessment.risk_factors.map((factor, index) => (
              <ListItem key={index}>{factor}</ListItem>
            ))}
          </StyledList>

          <FieldLabel>Mitigation</FieldLabel>
          <StyledList>
            {templateData.risk_assessment.mitigation.map((item, index) => (
              <ListItem key={index}>{item}</ListItem>
            ))}
          </StyledList>
        </ContentCard>

        <ContentCard>
          <SectionTitle>Approvals</SectionTitle>

          <FieldLabel>Required approvals</FieldLabel>
          <FieldValue>{templateData.approvals.required.join(', ')}</FieldValue>

          <FieldLabel>Optional approvals</FieldLabel>
          <FieldValue>{templateData.approvals.optional.join(', ')}</FieldValue>

          <FieldLabel>CAB required</FieldLabel>
          <FieldValue>{templateData.approvals.cab_required ? 'Yes' : 'No'}</FieldValue>
        </ContentCard>

        <ContentCard>
          <SectionTitle>Pre-checks</SectionTitle>
          <StyledList>
            {templateData.prechecks.map((check, index) => (
              <ListItem key={index}>{check}</ListItem>
            ))}
          </StyledList>
        </ContentCard>

        <ContentCard>
          <SectionTitle>Implementation steps</SectionTitle>
          <StyledList>
            {templateData.implementation.steps.map((step, index) => (
              <ListItem key={index}>{step}</ListItem>
            ))}
          </StyledList>
        </ContentCard>

        <ContentCard>
          <SectionTitle>Rollback procedure</SectionTitle>

          <FieldLabel>Rollback supported</FieldLabel>
          <FieldValue>{templateData.rollback.supported ? 'Yes' : 'No'}</FieldValue>

          <FieldLabel>Rollback steps</FieldLabel>
          <StyledList>
            {templateData.rollback.steps.map((step, index) => (
              <ListItem key={index}>{step}</ListItem>
            ))}
          </StyledList>
        </ContentCard>

        <ContentCard>
          <SectionTitle>Post-implementation</SectionTitle>
          <StyledList>
            {templateData.post_implementation.map((item, index) => (
              <ListItem key={index}>{item}</ListItem>
            ))}
          </StyledList>
        </ContentCard>

        <ContentCard>
          <SectionTitle>SLA</SectionTitle>

          <FieldLabel>Target completion</FieldLabel>
          <FieldValue>{templateData.sla.target_completion}</FieldValue>

          <FieldLabel>Escalation threshold</FieldLabel>
          <FieldValue>{templateData.sla.escalation_threshold}</FieldValue>
        </ContentCard>
      </ContentSection>
    </PageWrapper>
  );
}
