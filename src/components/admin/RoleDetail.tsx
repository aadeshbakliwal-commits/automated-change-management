import { useState } from 'react';
import styled from 'styled-components';
import {
  XXL,
  LG,
  MD,
  SM,
  PALETTE,
  Anchor,
  Breadcrumb,
  Field,
  Radio,
  Checkbox,
  Tag,
  Button,
} from '@zendesk-ui/react-components';

const RadioLabel = Field.Label;

// ── Layout ─────────────────────────────────────────────────────────────────

const Root = styled.div`
  display: flex;
  height: 100%;
  overflow: hidden;
  background: ${PALETTE.white};
`;

const MainScroll = styled.div`
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  height: 100%;
`;

const PageWrapper = styled.div`
  padding: 32px 40px;
  max-width: 880px;
`;

const StickySidebar = styled.div`
  width: 300px;
  flex-shrink: 0;
  border-left: 1px solid ${PALETTE.grey[200]};
  height: 100%;
  overflow-y: auto;
  padding: 32px 0;
  box-sizing: border-box;
`;

// ── Breadcrumb ──────────────────────────────────────────────────────────────

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;
  span { color: ${PALETTE.grey[700]}; }
`;

// ── Page header ─────────────────────────────────────────────────────────────

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 4px 0;
`;

const LearnLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  margin-bottom: 40px;
`;

const ActionsRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 32px;
`;

// ── Permission section ───────────────────────────────────────────────────────

const Section = styled.section`
  margin-bottom: 40px;
`;

const SectionTitle = styled(LG).attrs({ tag: 'h2' })`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const SectionDescription = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 20px 0;
`;

const PermissionGroup = styled.div`
  margin-bottom: 24px;
`;

const GroupTitle = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 2px 0;
`;

const GroupDescription = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 12px 0;
`;

const RadioRow = styled(Field)`
  margin-bottom: 8px;
`;

const HintText = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 2px 0 0 24px;
  display: block;
`;

const CheckRow = styled(Field)`
  margin-bottom: 8px;
`;

// ── Sidebar ──────────────────────────────────────────────────────────────────

const SidebarInner = styled.div`
  padding: 0 32px;
`;

const SidebarTitle = styled(LG)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px 0;
`;

const SidebarDescription = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 0 0 20px 0;
  line-height: 1.5;
`;

const MemberTableHeader = styled(SM)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  padding: 8px 0;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  display: block;
`;

