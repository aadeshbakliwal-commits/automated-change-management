import { useEffect, useMemo, useRef, useState } from "react";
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
  LG,
  Menu,
  Option,
  PALETTE,
  Tag,
  Well,
} from "@zendesk-ui/react-components";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import PlusIcon from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react";
import ChevronDownIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";
import ChevronLeftIcon from "@zendeskgarden/svg-icons/src/16/chevron-left-stroke.svg?react";
import { useFitTagCount } from "../useFitTagCount";
import { LINKED_RESOURCES_PANEL_ID } from "./panelIds";

// Renders as a 360px side panel by default, or a full-width tab page ($page).
const Container = styled.div<{ $page?: boolean }>`
  display: flex;
  flex-direction: column;
  ${(p) =>
    p.$page
      ? `
    width: 100%;
  `
      : `
    width: 360px;
    min-width: 360px;
    flex-shrink: 0;
    overflow-y: auto;
    background: white;
    border-left: 1px solid #d8dcde;
    padding: 24px 20px 20px;
  `}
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

const HeaderTitle = styled(LG).attrs({ tag: "h2" })`
  margin: 0;
  flex: 1;
  color: ${PALETTE.grey[900]};
`;

const RequiredIndicator = styled.span`
  margin-left: 4px;
`;

const AddBody = styled.div``;

// Page variant: the add form opens inline in a card above the list, rather than
// replacing the whole view like the side panel does.
const InlineAddCard = styled(Well)`
  width: 100%;
  max-width: 600px;
  box-sizing: border-box;
  padding: 20px;
  margin-bottom: 16px;
  color: ${PALETTE.grey[900]};
`;

const InlineAddTitle = styled(LG).attrs({ tag: "h3" })`
  margin: 0 0 16px;
  color: ${PALETTE.grey[900]};
`;

const MenuItemContent = styled.div`
  display: flex;
  min-width: 176px;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0;
`;

const MenuItemTitle = styled.div`
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 20px;
`;

const MenuItemDescription = styled.div`
  color: ${PALETTE.grey[600]};
  font-size: 12px;
  line-height: 16px;
`;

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

type ResourceKey = "external-link" | "zendesk";

// External links share one URL flow; Zendesk records share one searchable,
// multiselect flow.
const RESOURCE_TYPES: Record<
  ResourceKey,
  {
    menuLabel: string;
    menuDescription: string;
    kind: "url" | "search";
    title: string;
    inputLabel: string;
    placeholder: string;
  }
> = {
  "external-link": {
    menuLabel: "External link",
    menuDescription: "Jira, GitHub, custom",
    kind: "url",
    title: "Add external link",
    inputLabel: "Link",
    placeholder: "https://",
  },
  zendesk: {
    menuLabel: "Zendesk",
    menuDescription: "Tickets, incidents, problems",
    kind: "search",
    title: "Add Zendesk tickets",
    inputLabel: "Search tickets",
    placeholder: "Search by ID or title",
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

const ZENDESK_RESOURCES = [
  ...INTEGRATED_RESOURCES.incident.map((resource) => ({
    ...resource,
    type: "Incident",
    hue: "grey",
  })),
  ...INTEGRATED_RESOURCES.problem.map((resource) => ({
    ...resource,
    type: "Problem",
    hue: "yellow",
  })),
];

const MENU_ORDER: ResourceKey[] = ["external-link", "zendesk"];

const generatedResourceFromUrl = (value: string) => {
  const trimmed = value.trim();
  const fallback = {
    type: "Custom URL",
    label: "Open link",
    description: "Linked resource",
    hue: "grey",
  };
  if (!trimmed) return fallback;

  try {
    const parsed = new URL(trimmed);
    const hostname = parsed.hostname.replace(/^www\./, "");
    const segments = parsed.pathname
      .replace(/\/+$/, "")
      .split("/")
      .filter(Boolean)
      .map((segment) => decodeURIComponent(segment));
    const lastSegment = segments.at(-1) || "";
    const browseIndex = segments.findIndex((segment) => segment === "browse");
    const isJira = hostname.includes("atlassian") || browseIndex >= 0;
    const isGitHub =
      hostname === "github.com" || hostname.endsWith(".github.com");

    if (isJira) {
      const issueKey = (
        browseIndex >= 0 ? segments[browseIndex + 1] : lastSegment
      )?.toUpperCase();
      return {
        type: "Jira",
        label: issueKey || hostname,
        description: issueKey ? `Jira issue ${issueKey}` : "Jira issue",
        hue: "blue",
      };
    }

    if (isGitHub) {
      const resourceIndex = segments.findIndex(
        (segment) => segment === "pull" || segment === "issues",
      );
      const resourceType =
        segments[resourceIndex] === "issues" ? "Issue" : "Pull request";
      const number =
        resourceIndex >= 0 ? segments[resourceIndex + 1] : lastSegment;
      const repository = segments.slice(0, 2).join("/");
      const label = number ? `#${number.replace(/^#/, "")}` : parsed.hostname;

      return {
        type: "GitHub",
        label,
        description: repository
          ? `${repository} · ${resourceType} ${label}`
          : `${resourceType} ${label}`,
        hue: "green",
      };
    }

    const generatedTitle = (lastSegment || parsed.hostname)
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

    return {
      type: "Custom URL",
      label: hostname,
      description: generatedTitle || hostname,
      hue: "grey",
    };
  } catch {
    const segment = trimmed.replace(/\/+$/, "").split("/").pop() || trimmed;
    return {
      type: "Custom URL",
      label: segment,
      description: segment.replace(/[-_]+/g, " "),
      hue: "grey",
    };
  }
};

