import styled from "styled-components";
import { Accordion, Anchor, PALETTE, Tag } from "@zendesk-ui/react-components";
const PanelContent = styled.div``;

const LinkList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const LinkItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 0;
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

// Placeholder linked context data
const LINKED_ITEMS = [
  {
    type: "Jira",
    label: "AUTH-2456",
    description: "OAuth 2.0 migration tracking",
    url: "https://jira.example.com/browse/AUTH-2456",
  },
  {
    type: "Incident",
    label: "INC-9876",
    description: "Auth timeout issues - Root cause",
    url: "#",
    tag: "Resolved",
  },
  {
    type: "Problem",
    label: "PRB-4532",
    description: "OAuth token refresh vulnerability",
    url: "#",
    tag: "Investigating",
  },
  {
    type: "GitHub PR",
    label: "#1234",
    description: "feat: Add new auth endpoint",
    url: "https://github.com/example/repo/pull/1234",
  },
  {
    type: "Jenkins Build",
    label: "Build #456",
    description: "Deployment pipeline",
    url: "https://jenkins.example.com/job/deploy/456",
  },
  {
    type: "Runbook",
    label: "Auth Service Deploy",
    description: "Step-by-step deployment guide",
    url: "https://wiki.example.com/runbooks/auth",
  },
];

export default function LinkedContextWidget() {
  return (
    <Accordion level={4} isExpandable={false}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>Related context</Accordion.Label>
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            <LinkList>
              {LINKED_ITEMS.map((item, index) => (
                <LinkItem key={index}>
                  <LinkType>
                    {item.type}
                    {item.tag && (
                      <Tag
                        size="small"
                        hue={item.tag === "Resolved" ? "green" : "yellow"}
                      >
                        <span>{item.tag}</span>
                      </Tag>
                    )}
                  </LinkType>
                  <LinkContent>
                    <Anchor href={item.url} target="_blank" isExternal>
                      {item.label}
                    </Anchor>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#5c6970",
                        marginTop: "2px",
                      }}
                    >
                      {item.description}
                    </div>
                  </LinkContent>
                </LinkItem>
              ))}
            </LinkList>
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
