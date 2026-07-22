import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Field, Label, Textarea } from '@zendeskgarden/react-forms';
import { Accordion } from '@zendeskgarden/react-accordions';

const Container = styled.div`
  padding: 16px;
  background: white;
`;

const Header = styled.div`
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 16px;
  color: ${PALETTE.grey[800]};
`;

const Section = styled.div`
  margin-bottom: 24px;
`;

const SectionTitle = styled.div`
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 8px;
  color: ${PALETTE.grey[700]};
`;

const ContentBox = styled.div`
  padding: 12px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  background: ${PALETTE.grey[100]};
  font-size: 14px;
  color: ${PALETTE.grey[800]};
  min-height: 80px;
`;

export default function ChangeTechnicalDetails() {
  return (
    <Container>
      <Header>Technical Details</Header>

      <Section>
        <SectionTitle>Impacted assets</SectionTitle>
        <ContentBox>
          API Gateway, Authentication Service, Load Balancer
        </ContentBox>
      </Section>

      <Section>
        <SectionTitle>Impact Assessment</SectionTitle>
        <ContentBox>
          <strong>Affected Systems:</strong> API Gateway, Authentication Service
          <br /><br />
          <strong>Expected Downtime:</strong> None (rolling deployment)
          <br /><br />
          <strong>User Impact:</strong> No visible impact expected. Backend changes only.
          <br /><br />
          <strong>Rollout Strategy:</strong> Deploy to 10% of users initially, monitor for 2 hours, then full deployment
        </ContentBox>
      </Section>

      <Section>
        <SectionTitle>Backout Plan</SectionTitle>
        <ContentBox>
          <strong>Rollback Procedure:</strong>
          <br />
          1. Revert deployment via Jenkins pipeline (job: api-gateway-rollback)
          <br />
          2. Database changes are backward compatible - no DB rollback needed
          <br />
          3. Clear Redis cache on all nodes
          <br /><br />
          <strong>Estimated Rollback Time:</strong> 15 minutes
          <br /><br />
          <strong>Rollback Testing:</strong> Verified in staging on 2026-05-10
        </ContentBox>
      </Section>
    </Container>
  );
}