export default function LinkedResourcesPanel({
  isDraft = false,
  isPage = false,
  readOnly = false,
  onCountChange,
}: {
  isDraft?: boolean;
  isPage?: boolean;
  readOnly?: boolean;
  onCountChange?: (count: number) => void;
}) {
  const [items, setItems] = useState<LinkedItem[]>(isDraft ? [] : LINKED_ITEMS);
  const [addType, setAddType] = useState<ResourceKey | null>(null);
  const [resourceTitle, setResourceTitle] = useState("");
  const [titleWasEdited, setTitleWasEdited] = useState(false);
  const [url, setUrl] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const zendeskComboboxRef = useRef<HTMLDivElement>(null);
  const selectedZendeskLabels = useMemo(
    () =>
      selectedIds.map((id) => {
        const resource = ZENDESK_RESOURCES.find((item) => item.id === id);
        return resource ? `${resource.id} — ${resource.title}` : id;
      }),
    [selectedIds],
  );
  const zendeskMaxTags = useFitTagCount(
    selectedZendeskLabels,
    zendeskComboboxRef,
  );

  useEffect(() => {
    if (!isDraft) {
      setItems((currentItems) =>
        currentItems.length > 0 ? currentItems : LINKED_ITEMS,
      );
    }
  }, [isDraft]);

  useEffect(() => {
    onCountChange?.(items.length);
  }, [items.length, onCountChange]);

  const resetAdd = () => {
    setAddType(null);
    setResourceTitle("");
    setTitleWasEdited(false);
    setUrl("");
    setSelectedIds([]);
    setSubmitAttempted(false);
  };

  const cfg = addType ? RESOURCE_TYPES[addType] : null;

  // A linked resource needs both a destination and a title to show in the list;
  // the title is prefilled from the link but can be cleared.
  const isUrlMissing = !url.trim();
  const isTitleMissing = !resourceTitle.trim();
  const areTicketsMissing = selectedIds.length === 0;

  const canAdd =
    cfg?.kind === "url" ? !isUrlMissing && !isTitleMissing : !areTicketsMissing;

  const urlError = submitAttempted && isUrlMissing;
  const titleError = submitAttempted && isTitleMissing;
  const ticketsError = submitAttempted && areTicketsMissing;

  const handleAdd = () => {
    if (!cfg || !addType) return;
    if (!canAdd) {
      setSubmitAttempted(true);
      return;
    }
    if (cfg.kind === "url") {
      const trimmed = url.trim();
      const generated = generatedResourceFromUrl(trimmed);
      setItems((prev) => [
        ...prev,
        {
          type: generated.type,
          label: generated.label,
          description: resourceTitle.trim() || generated.description,
          url: trimmed,
          status: "Linked",
          hue: generated.hue,
        },
      ]);
    } else {
      const selectedResources = ZENDESK_RESOURCES.filter((resource) =>
        selectedIds.includes(resource.id),
      );
      if (selectedResources.length === 0) return;
      setItems((prev) => [
        ...prev,
        ...selectedResources.map((resource) => ({
          type: resource.type,
          label: resource.id,
          description: resource.title,
          url: "#",
          status: "Linked",
          hue: resource.hue,
        })),
      ]);
    }
    resetAdd();
  };

  const menuItems = MENU_ORDER.map((key) => (
    <Item key={key} value={key}>
      <MenuItemContent>
        <MenuItemTitle>{RESOURCE_TYPES[key].menuLabel}</MenuItemTitle>
        <MenuItemDescription>
          {RESOURCE_TYPES[key].menuDescription}
        </MenuItemDescription>
      </MenuItemContent>
    </Item>
  ));

  // Shared add-form fields: a URL input, or a combobox over integrated records.
  const addFields = cfg && addType && (
    cfg.kind === "url" ? (
      <>
        <Field style={{ marginBottom: "16px" }}>
          <Field.Label>
            {cfg.inputLabel}
            <RequiredIndicator aria-hidden="true">
              * (required)
            </RequiredIndicator>
          </Field.Label>
          <Input
            value={url}
            placeholder={cfg.placeholder}
            validation={urlError ? "error" : undefined}
            onChange={(e) => {
              const nextUrl = e.target.value;
              setUrl(nextUrl);
              if (!titleWasEdited) {
                setResourceTitle(
                  generatedResourceFromUrl(nextUrl).description,
                );
              }
            }}
          />
          {urlError && (
            <Field.Message validation="error">Enter a link</Field.Message>
          )}
        </Field>
        <Field>
          <Field.Label>
            Title
            <RequiredIndicator aria-hidden="true">*</RequiredIndicator>
          </Field.Label>
          <Input
            value={resourceTitle}
            validation={titleError ? "error" : undefined}
            onChange={(e) => {
              setTitleWasEdited(true);
              setResourceTitle(e.target.value);
            }}
          />
          {titleError && (
            <Field.Message validation="error">Enter a title</Field.Message>
          )}
        </Field>
      </>
    ) : (
      <ComboField>
        <ComboField.Label>
          {cfg.inputLabel}
          <RequiredIndicator aria-hidden="true">* (required)</RequiredIndicator>
        </ComboField.Label>
        <div ref={zendeskComboboxRef} style={{ minWidth: 0 }}>
          <Combobox
            isAutocomplete
            isMultiselectable
            maxTags={zendeskMaxTags}
            selectionValue={selectedIds}
            placeholder={selectedIds.length > 0 ? undefined : cfg.placeholder}
            validation={ticketsError ? "error" : undefined}
            onChange={(changes) => {
              if (changes.selectionValue !== undefined) {
                const v = changes.selectionValue;
                setSelectedIds(Array.isArray(v) ? v : v ? [v] : []);
              }
            }}
          >
            {ZENDESK_RESOURCES.map((resource) => (
              <Option
                key={resource.id}
                value={resource.id}
                label={`${resource.id} — ${resource.title}`}
                isSelected={selectedIds.includes(resource.id)}
              >
                {resource.id} — {resource.title}
                <Option.Meta>{resource.type}</Option.Meta>
              </Option>
            ))}
          </Combobox>
        </div>
        {ticketsError && (
          <ComboField.Message validation="error">
            Select a ticket
          </ComboField.Message>
        )}
      </ComboField>
    )
  );

  const addFooter = (
    <AddFooter>
      <Button isBasic onClick={resetAdd}>
        Cancel
      </Button>
      <Button isPrimary onClick={handleAdd}>
        Add
      </Button>
    </AddFooter>
  );

  // Side panel add view — replaces the whole panel. The page variant instead
  // opens an inline add card above the list (handled in the main return).
  if (cfg && addType && !isPage && !readOnly) {
    return (
      <Container id={LINKED_RESOURCES_PANEL_ID} $page={isPage}>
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
        <AddBody>{addFields}</AddBody>
        {addFooter}
      </Container>
    );
  }

  return (
    <Container
      // The page variant is the tab itself, not something a card discloses.
      id={isPage ? undefined : LINKED_RESOURCES_PANEL_ID}
      $page={isPage}
    >
      <Header>
        <HeaderTitle>Linked resources</HeaderTitle>
        {!readOnly && (
          <Menu
            button={(props) =>
              isPage ? (
                <Button {...props}>
                  Add
                  <Button.EndIcon>
                    <ChevronDownIcon />
                  </Button.EndIcon>
                </Button>
              ) : (
                <IconButton
                  {...props}
                  isPill={false}
                  isBasic
                  size="small"
                  aria-label="Link a resource"
                >
                  <PlusIcon />
                </IconButton>
              )
            }
            placement="bottom-end"
            onChange={(changes: { value?: string }) => {
              if (changes.value) setAddType(changes.value as ResourceKey);
            }}
          >
            {menuItems}
          </Menu>
        )}
      </Header>

      {/* Page variant: add form opens inline above the list. */}
      {isPage && !readOnly && cfg && addType && (
        <InlineAddCard>
          <InlineAddTitle>{cfg.title}</InlineAddTitle>
          {addFields}
          {addFooter}
        </InlineAddCard>
      )}

      {items.length === 0 && !(isPage && !readOnly && addType) ? (
        <Empty>
          <EmptyIcon>
            <LinkIcon />
          </EmptyIcon>
          <EmptyTitle>No linked resources yet</EmptyTitle>
          <EmptyText>
            External links and Zendesk tickets linked to this change will appear
            here.
          </EmptyText>
          {/* Page relies on the header "Add" button; the side panel keeps this. */}
          {!isPage && !readOnly && (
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
          )}
        </Empty>
      ) : (
        <LinkList>
          {items.map((item, index) => (
            <LinkItem key={index}>
              <LinkType>
                {item.type}
                <Tag size="small" hue="grey">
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
