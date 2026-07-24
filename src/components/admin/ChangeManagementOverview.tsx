import { useState } from 'react';
import styled from 'styled-components';
import {
  ThemeProvider,
  XXL,
  LG,
  MD,
  SM,
  PALETTE,
  getColor,
  Breadcrumb,
  Tag,
  Anchor,
  Button,
  Field,
  Checkbox,
  Modal,
  Tiles,
} from '@zendesk-ui/react-components';
import NewWindowIcon from '@zendesk-ui/assets/icons/20px/external-link-fill.svg?react';
import { PiMicrosoftOutlookLogoFill } from 'react-icons/pi';
// No Flora equivalent yet — Garden fallback (per flora-check).
import GithubIcon from '@zendeskgarden/svg-icons/src/16/github-stroke.svg?react';
import ClipboardIcon from '@zendeskgarden/svg-icons/src/16/clipboard-check-stroke.svg?react';
import CheckCircleIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';
import WarningIcon from '@zendeskgarden/svg-icons/src/16/alert-warning-fill.svg?react';
import GoogleCalendarIcon from '../../icons/google-calendar.svg?react';
const PageWrapper = styled.div`
  padding: 32px 40px;
  /* Content width 1280px plus the left/right 40px gutters. */
  max-width: 1360px;
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const TitleRow = styled.div`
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
`;

const LearnLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 6px;

  svg {
    width: 14px;
    height: 14px;
  }
`;

const ToggleSection = styled.div`
  margin-top: 32px;
`;

const OverviewRoot = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100%;
`;

const ActionFooter = styled.div`
  position: sticky;
  bottom: 0;
  margin-top: auto;
  padding: 20px 0;
  background-color: ${PALETTE.white};
  border-top: 1px solid ${PALETTE.grey[300]};
  z-index: 10;
`;

// Constrains the footer actions to the same column width as the page content
// above, so they align to the content's right edge (not the screen's).
const ActionFooterInner = styled.div`
  max-width: 1360px;
  padding: 0 40px;
  box-sizing: border-box;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
`;

const Section = styled.div`
  margin-top: 40px;
`;

const SectionTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const SectionSubtitle = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
  max-width: 680px;
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
  gap: 16px;
`;

const ActionFlowGrid = styled(CardGrid)`
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 16px;
`;

const StatusCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
`;

// Status pill: an icon-led tag with a light background and a strong (saturated)
// text/icon color — the inverse of the solid playbook-status tags.
const StatusLabel = styled.div<{ $action?: boolean }>`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 6px;
  padding: 2px 10px 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  line-height: 20px;
  font-weight: 600;
  background: ${props => (props.$action ? PALETTE.orange[100] : PALETTE.green[100])};
  color: ${props => (props.$action ? PALETTE.orange[700] : PALETTE.green[700])};

  svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }
`;

const StatusTitle = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const StatusDesc = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const StatusLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: auto;
  padding-top: 8px;
  font-size: 14px;

  svg {
    width: 14px;
    height: 14px;
  }
`;

const FlowCard = styled.button.attrs({ type: 'button' })`
  appearance: none;
  font: inherit;
  text-align: left;
  width: 100%;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  transition: border-color 0.25s ease-in-out, box-shadow 0.1s ease-in-out,
    background-color 0.25s ease-in-out;

  &:hover {
    border-color: ${props => getColor({ theme: props.theme, variable: 'border.primaryEmphasis' })};
    background-color: ${props =>
      getColor({ theme: props.theme, variable: 'background.primaryEmphasis', transparency: props.theme.opacity[100] })};
  }

  &:focus-visible {
    outline: none;
    border-color: ${props => getColor({ theme: props.theme, variable: 'border.primaryEmphasis' })};
    box-shadow: 0 0 0 3px
      ${props => getColor({ theme: props.theme, variable: 'border.primaryEmphasis', transparency: props.theme.opacity[300] })};
  }
`;

const FlowIconChip = styled.div<{ $bg: string; $color: string }>`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: ${props => props.$bg};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;

  svg {
    width: 18px;
    height: 18px;
    color: ${props => props.$color};
  }
`;

const FlowTitle = styled(MD)`
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  margin: 0;
`;

