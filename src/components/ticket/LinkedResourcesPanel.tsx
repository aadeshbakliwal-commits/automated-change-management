import { useState } from "react";
import styled from "styled-components";
import {
  Anchor,
  Button,
  Combobox,
  ComboboxField as ComboField,
  Field,
  IconButton,
  Input,
  Item,
  MD,
  Menu,
  Option,
  PALETTE,
  Tag,
} from "@zendesk-ui/react-components";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import PlusIcon from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react";
import ChevronDownIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";
import ChevronLeftIcon from "@zendeskgarden/svg-icons/src/16/chevron-left-stroke.svg?react";

const Container = styled.div`
  width: 360px;
  min-width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: white;
  border-left: 1px solid #d8dcde;
  padding: 24px 20px 20px;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16px;
  margin-bottom: 4px;
`;

// Add-view header mirrors the approval panel: a back button, then the title.
const AddHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  margin-bottom: 4px;
`;

const HeaderTitle = styled(MD).attrs({ tag: "h2" })`
  margin: 0;
  flex: 1;
  font-weight: 600;
  font-size: 16px;
  color: ${PALETTE.grey[900]};
`;

const AddBody = styled.div``;

// Actions sit directly beneath the input, spaced with Flora's `md` (20px) gap.
const AddFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${(p) => p.theme.space.xs};
  margin-top: ${(p) => p.theme.space.md};
`;

const LinkList = styled.div`
  display: flex;
  flex-direction: column;
`;

const LinkItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
  border-bottom: 1px solid #e8eaec;

  &:last-child {
    border-bottom: none;
  }
`;

const LinkType = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #293239;
  font-weight: 400;
`;

const LinkContent = styled.div`
  font-size: 13px;
  color: #293239;
`;

// Primary name (the record's title / the selected name) shown above the link.
const LinkName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin-bottom: 2px;
`;

const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 56px 24px;
`;

const EmptyIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${PALETTE.grey[600]};
  margin-bottom: 16px;

  svg {
    width: 22px;
    height: 22px;
  }
`;

const EmptyTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${PALETTE.grey[900]};
  margin-bottom: 4px;
`;

const EmptyText = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[600]};
  max-width: 320px;
`;

const EmptyAction = styled.div`
  margin-top: 20px;
