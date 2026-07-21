import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import {
  XXL,
  MD,
  SM,
  PALETTE,
  Button,
  Anchor,
  IconButton,
  Breadcrumb,
  Table,
  Menu,
  Item,
  Tabs,
  ThemeProvider,
  Field,
  MediaInput,
  Modal,
} from "@zendesk-ui/react-components";
import OverflowIcon from "@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react";
import SearchIcon from "@zendeskgarden/svg-icons/src/16/search-stroke.svg?react";
import ChangeTypeLabel from "../components/ChangeTypeLabel";
import RiskPill from "../components/RiskPill";
import { defaultPlaybooks } from "../components/admin/ChangeManagementTemplates";

const { TabList, Tab } = Tabs;

// ── Finalized: Status — filled pill (locked platform convention) ──────────────

const STATUS: Record<string, { bg: string; color: string; label: string }> = {
  active: { bg: PALETTE.green[600], color: PALETTE.white, label: "Active" },
  draft: { bg: PALETTE.grey[200], color: PALETTE.grey[800], label: "Draft" },
  inactive: {
    bg: PALETTE.yellow[200],
    color: PALETTE.yellow[800],
    label: "Inactive",
  },
  archived: { bg: PALETTE.grey[600], color: PALETTE.white, label: "Archived" },
};

const StatusPill = styled.span<{ $s: string }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: 6px;
  background: ${(p) => STATUS[p.$s]?.bg ?? PALETTE.grey[300]};
  color: ${(p) => STATUS[p.$s]?.color ?? PALETTE.grey[800]};
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
`;

// ── Layout ────────────────────────────────────────────────────────────────────

const PageWrapper = styled.div`
  padding: 32px 40px;
  background: ${PALETTE.white};
  min-height: 100%;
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
  gap: 16px;
  margin-bottom: 32px;
`;

const PageTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0 0 8px 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const LearnMoreLink = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  svg {
    width: 12px;
    height: 12px;
  }
`;

const SearchSection = styled.div`
  margin-bottom: 20px;
  width: 400px;
`;

const TabsRow = styled.div`
  margin-bottom: 24px;
`;

const TabLabel = styled.span`
  display: inline-flex;
  align-items: center;
`;

const TabBadge = styled.span<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  margin-left: 6px;
  background: ${(p) => (p.$active ? PALETTE.blue[600] : PALETTE.grey[300])};
  color: ${(p) => (p.$active ? PALETTE.white : PALETTE.grey[700])};
`;

const Card = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[200]};
  border-radius: 8px;
  overflow: hidden;
`;

const GroupHeaderCell = styled(Table.Cell)`
  background: ${PALETTE.grey[100]};
  && {
    padding: 6px 16px;
    background: ${PALETTE.grey[100]};
  }
`;

const GroupHeaderLabel = styled(SM).attrs({ tag: "span" })`
  font-weight: 700;
  color: ${PALETTE.grey[600]};
  text-transform: uppercase;
  letter-spacing: 0.6px;
`;

const GroupCount = styled(SM).attrs({ tag: "span" })`
  color: ${PALETTE.grey[500]};
  margin-left: 6px;
`;

// ── Component ─────────────────────────────────────────────────────────────────

