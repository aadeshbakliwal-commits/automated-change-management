import { useState } from "react";
import styled from "styled-components";
import {
  DEFAULT_THEME,
  LG,
  PALETTE,
  SM,
  Stepper,
  Tabs,
  Tag,
  getColor,
} from "@zendesk-ui/react-components";

import AppsBar from "../ticket/AppsBar";
import AttachmentTileGrid from "../ticket/AttachmentTileGrid";
import { DEFAULT_ATTACHMENT_TILES } from "../ticket/attachmentTileData";
import ChangeMetadata from "../ticket/ChangeMetadata";
import CustomTasksPanel, { type Task } from "../ticket/CustomTasksPanel";
import { getStageTagStyle } from "../stageColors";

/**
 * A proposed change to the ticket layout, mocked up so it can be read next to
 * the release it would replace. Today the tasks panel opens into a 360px
 * column, which leaves the list cramped against the change beside it. Here it
 * takes half the page: nothing is covered, the change is pushed into the half
 * that's left, and the change information steps aside while it's open.
 *
 * The header, tabs, and stepper are mimicked rather than rendered from the
 * workspace, which can't be driven this far without a ticket behind it. The
 * panel itself is the real one.
 */

const STAGES = [
  "Draft",
  "Pending approval",
  "Scheduled",
  "Implementation",
  "Review",
  "Closed",
] as const;

const CURRENT_STAGE_INDEX = 3;

// CHG-1270 as Vision names it, which is the change the playbook's Implementation
// tasks belong to.
export const CHANGE_SUBJECT = "User Access Provisioning";

// The fields the workspace reads back once a change is past Draft, written for
// this change so the column carries the height real copy gives it.
const CHANGE_FIELDS = [
  {
    label: "Description",
    value:
      "Provision access for a new starter joining the platform team. The request covers the identity record, the group membership their role calls for, and the SaaS entitlements they need on their first day.",
  },
  {
    label: "Change reason",
    value:
      "A platform engineer starts on May 18, 2026 and needs standard access before their first on-call shift. Provisioning by hand has been missing entitlements, so this runs from the joiner record instead.",
  },
  {
    label: "Impact of change",
    value:
      "Okta, Active Directory, and Google Workspace each pick up one new account and its group membership. Existing users are unaffected. Downstream SaaS apps sync within 15 minutes of the change completing.",
  },
];

// The playbook plans four tasks for Implementation. A real change collects more
// than that as it's worked, so the panel is filled to twenty here to see how the
// list reads once it outgrows the space it has.
const ADDED_TASKS: {
  title: string;
  description: string;
  completed?: boolean;
}[] = [
  {
    title: "Verify the request against the joiner record",
    description: "Check the access asked for against the joiner record in HR.",
    completed: true,
  },
  {
    title: "Confirm the manager's approval is on file",
    description: "Find the manager's approval before any access is granted.",
    completed: true,
  },
  {
    title: "Check the requested groups against the access policy",
    description: "Confirm each group in the request is one the policy allows.",
    completed: true,
  },
  {
    title: "Reserve a licence for each app in the request",
    description: "Hold a seat in every SaaS app the request covers.",
    completed: true,
  },
  {
    title: "Create the mailbox and calendar",
    description: "Set up the user's mailbox and calendar in Google Workspace.",
    completed: true,
  },
  {
    title: "Set the password policy for the account",
    description: "Apply the policy the account's role calls for.",
  },
  {
    title: "Issue a hardware token for multifactor authentication",
    description: "Send a token to the user and register it against the account.",
  },
  {
    title: "Enrol the device in mobile device management",
    description: "Bring the user's laptop under management before first sign-in.",
  },
  {
    title: "Grant VPN access for the user's region",
    description: "Add the account to the VPN group its region is served by.",
  },
  {
    title: "Add the user to the shared drives in the request",
    description: "Grant the drives the request names, and nothing beyond them.",
  },
  {
    title: "Add the user to the on-call rotation",
    description: "Place the user in the rotation their team runs.",
  },
  {
    title: "Record the entitlements in the asset register",
    description: "Log what was granted so the register stays accurate.",
  },
  {
    title: "Schedule the access review",
    description: "Book the first review of this access for 90 days out.",
  },
  {
    title: "Notify the service desk that provisioning is under way",
    description: "Let the desk know so it can answer on the joiner ticket.",
  },
  {
    title: "Confirm the user can sign in to each app",
    description: "Sign in to every app in the request to prove the access works.",
  },
  {
    title: "Close the joiner ticket",
    description: "Close the ticket the request came in on.",
  },
];

const INITIAL_TASKS: Task[] = ADDED_TASKS.map((task, index) => ({
  id: index + 1,
  title: task.title,
  description: task.description,
  completed: task.completed ?? false,
  isAdHoc: true,
  stage: "Implementation" as Task["stage"],
}));

const Page = styled.div`
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: ${PALETTE.white};
`;

const Main = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.sm};
  flex-shrink: 0;
  padding: 16px 20px 12px;
`;

// The title, tabs, and stages hold their place; each column below them scrolls
// on its own. Nothing here scrolls the page, so the panel can't drift out from
// under the stages while the change is being read.
const Scroller = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
`;