const FlowDesc = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const CalendarModalDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 20px;
`;

const CalendarTiles = styled(Tiles)`
  && {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
`;

const CONFIG_CARDS = [
  {
    title: 'Policy published',
    description: 'Your change management policy is live and enforced.',
    link: 'Add new policy',
    action: false,
  },
  {
    title: '3 playbooks ready',
    description: 'Standard, Normal, and Emergency change playbooks are active.',
    link: 'Create new playbook',
    action: false,
  },
  {
    title: 'Calendar configured',
    description: 'Automatically push change schedules to your calendar for team visibility.',
    link: 'Configure calendar',
    action: false,
    opensCalendarModal: true,
  },
  {
    title: 'CAB groups',
    description: '9 reviewers across 3 groups are assigned to approve changes.',
    link: 'Manage CAB groups',
    action: true,
  },
];

const FLOW_CARDS = [
  {
    Icon: GithubIcon,
    chip: PALETTE.grey[100],
    iconColor: PALETTE.grey[700],
    title: 'Sync changes from GitHub',
    description: 'Import deployments and PR merges based on the schedule you set.',
  },
  {
    Icon: ClipboardIcon,
    chip: PALETTE.green[100],
    iconColor: PALETTE.green[700],
    title: 'Sync tickets from Jira',
    description: 'Connect Jira issues so every change ties back to a tracked ticket.',
  },
];

const RESOURCES = [
  { title: 'How to write a policy', description: 'Article · 5 min read' },
  { title: 'Create your first playbook', description: 'Video · 2 min' },
  { title: 'Change management guide', description: 'Guide · 12 min read' },
];

export default function ChangeManagementOverview() {
  const [savedActive, setSavedActive] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [selectedCalendar, setSelectedCalendar] = useState('');
  const hasChanges = isActive !== savedActive;

  const closeCalendarModal = () => {
    setIsCalendarModalOpen(false);
    setSelectedCalendar('');
  };

  return (
    <ThemeProvider>
      <OverviewRoot>
      <PageWrapper>
        <BreadcrumbSection>
          <Breadcrumb>
            <span>IT Service Management</span>
            <span>Change management</span>
            <span>Overview</span>
          </Breadcrumb>
        </BreadcrumbSection>

        <TitleRow>
          <PageTitle>Change management</PageTitle>
          <Tag hue={savedActive ? 'green' : undefined} size="medium">
            <span>{savedActive ? 'Active' : 'Inactive'}</span>
          </Tag>
        </TitleRow>

        <PageDescription>
          Review, track, and approve changes across your services so your team knows what is
          changing, who approved it, and when it goes live.
        </PageDescription>

        <LearnLink href="#" onClick={(e) => e.preventDefault()}>
          Learn about change management
          <NewWindowIcon />
        </LearnLink>

        <ToggleSection>
          <Field>
            <Checkbox checked={isActive} onChange={(e) => setIsActive(e.target.checked)}>
              <Field.Label>Turn on change management</Field.Label>
              <Field.Hint>Your configuration is saved. You can turn it back on anytime.</Field.Hint>
            </Checkbox>
          </Field>
        </ToggleSection>

        {savedActive && (
          <>
            <Section>
              <SectionTitle>Configuration status</SectionTitle>
              <SectionSubtitle>
                This is a snapshot of your settings. Select a card to take the next step.
              </SectionSubtitle>
              <CardGrid>
                {CONFIG_CARDS.map(card => (
                  <StatusCard key={card.title}>
                    <StatusLabel $action={card.action}>
                      {card.action ? <WarningIcon /> : <CheckCircleIcon />}
                      {card.action ? 'Action needed' : 'Completed'}
                    </StatusLabel>
                    <StatusTitle>{card.title}</StatusTitle>
                    <StatusDesc>{card.description}</StatusDesc>
                    <StatusLink
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        if (card.opensCalendarModal) {
                          setIsCalendarModalOpen(true);
                        }
                      }}
                    >
                      {card.link}
                    </StatusLink>
                  </StatusCard>
                ))}
              </CardGrid>
            </Section>

            <Section>
              <SectionTitle>Action flow templates</SectionTitle>
              <SectionSubtitle>
                Keep your change records up-to-date using prebuilt action flow templates.
              </SectionSubtitle>
              <LearnLink href="#" onClick={(e) => e.preventDefault()}>
                Learn about action flows
                <NewWindowIcon />
              </LearnLink>
              <ActionFlowGrid>
                {FLOW_CARDS.map(card => (
                  <FlowCard key={card.title}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, width: '100%' }}>
                      <FlowIconChip $bg={card.chip} $color={card.iconColor}>
                        <card.Icon />
                      </FlowIconChip>
                      <NewWindowIcon style={{ width: 16, height: 16, color: PALETTE.grey[600], flexShrink: 0 }} />
                    </div>
                    <FlowTitle>{card.title}</FlowTitle>
                    <FlowDesc>{card.description}</FlowDesc>
                  </FlowCard>
                ))}
              </ActionFlowGrid>
            </Section>

            <Section>
              <SectionTitle>Resources</SectionTitle>
              <SectionSubtitle>
                Guides and tutorials to help your team get started with change management.
              </SectionSubtitle>
              <CardGrid>
                {RESOURCES.map(resource => (
                  <FlowCard key={resource.title}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, width: '100%' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                        <FlowTitle>{resource.title}</FlowTitle>
                        <FlowDesc>{resource.description}</FlowDesc>
                      </div>
                      <NewWindowIcon style={{ width: 16, height: 16, color: PALETTE.grey[600], flexShrink: 0 }} />
                    </div>
                  </FlowCard>
                ))}
              </CardGrid>
            </Section>
          </>
        )}
      </PageWrapper>

      {hasChanges && (
        <ActionFooter>
          <ActionFooterInner>
            <Button isBasic onClick={() => setIsActive(savedActive)}>
              Cancel
            </Button>
            <Button isPrimary onClick={() => setSavedActive(isActive)}>
              Save
            </Button>
          </ActionFooterInner>
        </ActionFooter>
      )}

      {isCalendarModalOpen && (
        <Modal onClose={closeCalendarModal}>
          <Modal.Header>Sync calendar</Modal.Header>
          <Modal.Body>
            <CalendarModalDescription>
              Select a calendar to sync with change management.
            </CalendarModalDescription>
            <CalendarTiles
              isCentered
              name="calendar-provider"
              value={selectedCalendar}
              onChange={(event) => setSelectedCalendar(event.target.value)}
            >
              <Tiles.Tile value="google-calendar">
                <Tiles.Icon>
                  <GoogleCalendarIcon aria-hidden="true" />
                </Tiles.Icon>
                <Tiles.Label>Google Calendar</Tiles.Label>
              </Tiles.Tile>
              <Tiles.Tile value="outlook">
                <Tiles.Icon>
                  <PiMicrosoftOutlookLogoFill aria-hidden="true" />
                </Tiles.Icon>
                <Tiles.Label>Outlook</Tiles.Label>
              </Tiles.Tile>
            </CalendarTiles>
          </Modal.Body>
          <Modal.Close aria-label="Close modal" />
        </Modal>
      )}
      </OverviewRoot>
    </ThemeProvider>
  );
}
