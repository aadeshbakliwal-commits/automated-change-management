import { IconButton, Anchor } from '@zendeskgarden/react-buttons';
import { Tag } from '@zendeskgarden/react-tags';
import { Avatar } from '@zendeskgarden/react-avatars';
import { Textarea } from '@zendeskgarden/react-forms';
import { Accordion } from '@zendeskgarden/react-accordions';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import NewWindowIcon from '@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import FilterIcon from '@zendeskgarden/svg-icons/src/16/filter-stroke.svg?react';
import ReloadIcon from '@zendeskgarden/svg-icons/src/16/reload-stroke.svg?react';
import UserIcon from '@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react';

const Container = styled.div`
  background: white;
  border-left: 1px solid #d8dcde;
  width: 360px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const Section = styled.div`
  background: white;
  padding: 0 0 16px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px 14px 12px;
  height: 60px;
`;

const UserInfo = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const UserName = styled.h3`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #293239;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 4px;
`;

const InfoRow = styled.div`
  display: flex;
  gap: 16px;
  padding: 6px 20px;
  font-size: 14px;
`;

const InfoLabel = styled.div`
  color: #5c6970;
  width: 92px;
  flex-shrink: 0;
`;

const InfoValue = styled.div`
  color: #293239;

  &.link {
    color: #1f73b7;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const TagsRow = styled.div`
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
`;

const Divider = styled.div`
  height: 1px;
  background: #e8eaec;
`;

const AccordionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px 14px 12px;
  font-size: 16px;
  font-weight: 600;
  color: #293239;
`;

const RiskGauge = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 20px;
  gap: 12px;
`;

const ScoreCircle = styled.div<{ score: number }>`
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  background: ${props =>
    props.score >= 70 ? PALETTE.red[100] :
    props.score >= 40 ? PALETTE.yellow[100] :
    PALETTE.green[100]};
  color: ${props =>
    props.score >= 70 ? PALETTE.red[700] :
    props.score >= 40 ? PALETTE.yellow[700] :
    PALETTE.green[700]};
  border: 4px solid ${props =>
    props.score >= 70 ? PALETTE.red[400] :
    props.score >= 40 ? PALETTE.yellow[400] :
    PALETTE.green[400]};
`;

const RiskLabel = styled.div<{ score: number }>`
  font-weight: 600;
  font-size: 14px;
  color: ${props =>
    props.score >= 70 ? PALETTE.red[700] :
    props.score >= 40 ? PALETTE.yellow[700] :
    PALETTE.green[700]};
`;

const RiskDescription = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  text-align: center;
`;

const LinkList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 20px 16px;
`;

const LinkItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const LinkLabel = styled.div`
  font-size: 11px;
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  font-weight: 600;
`;

export default function CustomerContext() {
  const riskScore = 35;

  const getRiskLevel = (score: number) => {
    if (score >= 70) return 'High Risk';
    if (score >= 40) return 'Medium Risk';
    return 'Low Risk';
  };

  return (
    <Container>
      <Section>
        <Header>
          <UserInfo>
            <UserName>Risk Assessment</UserName>
          </UserInfo>
        </Header>

        <RiskGauge>
          <ScoreCircle score={riskScore}>{riskScore}</ScoreCircle>
          <RiskLabel score={riskScore}>{getRiskLevel(riskScore)}</RiskLabel>
          <RiskDescription>
            Based on system criticality, change scope, and timing
          </RiskDescription>
        </RiskGauge>
      </Section>

      <Divider />

      <Section>
        <AccordionHeader>Related Links</AccordionHeader>
        <LinkList>
          <LinkItem>
            <LinkLabel>GitHub PR</LinkLabel>
            <Anchor href="https://github.com/example/repo/pull/1234" target="_blank" isExternal>
              feat: Add new auth endpoint
            </Anchor>
          </LinkItem>
          <LinkItem>
            <LinkLabel>Jenkins Build</LinkLabel>
            <Anchor href="https://jenkins.example.com/job/deploy/456" target="_blank" isExternal>
              Build #456
            </Anchor>
          </LinkItem>
          <LinkItem>
            <LinkLabel>Deployment Plan</LinkLabel>
            <Anchor href="https://docs.example.com/deployment-123" target="_blank" isExternal>
              Q2 Auth Service Upgrade
            </Anchor>
          </LinkItem>
          <LinkItem>
            <LinkLabel>Runbook</LinkLabel>
            <Anchor href="https://wiki.example.com/runbooks/auth-deploy" target="_blank" isExternal>
              Auth Service Deployment
            </Anchor>
          </LinkItem>
        </LinkList>
      </Section>

      <Divider />

      <Accordion level={3} isExpandable>
        <Accordion.Section>
          <Accordion.Header>
            <AccordionHeader>
              <span>Conversation</span>
              <Tag size="small">
                <span>3</span>
              </Tag>
            </AccordionHeader>
          </Accordion.Header>
          <Accordion.Panel>
            <div style={{ padding: '0 20px 16px' }}>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Avatar size="extrasmall" backgroundColor="grey">
                    <UserIcon aria-hidden="true" />
                  </Avatar>
                  <strong style={{ fontSize: '13px' }}>Alice Chen</strong>
                  <span style={{ fontSize: '12px', color: '#5c6970' }}>2h ago</span>
                </div>
                <div style={{ fontSize: '13px', marginLeft: '32px' }}>
                  Started working on the database migration. Should be ready for review tomorrow.
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Avatar size="extrasmall" backgroundColor="grey">
                    <UserIcon aria-hidden="true" />
                  </Avatar>
                  <strong style={{ fontSize: '13px' }}>Bob Smith</strong>
                  <span style={{ fontSize: '12px', color: '#5c6970' }}>1h ago</span>
                </div>
                <div style={{ fontSize: '13px', marginLeft: '32px' }}>
                  Security scan passed. Approval from security team is granted.
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Avatar size="extrasmall" backgroundColor="grey">
                    <UserIcon aria-hidden="true" />
                  </Avatar>
                  <strong style={{ fontSize: '13px' }}>Carol Davis</strong>
                  <span style={{ fontSize: '12px', color: '#5c6970' }}>30m ago</span>
                </div>
                <div style={{ fontSize: '13px', marginLeft: '32px' }}>
                  Confirmed staging environment is ready for deployment testing.
                </div>
              </div>
            </div>
          </Accordion.Panel>
        </Accordion.Section>
      </Accordion>
    </Container>
  );
}
