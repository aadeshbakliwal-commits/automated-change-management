import type { ReactNode } from "react";
import styled from "styled-components";
import { Avatar, PALETTE, getColor } from "@zendesk-ui/react-components";

// The same icons the real GlobalNav renders, so the mimic doesn't invent a
// navigation that doesn't exist.
import HomeIcon from "@zendesk-ui/assets/icons/20px/home-fill.svg?react";
import InboxIcon from "@zendesk-ui/assets/icons/20px/inbox-fill.svg?react";
import PeopleIcon from "@zendesk-ui/assets/icons/20px/people-fill.svg?react";
import BuildingIcon from "@zendesk-ui/assets/icons/20px/building-fill.svg?react";
import ShapesIcon from "@zendesk-ui/assets/icons/20px/shapes-fill.svg?react";
import FoldersIcon from "@zendesk-ui/assets/icons/20px/folders-fill.svg?react";
import SearchIcon from "@zendesk-ui/assets/icons/20px/magnifying-glass-fill.svg?react";
import HelpIcon from "@zendesk-ui/assets/icons/20px/rescue-ring-fill.svg?react";
import ProductSupportIcon from "@zendesk-ui/assets/icons/20px/product-support.svg?react";
import ChangeManagementIcon from "../../icons/change-management-fill.svg?react";
import ClipboardListIcon from "@zendeskgarden/svg-icons/src/16/clipboard-list-stroke.svg?react";

/**
 * A flattened stand-in for the product's header and side rail, so a layout can
 * be read at the size it really has to work in. The nav items and icons are the
 * ones GlobalNav renders; the behaviour behind them isn't mimicked, since the
 * exploration is about the page inside the chrome.
 */

const NAV_ITEMS = [
  { label: "Home", Icon: HomeIcon },
  { label: "Views", Icon: InboxIcon },
  { label: "Customers", Icon: PeopleIcon },
  { label: "Organizations", Icon: BuildingIcon },
  { label: "Custom objects", Icon: ShapesIcon },
  { label: "Asset management", Icon: FoldersIcon },
] as const;

const Frame = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: ${PALETTE.grey[100]};
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.sm};
  flex-shrink: 0;
  height: 48px;
  padding: 0 12px;
  border-bottom: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
  background: ${PALETTE.grey[100]};
`;

const ProductName = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.xxs};
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  font-weight: 600;

  svg {
    width: 20px;
    height: 20px;
  }
`;

// The open change, as the tab strip shows it.
const Tab = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.xxs};
  max-width: 260px;
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  background: ${PALETTE.white};
  color: ${PALETTE.grey[900]};
  font-size: 13px;

  svg {
    flex-shrink: 0;
    width: 14px;
    height: 14px;
    color: ${PALETTE.grey[600]};
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const TopBarEnd = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.xs};
  margin-left: auto;
  color: ${PALETTE.grey[700]};

  svg {
    width: 20px;
    height: 20px;
  }
`;

const Below = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`;

const Rail = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${(p) => p.theme.space.xxs};
  flex-shrink: 0;
  width: 48px;
  padding: 8px 0;
  background: ${PALETTE.grey[100]};
`;

const RailItem = styled.div<{ $isCurrent?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: ${(p) => (p.$isCurrent ? PALETTE.white : "transparent")};
  color: ${(p) => (p.$isCurrent ? PALETTE.grey[900] : PALETTE.grey[700])};

  svg {
    width: 20px;
    height: 20px;
  }
`;

const Screen = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: ${PALETTE.white};
`;

export default function SimplifiedChrome({
  tabLabel,
  children,
}: {
  tabLabel: string;
  children: ReactNode;
}) {
  return (
    <Frame>
      <TopBar>
        <ProductName>
          <ProductSupportIcon aria-hidden="true" />
          Support
        </ProductName>
        <Tab>
          <ClipboardListIcon aria-hidden="true" />
          <span>{tabLabel}</span>
        </Tab>
        <TopBarEnd>
          <SearchIcon aria-hidden="true" />
          <HelpIcon aria-hidden="true" />
          <Avatar size="small" backgroundColor="grey">
            <PeopleIcon aria-hidden="true" />
          </Avatar>
        </TopBarEnd>
      </TopBar>

      <Below>
        <Rail aria-hidden="true">
          {NAV_ITEMS.map(({ label, Icon }) => (
            <RailItem key={label} title={label}>
              <Icon />
            </RailItem>
          ))}
          <RailItem $isCurrent title="Change requests">
            <ChangeManagementIcon />
          </RailItem>
        </Rail>
        <Screen>{children}</Screen>
      </Below>
    </Frame>
  );
}
