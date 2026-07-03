import styled from "styled-components";
import {
  Anchor,
  IconButton,
  Item,
  MD,
  Menu,
  PALETTE,
  Tag,
} from "@zendesk-ui/react-components";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import PlusIcon from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react";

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

const HeaderTitle = styled(MD).attrs({ tag: "h2" })`
  margin: 0;
  font-weight: 600;
  font-size: 16px;
  color: ${PALETTE.grey[900]};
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

const LinkDescription = styled.div`
  font-size: 12px;
  color: #5c6970;
  margin-top: 2px;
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

export const LINKED_ITEMS: {
  type: string;
  label: string;
  description: string;
  url: string;
  status: string;
  hue: string;
}[] = [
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

export default function LinkedResourcesPanel({
  isDraft = false,
}: {
  isDraft?: boolean;
}) {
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
        >
          <Item value="jira">Jira</Item>
          <Item value="github">GitHub</Item>
          <Item value="incident">Incident</Item>
          <Item value="problem">Problem</Item>
          <Item value="custom-url">Custom URL</Item>
        </Menu>
      </Header>
      {isDraft ? (
        <Empty>
          <EmptyIcon>
            <LinkIcon />
          </EmptyIcon>
          <EmptyTitle>No linked resources yet</EmptyTitle>
          <EmptyText>
            Jira issues, pull requests, incidents, and problems linked to this
            change will show up here.
          </EmptyText>
        </Empty>
      ) : (
        <LinkList>
          {LINKED_ITEMS.map((item, index) => (
            <LinkItem key={index}>
              <LinkType>
                {item.type}
                <Tag size="small" hue={item.hue}>
                  <span>{item.status}</span>
                </Tag>
              </LinkType>
              <LinkContent>
                <Anchor href={item.url} target="_blank" isExternal>
                  {item.label}
                </Anchor>
                <LinkDescription>{item.description}</LinkDescription>
              </LinkContent>
            </LinkItem>
          ))}
        </LinkList>
      )}
    </Container>
  );
}