`;

type LinkedItem = {
  type: string;
  label: string;
  description: string;
  url: string;
  status: string;
  hue: string;
};

export const LINKED_ITEMS: LinkedItem[] = [
  {
    type: "Jira",
    label: "AUTH-2456",
    description: "OAuth 2.0 migration tracking",
    url: "https://jira.example.com/browse/AUTH-2456",
    status: "In progress",
    hue: "blue",
  },
  {
    type: "GitHub",
    label: "#1234",
    description: "feat: Add new auth endpoint",
    url: "https://github.com/example/repo/pull/1234",
    status: "Merged",
    hue: "green",
  },
  {
    type: "Incident",
    label: "INC-9876",
    description: "Auth timeout issues",
    url: "#",
    status: "Resolved",
    hue: "grey",
  },
  {
    type: "Problem",
    label: "PRB-4532",
    description: "OAuth token refresh vulnerability",
    url: "#",
    status: "Investigating",
    hue: "yellow",
  },
];

type ResourceKey = "jira" | "github" | "custom-url" | "incident" | "problem";

// A URL resource takes a pasted link; a search resource is picked from
// integrated records. Order matches the menu (link types first, then search).
const RESOURCE_TYPES: Record<
  ResourceKey,
  {
    menuLabel: string;
    kind: "url" | "search";
    title: string;
    inputLabel: string;
    placeholder: string;
    hue: string;
  }
> = {
  jira: {
    menuLabel: "Jira",
    kind: "url",
    title: "Add Jira",
    inputLabel: "Link",
    placeholder: "https://your-org.atlassian.net/browse/AUTH-1234",
    hue: "blue",
  },
  github: {
    menuLabel: "GitHub",
    kind: "url",
    title: "Add GitHub",
    inputLabel: "Link",
    placeholder: "https://github.com/org/repo/pull/1234",
    hue: "green",
  },
  "custom-url": {
    menuLabel: "Custom URL",
    kind: "url",
    title: "Add Custom URL",
    inputLabel: "Link",
    placeholder: "https://",
    hue: "grey",
  },
  incident: {
    menuLabel: "Incident",
    kind: "search",
    title: "Add Incident",
    inputLabel: "Search incidents",
    placeholder: "Search by ID or title",
    hue: "grey",
  },
  problem: {
    menuLabel: "Problem",
    kind: "search",
    title: "Add Problem",
    inputLabel: "Search problems",
    placeholder: "Search by ID or title",
    hue: "yellow",
  },
};

// Mock integrated records the requester can search and link.
const INTEGRATED_RESOURCES: Record<
  "incident" | "problem",
  { id: string; title: string }[]
> = {
  incident: [
    { id: "INC-9876", title: "Auth timeout issues" },
    { id: "INC-9820", title: "Login latency spike in EU-west" },
    { id: "INC-9754", title: "OAuth callback returning 500 errors" },
  ],
  problem: [
    { id: "PRB-4532", title: "OAuth token refresh vulnerability" },
    { id: "PRB-4498", title: "Session store connection pool exhaustion" },
  ],
};

const MENU_ORDER: ResourceKey[] = [
  "jira",
  "github",
  "custom-url",
  "incident",
  "problem",
];

export default function LinkedResourcesPanel({
  isDraft = false,
}: {
  isDraft?: boolean;
}) {
  const [items, setItems] = useState<LinkedItem[]>(isDraft ? [] : LINKED_ITEMS);
  const [addType, setAddType] = useState<ResourceKey | null>(null);
  const [url, setUrl] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const resetAdd = () => {
    setAddType(null);
    setUrl("");
    setSelectedId(null);
    setError(false);
  };

  const cfg = addType ? RESOURCE_TYPES[addType] : null;

  const canAdd =
    cfg?.kind === "url" ? url.trim().length > 0 : selectedId != null;

  const errorMessage =
    cfg?.kind === "url"
      ? "Enter a link"
      : addType === "problem"
        ? "Select a problem"
        : "Select an incident";

  const handleAdd = () => {
    if (!cfg || !addType) return;
    if (!canAdd) {
      setError(true);
      return;
    }
    if (cfg.kind === "url") {
      const trimmed = url.trim();
      const segment = trimmed.replace(/\/+$/, "").split("/").pop() || trimmed;
      setItems((prev) => [
        ...prev,
        {
          type: cfg.menuLabel,
          label: "Open link",
          description: segment,
          url: trimmed,
          status: "Linked",
          hue: cfg.hue,
        },
      ]);
    } else {
      const res = INTEGRATED_RESOURCES[addType as "incident" | "problem"].find(
        (r) => r.id === selectedId,
      );
      if (!res) return;
      setItems((prev) => [
        ...prev,
        {
          type: cfg.menuLabel,
          label: res.id,
          description: res.title,
          url: "#",
          status: "Linked",
          hue: cfg.hue,
        },
      ]);
    }
    resetAdd();
  };

  const menuItems = MENU_ORDER.map((key) => (
    <Item key={key} value={key}>
      {RESOURCE_TYPES[key].menuLabel}
    </Item>
  ));

  // Add view — pick a link URL, or search integrated records for a single match.
  if (cfg && addType) {
    return (
      <Container>
        <AddHeader>
          <IconButton
            isBasic
            size="small"
            aria-label="Back to linked resources"
            onClick={resetAdd}
          >
            <ChevronLeftIcon />
          </IconButton>
          <HeaderTitle>{cfg.title}</HeaderTitle>
        </AddHeader>

        <AddBody>
          {cfg.kind === "url" ? (
            <Field>
              <Field.Label>{cfg.inputLabel}</Field.Label>
              <Input
                value={url}
                validation={error ? "error" : undefined}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError(false);
                }}
              />
              {error && (
                <Field.Message validation="error">{errorMessage}</Field.Message>
              )}
            </Field>
          ) : (
            <ComboField>
              <ComboField.Label>{cfg.inputLabel}</ComboField.Label>
              <Combobox
                isAutocomplete
                validation={error ? "error" : undefined}
                onChange={(changes) => {
                  if (changes.selectionValue !== undefined) {
                    const v = changes.selectionValue;
                    setSelectedId(typeof v === "string" ? v : null);
                    if (error) setError(false);
                  }
                }}
              >
                {INTEGRATED_RESOURCES[addType as "incident" | "problem"].map(
                  (r) => (
                    <Option
                      key={r.id}
                      value={r.id}
                      label={`${r.id} — ${r.title}`}
                      isSelected={selectedId === r.id}
                    />
                  ),
                )}
              </Combobox>
              {error && (
                <ComboField.Message validation="error">
                  {errorMessage}
                </ComboField.Message>
              )}
            </ComboField>
          )}
        </AddBody>

        <AddFooter>
          <Button isBasic onClick={resetAdd}>
            Cancel
          </Button>
          <Button isPrimary onClick={handleAdd}>
            Add
          </Button>
        </AddFooter>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderTitle>Linked resources</HeaderTitle>
        <Menu
          button={(props) => (
            <IconButton
              {...props}
              isPill={false}
              isBasic
              size="small"
              aria-label="Link a resource"
            >
              <PlusIcon />
            </IconButton>
          )}
          placement="bottom-end"
          onChange={(changes: { value?: string }) => {
            if (changes.value) setAddType(changes.value as ResourceKey);
          }}
        >
          {menuItems}
        </Menu>
      </Header>
      {items.length === 0 ? (
        <Empty>
          <EmptyIcon>
            <LinkIcon />
          </EmptyIcon>
          <EmptyTitle>No linked resources yet</EmptyTitle>
          <EmptyText>
            Jira issues, pull requests, incidents, and problems linked to this
            change will show up here.
          </EmptyText>
          <EmptyAction>
            <Menu
              button={(props) => (
                <Button {...props}>
                  Add resource
                  <Button.EndIcon>
                    <ChevronDownIcon />
                  </Button.EndIcon>
                </Button>
              )}
              placement="bottom"
              onChange={(changes: { value?: string }) => {
                if (changes.value) setAddType(changes.value as ResourceKey);
              }}
            >
              {menuItems}
            </Menu>
          </EmptyAction>
        </Empty>
      ) : (
        <LinkList>
          {items.map((item, index) => (
            <LinkItem key={index}>
              <LinkType>
                {item.type}
                <Tag size="small" hue={item.hue}>
                  <span>{item.status}</span>
                </Tag>
              </LinkType>
              <LinkContent>
                <LinkName>{item.description || item.label}</LinkName>
                <Anchor href={item.url} target="_blank" isExternal>
                  {item.label}
                </Anchor>
              </LinkContent>
            </LinkItem>
          ))}
        </LinkList>
      )}
    </Container>
  );
}
