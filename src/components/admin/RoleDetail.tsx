import { useState } from 'react';
import styled from 'styled-components';
import { LG, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Anchor } from '@zendeskgarden/react-buttons';
import { Breadcrumb } from '@zendeskgarden/react-breadcrumbs';
import { Field, Radio, Label, Hint } from '@zendeskgarden/react-forms';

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
  box-sizing: border-box;
  background: ${PALETTE.white};
`;

const PageLayout = styled.div`
  display: flex;
  align-items: flex-start;
  width: 100%;
`;

const MainColumn = styled.div`
  flex: 1;
  min-width: 0;
  padding: 32px 40px;
  box-sizing: border-box;
`;

const Sidebar = styled.div`
  width: 360px;
  flex-shrink: 0;
  padding: 32px 40px 32px 0;
  box-sizing: border-box;
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 12px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const Section = styled.section`
  margin-bottom: 56px;
`;

const SectionTitle = styled(LG).attrs({ tag: 'h2' })`
  margin: 0 0 4px 0;
  color: ${PALETTE.grey[900]};
  font-size: 18px;
  line-height: 24px;
  font-weight: 700;
`;

const SectionDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
  margin: 0 0 4px 0;
`;

const LearnMoreLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  line-height: 20px;
  margin: 0 0 24px 0;
`;

const PermissionGroup = styled.div`
  margin-bottom: 28px;
`;

const GroupTitle = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 20px;
  font-weight: 700;
  margin: 0 0 2px 0;
`;

const GroupDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
  margin: 0 0 12px 0;
`;

const RadioField = styled(Field)`
  margin-bottom: 10px;

  label {
    font-size: 14px;
    line-height: 20px;
    font-weight: 400;
  }

  /* Radio hint / helper text */
  & > div:last-child:not(:first-child) {
    font-size: 14px;
    line-height: 20px;
  }
`;

const SidebarTitle = styled(LG)`
  color: ${PALETTE.grey[900]};
  font-size: 18px;
  line-height: 24px;
  font-weight: 600;
  margin: 0 0 12px 0;
`;

const SidebarDescription = styled(SM)`
  color: ${PALETTE.grey[700]};
  font-size: 13px;
  line-height: 18px;
  margin: 0 0 24px 0;
`;

const MemberListHeader = styled(SM)`
  color: ${PALETTE.grey[900]};
  font-size: 13px;
  font-weight: 600;
  padding: 8px 0;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  display: block;
`;

