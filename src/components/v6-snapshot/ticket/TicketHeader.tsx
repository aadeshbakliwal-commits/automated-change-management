import { IconButton } from '@zendeskgarden/react-buttons';
import { Menu, Item } from '@zendeskgarden/react-dropdowns';
import styled from 'styled-components';
import FilterIcon from '@zendeskgarden/svg-icons/src/16/filter-stroke.svg?react';
import ClockIcon from '@zendeskgarden/svg-icons/src/16/clock-stroke.svg?react';
import OverflowIcon from '@zendeskgarden/svg-icons/src/16/overflow-vertical-stroke.svg?react';

const Container = styled.div`
  border-bottom: 1px solid #d8dcde;
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-shrink: 0;
  background: white;
  position: sticky;
  top: 0;
  z-index: 1;
`;

const HeaderInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #293239;
`;

const Metadata = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
  color: #5c6970;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 4px;
`;

export default function TicketHeader() {
  return (
    <Container>
      <HeaderInfo>
        <Title>Auth Service Upgrade - Q2 2026</Title>
        <Metadata>
          <span>CHG-1234</span>
        </Metadata>
      </HeaderInfo>
      <HeaderActions>
        <IconButton aria-label="Filter" size="small">
          <FilterIcon />
        </IconButton>
        <IconButton aria-label="History" size="small">
          <ClockIcon />
        </IconButton>
        <Menu
          button={(props) => (
            <IconButton {...props} aria-label="More" size="small">
              <OverflowIcon />
            </IconButton>
          )}
          placement="bottom-end"
          zIndex={10}
        >
          <Item value="test1" onClick={() => console.log('Test 1')}>Test Item 1</Item>
          <Item value="test2" onClick={() => console.log('Test 2')}>Test Item 2</Item>
        </Menu>
      </HeaderActions>
    </Container>
  );
}
