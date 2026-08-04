import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '@zendeskgarden/react-buttons';
import { XXL, LG, MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { versions } from '../versions';

const Container = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 48px 24px;
`;

const Content = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 48px;
  text-align: center;
`;

const VersionGrid = styled.div`
  display: grid;
  gap: 24px;
`;

const VersionCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
`;

const VersionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
`;

const VersionInfo = styled.div`
  flex: 1;
`;

// The latest release's channels read as one set of choices, so they sit on a
// row rather than stacking down the corner of the card.
const VersionActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
`;

const VersionLink = styled(Link)`
  text-decoration: none;
`;

const VersionBadge = styled.div<{ isLatest?: boolean }>`
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  background: ${props => props.isLatest ? PALETTE.blue[600] : PALETTE.grey[300]};
  color: ${props => props.isLatest ? 'white' : PALETTE.grey[700]};
  font-size: 12px;
  font-weight: 600;
  margin-left: 12px;
  text-transform: capitalize;
`;

const ChangesList = styled.ul`
  margin: 24px 0;
  padding-left: 24px;
`;

const ChangeItem = styled.li`
  margin-bottom: 8px;
  color: ${PALETTE.grey[700]};
`;

export default function VersionShowcase() {
  return (
    <Container>
      <Content>
        <Header>
          <XXL style={{ marginBottom: 12 }}>Change Management Prototype</XXL>
          <MD style={{ color: PALETTE.grey[600] }}>
            Explore different iterations and see how the design has evolved
          </MD>
        </Header>

        <VersionGrid>
          {versions.map(version => (
            <VersionCard key={version.id}>
              <VersionHeader>
                <VersionInfo>
                  <div>
                    {/* The latest release ships in three channels, so the card
                        is named after the version and the buttons pick one. */}
                    <LG isBold style={{ display: 'inline' }}>
                      Version {version.version}
                    </LG>
                    {version.isLatest && <VersionBadge isLatest>latest</VersionBadge>}
                  </div>
                  <SM style={{ color: PALETTE.grey[600], marginTop: 4 }}>
                    {new Date(version.date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </SM>
                </VersionInfo>
                <VersionActions>
                  <VersionLink to={`/${version.id}`}>
                    <Button isPrimary isStretched>
                      {version.isLatest ? 'GA' : 'View version'}
                    </Button>
                  </VersionLink>
                  {version.isLatest && (
                    <>
                      <VersionLink to="/eap">
                        <Button isStretched>EAP</Button>
                      </VersionLink>
                      <VersionLink to="/vision">
                        <Button isStretched>Vision</Button>
                      </VersionLink>
                    </>
                  )}
                </VersionActions>
              </VersionHeader>

              <MD isBold style={{ marginBottom: 12 }}>{version.title}</MD>
              <SM style={{ color: PALETTE.grey[600], marginBottom: 16 }}>
                {version.description}
              </SM>

              <MD isBold style={{ marginBottom: 8 }}>Changes in this version:</MD>
              <ChangesList>
                {version.changes.map((change, index) => (
                  <ChangeItem key={index}>
                    <SM>{change}</SM>
                  </ChangeItem>
                ))}
              </ChangesList>
            </VersionCard>
          ))}
        </VersionGrid>
      </Content>
    </Container>
  );
}
