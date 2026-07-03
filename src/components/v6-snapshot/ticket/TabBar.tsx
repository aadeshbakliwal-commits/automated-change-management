import { IconButton, Item, ItemGroup, Menu, ThemeProvider } from '@zendesk-ui/react-components';
import styled from 'styled-components';
import XIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';
import PlusIcon from '@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react';

const Container = styled.div`
  display: flex;
  gap: 4px;
  overflow-x: auto;
  flex: 1;
  align-items: center;
`;

const Tab = styled.div<{ isSelected?: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 136px;
  max-width: 224px;
  height: 40px;
  padding: 0 32px 0 12px;
  background: ${props => props.isSelected ? '#49545c' : '#f8f9f9'};
  border: 1px solid ${props => props.isSelected ? 'transparent' : '#d8dcde'};
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: ${props => props.isSelected ? '#3c454c' : '#ebf0f3'};
  }
`;

const IconContainer = styled.div<{ isSelected?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: ${props => props.isSelected ? '#ffffff' : '#68737d'};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const TextContent = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  justify-content: center;
  height: 100%;
  overflow: hidden;
  gap: 0;
  padding-right: 8px;
`;

const TabTitle = styled.div<{ isSelected?: boolean }>`
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  color: ${props => props.isSelected ? '#ffffff' : '#2f3941'};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const TabSubtitle = styled.div<{ isSelected?: boolean }>`
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
  color: ${props => props.isSelected ? '#ffffff' : '#68737d'};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const CloseButtonContainer = styled.div`
  position: absolute;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StyledIconButton = styled(IconButton)<{ isSelected?: boolean }>`
  color: ${props => props.isSelected ? '#ffffff' : '#68737d'};

  &:hover {
    background: ${props => props.isSelected ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)'};
  }
`;

const AddButton = styled(IconButton)`
  flex-shrink: 0;
`;

interface TabItem {
  id: string;
  name: string;
  preview: string;
  avatarUrl?: string;
  icon?: React.ReactNode;
  isActive?: boolean;
}

interface AddMenuItem {
  value: string;
  label: string;
}

interface TabBarProps {
  tabs: TabItem[];
  selectedTabId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  addMenuItems?: AddMenuItem[];
  onAddSelect?: (value: string) => void;
}

export default function TabBar({ tabs, selectedTabId, onSelectTab, onCloseTab, addMenuItems, onAddSelect }: TabBarProps) {
  return (
    <Container>
      {tabs.map(tab => {
        const isSelected = tab.id === selectedTabId;
        return (
          <Tab
            key={tab.id}
            isSelected={isSelected}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.icon && (
              <IconContainer isSelected={isSelected}>
                {tab.icon}
              </IconContainer>
            )}
            <TextContent>
              <TabTitle isSelected={isSelected}>{tab.name}</TabTitle>
              {tab.preview && <TabSubtitle isSelected={isSelected}>{tab.preview}</TabSubtitle>}
            </TextContent>
            <CloseButtonContainer>
              <StyledIconButton
                aria-label={`Close ${tab.name}`}
                size="small"
                isBasic
                isSelected={isSelected}
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
              >
                <XIcon />
              </StyledIconButton>
            </CloseButtonContainer>
          </Tab>
        );
      })}
      {addMenuItems && addMenuItems.length > 0 && tabs.length > 0 && (
        <ThemeProvider>
          <Menu
            button={(props) => (
              <AddButton {...props} aria-label="Add change request" isBasic>
                <PlusIcon />
              </AddButton>
            )}
            placement="bottom-start"
          >
            <ItemGroup legend="New">
              {addMenuItems.map((item) => (
                <Item
                  key={item.value}
                  value={item.value}
                  onClick={() => onAddSelect?.(item.value)}
                >
                  {item.label}
                </Item>
              ))}
            </ItemGroup>
          </Menu>
        </ThemeProvider>
      )}
    </Container>
  );
}