export default function PlaybooksFinal() {
  const navigate = useNavigate();
  const [playbooks] = useState(defaultPlaybooks);
  const [selectedTab, setSelectedTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [playbookToDeactivate, setPlaybookToDeactivate] = useState<
    (typeof defaultPlaybooks)[0] | null
  >(null);
  const [playbookToActivate, setPlaybookToActivate] = useState<
    (typeof defaultPlaybooks)[0] | null
  >(null);

  const handleSort = (col: string) => {
    if (sortColumn === col)
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortColumn(col);
      setSortDirection("asc");
    }
  };

  const RISK_ORDER: Record<string, number> = { Low: 0, Medium: 1, High: 2 };
  const STATUS_ORDER: Record<string, number> = {
    draft: 0,
    active: 1,
    inactive: 2,
    archived: 3,
  };

  const filtered = playbooks
    .filter((p) => {
      const matchTab =
        selectedTab === "all" || p.changeType.toLowerCase() === selectedTab;
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchTab && matchSearch;
    })
    .sort((a, b) => {
      if (!sortColumn)
        return (STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0);
      const dir = sortDirection === "asc" ? 1 : -1;
      switch (sortColumn) {
        case "name":
          return a.name.localeCompare(b.name) * dir;
        case "changeType":
          return a.changeType.localeCompare(b.changeType) * dir;
        case "category":
          return a.category.localeCompare(b.category) * dir;
        case "riskLevel":
          return (
            ((RISK_ORDER[a.riskLevel] ?? 0) - (RISK_ORDER[b.riskLevel] ?? 0)) *
            dir
          );
        case "status":
          return (
            ((STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0)) *
            dir
          );
        case "lastUpdated":
          return a.lastUpdated.localeCompare(b.lastUpdated) * dir;
        default:
          return 0;
      }
    });

  const counts = {
    all: playbooks.length,
    standard: playbooks.filter((p) => p.changeType === "Standard").length,
    normal: playbooks.filter((p) => p.changeType === "Normal").length,
    emergency: playbooks.filter((p) => p.changeType === "Emergency").length,
  };

  const groups = [
    { key: "draft", items: filtered.filter((p) => p.status === "draft") },
    { key: "active", items: filtered.filter((p) => p.status === "active") },
    { key: "inactive", items: filtered.filter((p) => p.status === "inactive") },
    { key: "archived", items: filtered.filter((p) => p.status === "archived") },
  ].filter((g) => g.items.length > 0);

  const handleMenuSelect = (
    value: string,
    playbook: (typeof defaultPlaybooks)[0],
  ) => {
    if (value === "view" || value === "edit")
      navigate(`/v7/admin/change-process/templates/${playbook.id}`);
    if (value === "deactivate") setPlaybookToDeactivate(playbook);
    if (value === "activate") setPlaybookToActivate(playbook);
  };

  return (
    <ThemeProvider>
      <PageWrapper>
        <BreadcrumbSection>
          <Breadcrumb>
            <span>IT Service Management</span>
            <span>Change management</span>
            <span>Change playbooks</span>
          </Breadcrumb>
        </BreadcrumbSection>

        <PageHeaderWithActions>
          <div>
            <PageTitle>Change playbooks</PageTitle>
            <PageDescription>
              Connect a playbook to a policy to define how a change request is
              implemented, approved, and verified.
            </PageDescription>
            <LearnMoreLink href="#" isExternal>
              Learn about Change playbooks
            </LearnMoreLink>
          </div>
          <Button isPrimary style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
            Create new playbook
          </Button>
        </PageHeaderWithActions>

        <SearchSection>
          <Field>
            <Field.Label>Search playbooks</Field.Label>
            <MediaInput
              start={<SearchIcon />}
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchQuery(e.target.value)
              }
              placeholder="Search by name or category"
            />
          </Field>
        </SearchSection>

        <TabsRow>
          <Tabs selectedItem={selectedTab} onChange={setSelectedTab}>
            <TabList>
              <Tab item="all">
                <TabLabel>
                  All
                  <TabBadge $active={selectedTab === "all"}>
                    {counts.all}
                  </TabBadge>
                </TabLabel>
              </Tab>
              <Tab item="standard">
                <TabLabel>
                  Standard
                  <TabBadge $active={selectedTab === "standard"}>
                    {counts.standard}
                  </TabBadge>
                </TabLabel>
              </Tab>
              <Tab item="normal">
                <TabLabel>
                  Normal
                  <TabBadge $active={selectedTab === "normal"}>
                    {counts.normal}
                  </TabBadge>
                </TabLabel>
              </Tab>
              <Tab item="emergency">
                <TabLabel>
                  Emergency
                  <TabBadge $active={selectedTab === "emergency"}>
                    {counts.emergency}
                  </TabBadge>
                </TabLabel>
              </Tab>
            </TabList>
          </Tabs>
        </TabsRow>

        <Card>
          <Table>
            <Table.Head>
              <Table.HeaderRow>
                <Table.HeaderCell width="22%">
                  <Table.SortableCell
                    sort={sortColumn === "name" ? sortDirection : undefined}
                    onClick={() => handleSort("name")}
                  >
                    Playbook name
                  </Table.SortableCell>
                </Table.HeaderCell>
                <Table.HeaderCell width="13%">
                  <Table.SortableCell
                    sort={
                      sortColumn === "changeType" ? sortDirection : undefined
                    }
                    onClick={() => handleSort("changeType")}
                  >
                    Change type
                  </Table.SortableCell>
                </Table.HeaderCell>
                <Table.HeaderCell width="20%">
                  <Table.SortableCell
                    sort={sortColumn === "category" ? sortDirection : undefined}
                    onClick={() => handleSort("category")}
                  >
                    Category
                  </Table.SortableCell>
                </Table.HeaderCell>
                <Table.HeaderCell width="12%">
                  <Table.SortableCell
                    sort={
                      sortColumn === "riskLevel" ? sortDirection : undefined
                    }
                    onClick={() => handleSort("riskLevel")}
                  >
                    Risk level
                  </Table.SortableCell>
                </Table.HeaderCell>
                <Table.HeaderCell width="11%">
                  <Table.SortableCell
                    sort={sortColumn === "status" ? sortDirection : undefined}
                    onClick={() => handleSort("status")}
                  >
                    Status
                  </Table.SortableCell>
                </Table.HeaderCell>
                <Table.HeaderCell width="13%">
                  <Table.SortableCell
                    sort={
                      sortColumn === "lastUpdated" ? sortDirection : undefined
                    }
                    onClick={() => handleSort("lastUpdated")}
                  >
                    Last updated
                  </Table.SortableCell>
                </Table.HeaderCell>
                <Table.HeaderCell hasOverflow width="9%" />
              </Table.HeaderRow>
            </Table.Head>
            <Table.Body>
              {groups.map((group) => (
                <>
                  <Table.Row
                    key={`group-${group.key}`}
                    style={{ cursor: "default" }}
                  >
                    <GroupHeaderCell colSpan={7}>
                      <GroupHeaderLabel>
                        {STATUS[group.key]?.label ?? group.key}
                      </GroupHeaderLabel>
                      <GroupCount>({group.items.length})</GroupCount>
                    </GroupHeaderCell>
                  </Table.Row>
                  {group.items.map((p) => (
                    <Table.Row
                      key={p.id}
                      style={
                        p.status === "archived" ? { opacity: 0.55 } : undefined
                      }
                    >
                      <Table.Cell>
                        <Anchor
                          onClick={() =>
                            navigate(
                              `/v7/admin/change-process/templates/${p.id}`,
                            )
                          }
                        >
                          <MD>{p.name}</MD>
                        </Anchor>
                      </Table.Cell>
                      <Table.Cell>
                        <ChangeTypeLabel type={p.changeType} />
                      </Table.Cell>
                      <Table.Cell>
                        <MD>{p.category}</MD>
                      </Table.Cell>
                      <Table.Cell>
                        <RiskPill level={p.riskLevel} />
                      </Table.Cell>
                      <Table.Cell>
                        <StatusPill $s={p.status}>
                          {STATUS[p.status]?.label}
                        </StatusPill>
                      </Table.Cell>
                      <Table.Cell>
                        <MD>{p.lastUpdated}</MD>
                      </Table.Cell>
                      <Table.Cell
                        hasOverflow
                        style={{ verticalAlign: "middle" }}
                      >
                        {p.status !== "archived" && (
                          <Menu
                            button={(props) => (
                              <IconButton {...props} size="small" isBasic>
                                <OverflowIcon />
                              </IconButton>
                            )}
                            placement="bottom-end"
                            onChange={(changes: { value?: string }) => {
                              if (changes.value)
                                handleMenuSelect(changes.value, p);
                            }}
                          >
                            <Item value="view">View</Item>
                            {p.status === "active" && (
                              <Item value="clone">Clone</Item>
                            )}
                            {p.status === "draft" && (
                              <Item value="edit">Edit</Item>
                            )}
                            {p.status === "active" && (
                              <Item value="deactivate">Deactivate</Item>
                            )}
                            {p.status === "inactive" && (
                              <Item value="activate">Activate</Item>
                            )}
                          </Menu>
                        )}
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </>
              ))}
            </Table.Body>
          </Table>
        </Card>

        {playbookToDeactivate && (
          <Modal onClose={() => setPlaybookToDeactivate(null)}>
            <Modal.Header isDanger>Deactivate playbook</Modal.Header>
            <Modal.Body>
              Are you sure you want to deactivate "{playbookToDeactivate.name}"?
              It will no longer be available for new change requests. You can
              reactivate it later.
            </Modal.Body>
            <Modal.Footer>
              <Modal.FooterItem>
                <Button isBasic onClick={() => setPlaybookToDeactivate(null)}>
                  No, keep active
                </Button>
              </Modal.FooterItem>
              <Modal.FooterItem>
                <Button
                  isPrimary
                  isDanger
                  onClick={() => setPlaybookToDeactivate(null)}
                >
                  Yes, deactivate
                </Button>
              </Modal.FooterItem>
            </Modal.Footer>
            <Modal.Close aria-label="Close" />
          </Modal>
        )}

        {playbookToActivate && (
          <Modal onClose={() => setPlaybookToActivate(null)}>
            <Modal.Header>Activate playbook</Modal.Header>
            <Modal.Body>
              Activate "{playbookToActivate.name}"? Once active, it will be
              available for new change requests.
            </Modal.Body>
            <Modal.Footer>
              <Modal.FooterItem>
                <Button isBasic onClick={() => setPlaybookToActivate(null)}>
                  Cancel
                </Button>
              </Modal.FooterItem>
              <Modal.FooterItem>
                <Button isPrimary onClick={() => setPlaybookToActivate(null)}>
                  Activate
                </Button>
              </Modal.FooterItem>
            </Modal.Footer>
            <Modal.Close aria-label="Close" />
          </Modal>
        )}
      </PageWrapper>
    </ThemeProvider>
  );
}