const TabsBar = styled.div`
  flex-shrink: 0;
  padding: 0 20px;
  background: ${PALETTE.white};
  border-bottom: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};

  [role="tablist"] {
    margin-bottom: -1px;
  }
`;

// Below the stepper the page splits: the change on the left, whatever panel is
// open on the right. Everything above the split keeps the full width.
const Split = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const Body = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
`;

const StageBand = styled.div`
  flex-shrink: 0;
  padding: 32px 24px 20px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  background: linear-gradient(
    180deg,
    ${PALETTE.grey[100]} 0%,
    ${PALETTE.white} 100%
  );
`;

// The band runs the full width, so the stepper is centred in it rather than
// held to the left edge the content below it starts from.
const StageBandInner = styled.div`
  max-width: 900px;
  margin: 0 auto;
`;

// The change's own fields, at the width and rhythm the workspace reads them.
const Content = styled.div`
  max-width: 600px;
  padding: 24px;
`;

const FieldItem = styled.div`
  margin-bottom: 20px;

  &:last-of-type {
    margin-bottom: 0;
  }
`;

const FieldLabel = styled.div`
  margin-bottom: 4px;
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  font-weight: 600;
`;

const FieldValue = styled.div`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 20px;
`;

const Context = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 360px;
  /* Kept to the height of the split rather than stretching it, so the column
     scrolls inside itself the way the panel beside it does. */
  overflow: hidden;
  border-left: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
  background: ${PALETTE.white};
`;

// The panel takes half the page instead of the 360px column it ships in, and
// it stays in the row: the change is pushed aside rather than covered.
const Panel = styled.div`
  display: flex;
  flex-shrink: 0;
  width: 50%;
  /* The list scrolls inside the panel, so a long one doesn't stretch the page
     and take the panel's own header off the top of it. */
  overflow: hidden;
  background: ${PALETTE.white};
  border-left: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};

  /* The panel sizes itself for the column it normally sits in, so it takes the
     width of whatever it was opened into instead. */
  & > div {
    width: 100%;
    border-left: none;
  }
`;

/**
 * Where the panel starts from. Below the stepper, the stages stay full width
 * above the split; below the tabs, the panel runs the height of the tab panel
 * and the stepper joins the change in the column that's left.
 */
export type PanelStart = "stepper" | "tabs";

export default function TicketPanelLayoutMock({
  panelStart = "stepper",
}: {
  panelStart?: PanelStart;
}) {
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const stageBand = (
    <StageBand>
      <StageBandInner>
        <Stepper isHorizontal activeIndex={CURRENT_STAGE_INDEX}>
          {STAGES.map((stage) => (
            <Stepper.Step key={stage}>
              <Stepper.Label>{stage}</Stepper.Label>
            </Stepper.Step>
          ))}
        </Stepper>
      </StageBandInner>
    </StageBand>
  );

  return (
    <Page>
      <Main>
        <Header>
          <LG isBold style={{ margin: 0 }}>
            {CHANGE_SUBJECT}
          </LG>
          <SM style={{ margin: 0, color: PALETTE.grey[600] }}>CHG-1270</SM>
          <Tag style={getStageTagStyle("Implementation")} size="medium">
            <span>Implementation</span>
          </Tag>
        </Header>

        <Scroller>
          <TabsBar>
            <Tabs selectedItem="details" onChange={() => undefined}>
              <Tabs.TabList>
                <Tabs.Tab item="details">Details</Tabs.Tab>
                <Tabs.Tab item="linked">Linked resources</Tabs.Tab>
                <Tabs.Tab item="audit">Audit log</Tabs.Tab>
              </Tabs.TabList>
            </Tabs>
          </TabsBar>

          {panelStart === "stepper" && stageBand}

          <Split>
            <Body>
              {panelStart === "tabs" && stageBand}
              <Content>
                {CHANGE_FIELDS.map(({ label, value }) => (
                  <FieldItem key={label}>
                    <FieldLabel>{label}</FieldLabel>
                    <FieldValue>{value}</FieldValue>
                  </FieldItem>
                ))}
                <FieldItem>
                  <FieldLabel>Attachments</FieldLabel>
                  <AttachmentTileGrid
                    files={DEFAULT_ATTACHMENT_TILES}
                    onPreview={() => undefined}
                    onDownload={() => undefined}
                  />
                </FieldItem>
              </Content>
            </Body>

            {/* There's no room for both, so the change information steps aside
                while the panel is open. */}
            {!isPanelOpen && (
              <Context>
                <ChangeMetadata title={CHANGE_SUBJECT} readOnly />
              </Context>
            )}

            {isPanelOpen && (
              <Panel>
                <CustomTasksPanel
                  currentStage="Implementation"
                  tasks={tasks}
                  setTasks={setTasks}
                />
              </Panel>
            )}

            {/* The dock opens what sits beside it, so it runs the height of
                the panel rather than the height of the page. */}
            <AppsBar
              isChangeManagementOpen={!isPanelOpen}
              onToggleChangeManagement={() => setIsPanelOpen(false)}
              isCommentsOpen={false}
              onToggleComments={() => undefined}
              isTasksPanelOpen={isPanelOpen}
              onToggleTasks={() => setIsPanelOpen((open) => !open)}
              isApprovalsPanelOpen={false}
              onToggleApprovals={() => undefined}
            />
          </Split>
        </Scroller>
      </Main>
    </Page>
  );
}
