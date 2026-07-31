import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Button, IconButton } from '@zendeskgarden/react-buttons';
import { Textarea } from '@zendeskgarden/react-forms';
import { Avatar } from '@zendeskgarden/react-avatars';
import SpeechBubbleIcon from '@zendeskgarden/svg-icons/src/16/speech-bubble-conversation-stroke.svg?react';
import XIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';

const Container = styled.div<{ isExpanded: boolean }>`
  position: sticky;
  bottom: 0;
  background: white;
  border-top: 1px solid ${PALETTE.grey[300]};
  transition: all 0.2s ease;
  z-index: 10;
`;

const CollapsedBar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: ${PALETTE.grey[100]};
  }
`;

const CollapsedText = styled.div`
  flex: 1;
  font-size: 13px;
  color: ${PALETTE.grey[600]};
`;

const ExpandedContent = styled.div`
  padding: 16px 20px;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const HeaderTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
`;

const ComposerArea = styled.div`
  display: flex;
  gap: 12px;
`;

const TextareaWrapper = styled.div`
  flex: 1;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
`;

interface StickyCommentBoxProps {
  onSubmit: (comment: string) => void;
}

export default function StickyCommentBox({ onSubmit }: StickyCommentBoxProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [comment, setComment] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isExpanded && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isExpanded]);

  const handleSubmit = () => {
    if (comment.trim()) {
      onSubmit(comment.trim());
      setComment('');
      setIsExpanded(false);
    }
  };

  const handleCancel = () => {
    setComment('');
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <Container isExpanded={false}>
        <CollapsedBar onClick={() => setIsExpanded(true)}>
          <Avatar size="extraextrasmall" backgroundColor="grey">
            <SpeechBubbleIcon />
          </Avatar>
          <CollapsedText>Add a comment...</CollapsedText>
        </CollapsedBar>
      </Container>
    );
  }

  return (
    <Container isExpanded={true}>
      <ExpandedContent>
        <Header>
          <HeaderTitle>
            <SpeechBubbleIcon />
            Add comment
          </HeaderTitle>
          <IconButton
            isBasic
            size="small"
            aria-label="Close comment box"
            onClick={handleCancel}
          >
            <XIcon />
          </IconButton>
        </Header>

        <ComposerArea>
          <Avatar size="extraextrasmall" backgroundColor="grey">
            <SpeechBubbleIcon />
          </Avatar>
          <TextareaWrapper>
            <Textarea
              ref={textareaRef}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your comment..."
              rows={4}
              minRows={4}
              maxRows={12}
              isResizable
            />
          </TextareaWrapper>
        </ComposerArea>

        <Actions>
          <Button isBasic size="small" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            isPrimary
            size="small"
            onClick={handleSubmit}
            disabled={!comment.trim()}
          >
            Post comment
          </Button>
        </Actions>
      </ExpandedContent>
    </Container>
  );
}