const MemberRow = styled.div`
  padding: 12px 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

// Only the content visible in the provided screenshots is reproduced here.
const teamMembers = ['Don Ton', 'Jaina', 'Sarah Zhang', 'Sourabh Chopade'];

export default function RoleDetail() {
  // IT asset permissions (visible in screenshot)
  const [assetConfig, setAssetConfig] = useState('view-create-edit-delete');
  const [assetRecords, setAssetRecords] = useState('create-edit-delete');
  const [actionFlows, setActionFlows] = useState('run-flows');

  // New section: Access to change management module
  const [changeMgmtAccess, setChangeMgmtAccess] = useState('view-only');

  return (
    <ContentWrapper>
      <ScrollArea>
        <PageLayout>
          <MainColumn>
            <BreadcrumbSection>
              <Breadcrumb>
                <span>People</span>
                <span>Team</span>
                <Anchor href="#">Roles</Anchor>
                <span>Admin</span>
              </Breadcrumb>
            </BreadcrumbSection>

            {/* IT asset permissions */}
            <Section>
            <SectionTitle>IT asset permissions</SectionTitle>
            <SectionDescription>
              Set permissions for admin, agents, and custom roles.
            </SectionDescription>
            <LearnMoreLink href="#" isExternal>
              Learn about setting access
            </LearnMoreLink>

            <PermissionGroup>
              <GroupTitle>Manage asset configuration in Admin Center</GroupTitle>
              <GroupDescription>
                Give access to asset types, asset fields, type fields, and locations.
              </GroupDescription>
              <RadioField>
                <Radio
                  name="asset-config"
                  value="no-access"
                  checked={assetConfig === 'no-access'}
                  onChange={() => setAssetConfig('no-access')}
                >
                  <Label>No access</Label>
                </Radio>
              </RadioField>
              <RadioField>
                <Radio
                  name="asset-config"
                  value="view-create-edit-delete"
                  checked={assetConfig === 'view-create-edit-delete'}
                  onChange={() => setAssetConfig('view-create-edit-delete')}
                >
                  <Label>View, create, edit, and delete</Label>
                </Radio>
              </RadioField>
            </PermissionGroup>

            <PermissionGroup>
              <GroupTitle>Manage asset records</GroupTitle>
              <GroupDescription>
                Give access to asset records, status, and assigning assets in tickets.
              </GroupDescription>
              <RadioField>
                <Radio
                  name="asset-records"
                  value="no-access"
                  checked={assetRecords === 'no-access'}
                  onChange={() => setAssetRecords('no-access')}
                >
                  <Label>No access</Label>
                </Radio>
              </RadioField>
              <RadioField>
                <Radio
                  name="asset-records"
                  value="view-only"
                  checked={assetRecords === 'view-only'}
                  onChange={() => setAssetRecords('view-only')}
                >
                  <Label>View only</Label>
                  <Hint>View asset records and asset data in tickets.</Hint>
                </Radio>
              </RadioField>
              <RadioField>
                <Radio
                  name="asset-records"
                  value="update-status"
                  checked={assetRecords === 'update-status'}
                  onChange={() => setAssetRecords('update-status')}
                >
                  <Label>Update asset status and assign assets in tickets</Label>
                </Radio>
              </RadioField>
              <RadioField>
                <Radio
                  name="asset-records"
                  value="create-edit-delete"
                  checked={assetRecords === 'create-edit-delete'}
                  onChange={() => setAssetRecords('create-edit-delete')}
                >
                  <Label>Create, edit, and delete asset records, and assign assets</Label>
                  <Hint>Make changes to asset records and assign assets in tickets.</Hint>
                </Radio>
              </RadioField>
            </PermissionGroup>

            <PermissionGroup>
              <GroupTitle style={{ marginBottom: 12 }}>Allow ITAM agents to run action flows</GroupTitle>
              <RadioField>
                <Radio
                  name="action-flows"
                  value="no-access"
                  checked={actionFlows === 'no-access'}
                  onChange={() => setActionFlows('no-access')}
                >
                  <Label>No access</Label>
                </Radio>
              </RadioField>
              <RadioField>
                <Radio
                  name="action-flows"
                  value="run-flows"
                  checked={actionFlows === 'run-flows'}
                  onChange={() => setActionFlows('run-flows')}
                >
                  <Label>Run action flows</Label>
                </Radio>
              </RadioField>
            </PermissionGroup>
            </Section>

            {/* New section: Change management permission */}
            <Section>
            <SectionTitle>Change management permission</SectionTitle>
            <SectionDescription style={{ marginBottom: 12 }}>
              Choose the change management permissions for this role.
            </SectionDescription>

            <PermissionGroup>
              <RadioField>
                <Radio
                  name="change-mgmt-access"
                  value="no-access"
                  checked={changeMgmtAccess === 'no-access'}
                  onChange={() => setChangeMgmtAccess('no-access')}
                >
                  <Label>No access</Label>
                  <Hint>The user cannot see or interact with the Change Management module.</Hint>
                </Radio>
              </RadioField>
              <RadioField>
                <Radio
                  name="change-mgmt-access"
                  value="view-only"
                  checked={changeMgmtAccess === 'view-only'}
                  onChange={() => setChangeMgmtAccess('view-only')}
                >
                  <Label>View only</Label>
                  <Hint>Read-only access to the module.</Hint>
                </Radio>
              </RadioField>
              <RadioField>
                <Radio
                  name="change-mgmt-access"
                  value="create-read-edit"
                  checked={changeMgmtAccess === 'create-read-edit'}
                  onChange={() => setChangeMgmtAccess('create-read-edit')}
                >
                  <Label>Create, read and edit</Label>
                  <Hint>Full operational access to create, modify, and view data.</Hint>
                </Radio>
              </RadioField>
            </PermissionGroup>
            </Section>

            {/* People (heading only — rest is below the fold in the screenshot) */}
            <Section>
            <SectionTitle>People</SectionTitle>
            <SectionDescription>
              Choose the people permissions for this role.
            </SectionDescription>
            </Section>
          </MainColumn>

          <Sidebar>
            <SidebarTitle>Team members ({teamMembers.length})</SidebarTitle>
            <SidebarDescription>
              You can assign this role to team members via their profiles. To change roles
              for a team member in this role, select their name to go to their profile.
            </SidebarDescription>
            <MemberListHeader>Name</MemberListHeader>
            {teamMembers.map(name => (
              <MemberRow key={name}>
                <Anchor href="#">{name}</Anchor>
              </MemberRow>
            ))}
          </Sidebar>
        </PageLayout>
      </ScrollArea>
    </ContentWrapper>
  );
}