const MemberRow = styled.div`
  padding: 11px 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

// ── Data ─────────────────────────────────────────────────────────────────────

const teamMembers = [
  'Abbe Cohen', 'Aleksandra Banasiak', 'Alexa Stahl', 'Alexandrine Allard',
  'Allison Shaw', 'Amy Derosier', 'Ana Franco', 'Andrii Lytvynko',
  'Anish Maharjan', 'Anna Lee Anda', 'aravi-sulekha@zendesk.com',
  'Audrey Quek', 'Audrey1', 'Bazyli Brzóska', 'Bea', 'Ben Mitchell',
  'Bethany Beech', 'Bill DeRouchey', 'Brandon Perry', 'Burcak Okcu',
  'Carlos Mendez', 'Christine Lee', 'Dana White', 'David Kim',
  'Elena Sokolova', 'Emily Clark', 'Evan Hughes', 'Fatima Al-Rashid',
  'Felix Wagner', 'Gabriel Santos', 'Hannah Brown', 'Hiro Tanaka',
  'Igor Petrov', 'Ingrid Nilsson', 'Isabel Ferreira', 'Jake Morrison',
  'James O\'Brien', 'Jana Novak', 'Jason Park', 'Jennifer Wu',
  'Jonas Weber', 'Jonathan Reed', 'Julia Becker', 'Kai Anderson',
  'Karen Thompson', 'Katarzyna Kowalski', 'Kevin Nguyen', 'Laura Martinez',
  'Lena Schmidt', 'Leo Chen', 'Liam Wilson', 'Linh Tran',
  'Lucas Oliveira', 'Madeleine Dubois', 'Marco Rossi', 'Maria Garcia',
  'Markus Müller', 'Martin Johansson', 'Maya Patel', 'Michael Torres',
  'Mia Andersen', 'Milan Kovač', 'Mohammed Al-Farsi', 'Nadia Okonkwo',
  'Nathan Scott', 'Nicole Hoffman', 'Niels Christensen', 'Olga Ivanova',
  'Oliver Clarke', 'Pablo Rodriguez', 'Patricia Lim', 'Paul Nguyen',
  'Petra Novotná', 'Philippe Moreau', 'Priya Sharma', 'Rachel Green',
  'Rafael Costa', 'Ravi Kumar', 'Rebecca Adams', 'Ricardo Gomez',
  'Rob Simmons', 'Robert Jensen', 'Romain Lefevre', 'Rosa Hernandez',
  'Ryan Mitchell', 'Sabrina Müller', 'Sam Taylor', 'Sandra Fischer',
  'Sarah O\'Connor', 'Sebastian Koch', 'Selin Yilmaz', 'Sofia Lindqvist',
  'Stefan Bauer', 'Stephanie Morin', 'Sun Li', 'Takeshi Yamamoto',
  'Tamara Popescu', 'Tanja Eriksen', 'Thomas Bernard', 'Tomas Novak',
  'Tyler Brooks', 'Uma Krishnan', 'Valentina Russo', 'Victor Almeida',
  'Victoria Zhang', 'Wei Zhang', 'Wendy Collins', 'Xavier Dupont',
  'Yuki Nakamura', 'Zara Ahmed', 'Zoe Martin',
];

// ── Component ────────────────────────────────────────────────────────────────

export default function RoleDetail() {
  const [assetConfig, setAssetConfig] = useState('no-access');
  const [assetRecords, setAssetRecords] = useState('no-access');
  const [actionFlows, setActionFlows] = useState('no-access');
  const [changeMgmt, setChangeMgmt] = useState('view-only');
  const [runPlaybookAutomation, setRunPlaybookAutomation] = useState('run-flows');
  const [approveAiFlows, setApproveAiFlows] = useState('approve');
  const [skipImplementationForStandard, setSkipImplementationForStandard] = useState(false);

  const [profileFields, setProfileFields] = useState({
    profileName: true,
    alias: true,
    photo: true,
    additionalContacts: true,
    signature: true,
    forwardingNumbers: true,
  });
  const toggleProfile = (key: keyof typeof profileFields) =>
    setProfileFields(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <Root>
      <MainScroll>
        <PageWrapper>

          {/* Breadcrumb */}
          <BreadcrumbSection>
            <Breadcrumb>
              <span>People</span>
              <span>Team</span>
              <Anchor href="#">Roles</Anchor>
              <span>Admin</span>
            </Breadcrumb>
          </BreadcrumbSection>

          {/* Page title + Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
            <div>
              <TitleRow>
                <PageTitle>Admin</PageTitle>
                <Tag hue="grey" isPill={false}>System</Tag>
              </TitleRow>
              <PageDescription>This system role can't be edited or deleted.</PageDescription>
              <LearnLink href="#" isExternal>Learn about role permissions</LearnLink>
            </div>
            <Button isBasic>Actions</Button>
          </div>

          {/* ── IT asset permissions ── */}
          <Section>
            <SectionTitle>IT asset permissions</SectionTitle>
            <SectionDescription>Set permissions for admin, agents, and custom roles.</SectionDescription>
            <Anchor href="#" style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 24 }} isExternal>
              Learn about setting access
            </Anchor>

            <PermissionGroup>
              <GroupTitle>Manage asset configuration in Admin Center</GroupTitle>
              <GroupDescription>Give access to asset types, asset fields, type fields, and locations.</GroupDescription>
              <RadioRow>
                <Radio name="asset-config" value="no-access" checked={assetConfig === 'no-access'} onChange={() => setAssetConfig('no-access')}>
                  <RadioLabel>No access</RadioLabel>
                </Radio>
              </RadioRow>
              <RadioRow>
                <Radio name="asset-config" value="view-create-edit-delete" checked={assetConfig === 'view-create-edit-delete'} onChange={() => setAssetConfig('view-create-edit-delete')}>
                  <RadioLabel>View, create, edit, and delete</RadioLabel>
                </Radio>
              </RadioRow>
            </PermissionGroup>

            <PermissionGroup>
              <GroupTitle>Manage asset records</GroupTitle>
              <GroupDescription>Give access to asset records, status, and assigning assets in tickets.</GroupDescription>
              <RadioRow>
                <Radio name="asset-records" value="no-access" checked={assetRecords === 'no-access'} onChange={() => setAssetRecords('no-access')}>
                  <RadioLabel>No access</RadioLabel>
                </Radio>
              </RadioRow>
              <RadioRow>
                <Radio name="asset-records" value="view-only" checked={assetRecords === 'view-only'} onChange={() => setAssetRecords('view-only')}>
                  <RadioLabel>View only</RadioLabel>
                </Radio>
                <HintText>View asset records and asset data in tickets.</HintText>
              </RadioRow>
              <RadioRow>
                <Radio name="asset-records" value="update-status" checked={assetRecords === 'update-status'} onChange={() => setAssetRecords('update-status')}>
                  <RadioLabel>Update asset status and assign assets in tickets</RadioLabel>
                </Radio>
              </RadioRow>
              <RadioRow>
                <Radio name="asset-records" value="create-edit-delete" checked={assetRecords === 'create-edit-delete'} onChange={() => setAssetRecords('create-edit-delete')}>
                  <RadioLabel>Create, edit, and delete asset records, and assign assets</RadioLabel>
                </Radio>
                <HintText>Make changes to asset records and assign assets in tickets.</HintText>
              </RadioRow>
            </PermissionGroup>

            <PermissionGroup>
              <GroupTitle>Allow ITAM agents to run action flows</GroupTitle>
              <div style={{ marginTop: 12 }}>
                <RadioRow>
                  <Radio name="action-flows" value="no-access" checked={actionFlows === 'no-access'} onChange={() => setActionFlows('no-access')}>
                    <RadioLabel>No access</RadioLabel>
                  </Radio>
                </RadioRow>
                <RadioRow>
                  <Radio name="action-flows" value="run-flows" checked={actionFlows === 'run-flows'} onChange={() => setActionFlows('run-flows')}>
                    <RadioLabel>Run action flows</RadioLabel>
                  </Radio>
                </RadioRow>
              </div>
            </PermissionGroup>
          </Section>

          {/* ── Playbook automation rules ── */}
          <Section>
            <SectionTitle>Playbook automation rules</SectionTitle>
            <SectionDescription>
              Role-based conditional logic for running automations and approving AI-generated flows during playbook execution.
            </SectionDescription>

            <PermissionGroup>
              <GroupTitle>Run playbook automations</GroupTitle>
              <GroupDescription>
                Allow this role to trigger Action Flows and Custom Agents linked to change tasks.
              </GroupDescription>
              <RadioRow>
                <Radio name="run-automation" value="no-access" checked={runPlaybookAutomation === 'no-access'} onChange={() => setRunPlaybookAutomation('no-access')}>
                  <RadioLabel>No access</RadioLabel>
                </Radio>
              </RadioRow>
              <RadioRow>
                <Radio name="run-automation" value="run-flows" checked={runPlaybookAutomation === 'run-flows'} onChange={() => setRunPlaybookAutomation('run-flows')}>
                  <RadioLabel>Run linked automations on assigned changes</RadioLabel>
                </Radio>
              </RadioRow>
              <RadioRow>
                <Radio name="run-automation" value="run-all" checked={runPlaybookAutomation === 'run-all'} onChange={() => setRunPlaybookAutomation('run-all')}>
                  <RadioLabel>Run any playbook automation in the account</RadioLabel>
                </Radio>
              </RadioRow>
            </PermissionGroup>

            <PermissionGroup>
              <GroupTitle>Approve AI-generated flows</GroupTitle>
              <GroupDescription>
                Control who can publish Copilot-generated Action Flows from the approval portal.
              </GroupDescription>
              <RadioRow>
                <Radio name="approve-ai" value="no-access" checked={approveAiFlows === 'no-access'} onChange={() => setApproveAiFlows('no-access')}>
                  <RadioLabel>No access</RadioLabel>
                </Radio>
              </RadioRow>
              <RadioRow>
                <Radio name="approve-ai" value="review" checked={approveAiFlows === 'review'} onChange={() => setApproveAiFlows('review')}>
                  <RadioLabel>Review only</RadioLabel>
                </Radio>
              </RadioRow>
              <RadioRow>
                <Radio name="approve-ai" value="approve" checked={approveAiFlows === 'approve'} onChange={() => setApproveAiFlows('approve')}>
                  <RadioLabel>Review, edit, and approve</RadioLabel>
                </Radio>
              </RadioRow>
            </PermissionGroup>

            <PermissionGroup>
              <GroupTitle>Conditional phase skipping</GroupTitle>
              <GroupDescription>
                Skip playbook phases based on role and change type when policy allows.
              </GroupDescription>
              <CheckRow>
                <Checkbox checked={skipImplementationForStandard} onChange={() => setSkipImplementationForStandard(v => !v)}>
                  <RadioLabel>Skip Implementation phase for Standard changes (auto-run linked flows)</RadioLabel>
                </Checkbox>
              </CheckRow>
            </PermissionGroup>
          </Section>

          {/* ── Change management permission ── */}
          <Section>
            <SectionTitle>Change management permission</SectionTitle>
            <SectionDescription>Give access to change management</SectionDescription>

            <RadioRow>
              <Radio name="change-mgmt" value="no-access" checked={changeMgmt === 'no-access'} onChange={() => setChangeMgmt('no-access')}>
                <RadioLabel>No access</RadioLabel>
              </Radio>
            </RadioRow>
            <RadioRow>
              <Radio name="change-mgmt" value="view-only" checked={changeMgmt === 'view-only'} onChange={() => setChangeMgmt('view-only')}>
                <RadioLabel>View only</RadioLabel>
              </Radio>
            </RadioRow>
            <RadioRow>
              <Radio name="change-mgmt" value="create-and-edit" checked={changeMgmt === 'create-and-edit'} onChange={() => setChangeMgmt('create-and-edit')}>
                <RadioLabel>Create and edit</RadioLabel>
              </Radio>
              <HintText>Full access to create, edit, and view data.</HintText>
            </RadioRow>
          </Section>

          {/* ── People ── */}
          <Section>
            <SectionTitle>People</SectionTitle>
            <SectionDescription>Select the people permissions for this role.</SectionDescription>

            <PermissionGroup>
              <GroupTitle>Edit own profile details</GroupTitle>
              <GroupDescription>Select whether this role can update specific profile and contact details.</GroupDescription>
              <CheckRow>
                <Checkbox checked={profileFields.profileName} onChange={() => toggleProfile('profileName')}>
                  <RadioLabel>Profile name</RadioLabel>
                </Checkbox>
              </CheckRow>
              <CheckRow>
                <Checkbox checked={profileFields.alias} onChange={() => toggleProfile('alias')}>
                  <RadioLabel>Alias</RadioLabel>
                </Checkbox>
              </CheckRow>
              <CheckRow>
                <Checkbox checked={profileFields.photo} onChange={() => toggleProfile('photo')}>
                  <RadioLabel>Photo</RadioLabel>
                </Checkbox>
              </CheckRow>
              <CheckRow>
                <Checkbox checked={profileFields.additionalContacts} onChange={() => toggleProfile('additionalContacts')}>
                  <RadioLabel>Additional contacts</RadioLabel>
                </Checkbox>
              </CheckRow>
              <CheckRow>
                <Checkbox checked={profileFields.signature} onChange={() => toggleProfile('signature')}>
                  <RadioLabel>Signature</RadioLabel>
                </Checkbox>
              </CheckRow>
              <CheckRow>
                <Checkbox checked={profileFields.forwardingNumbers} onChange={() => toggleProfile('forwardingNumbers')}>
                  <RadioLabel>Add forwarding numbers</RadioLabel>
                </Checkbox>
              </CheckRow>
            </PermissionGroup>
          </Section>

        </PageWrapper>
      </MainScroll>

      {/* ── Sticky sidebar ── */}
      <StickySidebar>
        <SidebarInner>
          <SidebarTitle>Team members ({teamMembers.length})</SidebarTitle>
          <SidebarDescription>
            You can assign this role to team members via their profiles. To change roles
            for a team member in this role, select their name to go to their profile.
          </SidebarDescription>
          <MemberTableHeader>Name ↑</MemberTableHeader>
          {teamMembers.map(name => (
            <MemberRow key={name}>
              <Anchor href="#"><SM>{name}</SM></Anchor>
            </MemberRow>
          ))}
        </SidebarInner>
      </StickySidebar>
    </Root>
  );
}
