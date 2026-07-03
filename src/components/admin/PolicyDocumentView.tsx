import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import {
  ThemeProvider,
  XXL,
  PALETTE,
  Button,
  IconButton,
  Breadcrumb,
  Tag,
} from '@zendesk-ui/react-components';
import FileDocumentIcon from '@zendesk-ui/assets/icons/20px/file-document-stroke.svg?react';
// No Flora equivalent yet — Garden fallback (per flora-check).
import ArrowLeftIcon from '@zendeskgarden/svg-icons/src/16/arrow-left-stroke.svg?react';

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

const PageHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const TitleIconWrap = styled.div`
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${PALETTE.blue[100]};
  border-radius: 4px;
  flex-shrink: 0;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const DocumentCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  padding: 32px 40px;
`;

const DocumentInner = styled.div`
  background: ${PALETTE.grey[100]};
  border-radius: 4px;
  padding: 40px;
  white-space: pre-wrap;
  font-family: ${({ theme }) =>
    (theme as { fonts?: { mono?: string } }).fonts?.mono || 'ui-monospace, SFMono-Regular, Menlo, monospace'};
  font-size: 14px;
  line-height: 22px;
  color: ${PALETTE.grey[900]};
`;

const DEFAULT_POLICY_FILENAME = 'change-management-policy-v1.pdf';

const POLICY_BODY = `Change Management Policy — Version 1.0

1. Purpose
This policy establishes a risk-based approach for managing technology changes
across all production services. It defines change types, approval workflows,
and documentation standards required before any change is deployed.

2. Change Types
- Standard changes follow pre-approved procedures for routine activities.
- Normal changes require formal CAB review for production impacts.
- Emergency changes use an expedited approval path for critical incidents.

3. Documentation Requirements
All changes must document business impact, technical risk, and rollback
procedures. CAB meetings occur weekly on Wednesdays, with submissions due
48 hours prior. Standard maintenance windows are Tuesday–Thursday evenings
and weekend nights.

4. Change Freeze Periods
Change freeze periods include Q4 holidays, end-of-quarter blackouts, and
major product launch windows. Only Emergency changes are permitted during
freeze periods, and they require executive sign-off.

5. Roles & Responsibilities
Change requesters, implementers, CAB members, and approvers each have
defined responsibilities outlined in the accompanying playbooks.`;

interface PolicyDocumentViewProps {
  versionId?: string;
}

export default function PolicyDocumentView(props: PolicyDocumentViewProps = {}) {
  return (
    <ThemeProvider>
      <PolicyDocumentViewContent {...props} />
    </ThemeProvider>
  );
}

function PolicyDocumentViewContent({ versionId: versionIdProp }: PolicyDocumentViewProps = {}) {
  const params = useParams();
  const navigate = useNavigate();
  const versionId = versionIdProp ?? params.versionId;

  const filename = versionId
    ? `change-management-policy-v${versionId}.pdf`
    : DEFAULT_POLICY_FILENAME;

  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb>
          <span>IT Service Management</span>
          <span>Change management</span>
          <span>Change policy</span>
          <span>Document</span>
        </Breadcrumb>
      </BreadcrumbSection>

      <PageHeader>
        <TitleRow>
          <IconButton
            aria-label="Back"
            isBasic
            isPill={false}
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon />
          </IconButton>
          <TitleIconWrap>
            <FileDocumentIcon style={{ width: 20, height: 20, color: PALETTE.blue[600] }} />
          </TitleIconWrap>
          <PageTitle>{filename}</PageTitle>
          {versionId && (
            <Tag hue="grey">
              <span>Version {versionId}</span>
            </Tag>
          )}
        </TitleRow>
        <Button isPrimary>Download policy</Button>
      </PageHeader>

      <DocumentCard>
        <DocumentInner>{POLICY_BODY}</DocumentInner>
      </DocumentCard>
    </PageWrapper>
  );
}
