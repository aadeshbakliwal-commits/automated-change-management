import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Anchor } from '@zendeskgarden/react-buttons';

const Container = styled.div`
  padding: 16px;
  background: white;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  margin-bottom: 16px;
`;

const Header = styled.div`
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 16px;
  color: ${PALETTE.grey[800]};
`;

const LinkList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const LinkItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 4px;
  background: ${PALETTE.grey[100]};
`;

const LinkLabel = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  margin-bottom: 4px;
`;

const LinkContent = styled.div`
  flex: 1;
`;

// Placeholder external links
const LINKS = [
  { label: 'GitHub PR', url: 'https://github.com/example/repo/pull/1234', title: 'feat: Add new auth endpoint' },
  { label: 'Jenkins Build', url: 'https://jenkins.example.com/job/deploy/456', title: 'Build #456' },
  { label: 'Deployment Plan', url: 'https://docs.example.com/deployment-123', title: 'Q2 Auth Service Upgrade' },
  { label: 'Runbook', url: 'https://wiki.example.com/runbooks/auth-deploy', title: 'Auth Service Deployment Runbook' }
];

export default function TechnicalContextLinks() {
  return (
    <Container>
      <Header>Related Links</Header>
      <LinkList>
        {LINKS.map(link => (
          <LinkItem key={link.url}>
            <LinkContent>
              <LinkLabel>{link.label}</LinkLabel>
              <Anchor href={link.url} target="_blank" isExternal>
                {link.title}
              </Anchor>
            </LinkContent>
          </LinkItem>
        ))}
      </LinkList>
    </Container>
  );
}
