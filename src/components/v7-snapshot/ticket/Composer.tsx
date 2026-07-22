import { Button, IconButton } from '@zendeskgarden/react-buttons';
import { Textarea } from '@zendeskgarden/react-forms';
import styled from 'styled-components';
import CircleIcon from '@zendeskgarden/svg-icons/src/16/circle-stroke.svg?react';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import NotesIcon from '@zendeskgarden/svg-icons/src/16/notes-stroke.svg?react';
import SmileyIcon from '@zendeskgarden/svg-icons/src/16/smiley-stroke.svg?react';
import PaperclipIcon from '@zendeskgarden/svg-icons/src/16/paperclip.svg?react';
import SparkleIcon from '@zendeskgarden/svg-icons/src/16/sparkle-stroke.svg?react';

const Container = styled.div`
  background: white;
  border-top: 1px solid #d8dcde;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
`;

const ChannelRow = styled.div`
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ChannelSelector = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 14px;
`;

const TextAreaContainer = styled.div`
  padding: 0 20px;
  flex: 1;
`;

const Toolbar = styled.div`
  padding: 4px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ToolbarIcons = styled.div`
  display: flex;
  gap: 4px;
`;

export default function Composer() {
  return (
    <Container>
      <ChannelRow>
        <ChannelSelector>
          <CircleIcon style={{ width: '12px', height: '12px' }} />
          <span>Messaging</span>
          <ChevronDownIcon style={{ width: '12px', height: '12px' }} />
        </ChannelSelector>
        <Button isDanger isBasic size="small">
          End session
        </Button>
      </ChannelRow>

      <TextAreaContainer>
        <Textarea
          rows={3}
          defaultValue="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi ut augue sed risus iaculis semper in nec est. Sed aliquet ut ex non maximus."
          style={{ border: 'none', resize: 'none' }}
        />
      </TextAreaContainer>

      <Toolbar>
        <ToolbarIcons>
          <IconButton aria-label="Add note" size="small">
            <NotesIcon />
          </IconButton>
          <IconButton aria-label="Add emoji" size="small">
            <SmileyIcon />
          </IconButton>
          <IconButton aria-label="Attach file" size="small">
            <PaperclipIcon />
          </IconButton>
          <IconButton aria-label="AI writing assist" size="small">
            <SparkleIcon />
          </IconButton>
        </ToolbarIcons>
        <Button isBasic size="small">
          Send
        </Button>
      </Toolbar>
    </Container>
  );
}
