import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Accordion } from '@zendeskgarden/react-accordions';
import { Avatar } from '@zendeskgarden/react-avatars';
import UserIcon from '@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react';

const Container = styled.div`
  padding: 16px;
  background: white;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
`;

const Header = styled.div`
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 16px;
  color: ${PALETTE.grey[800]};
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CommentCount = styled.span`
  font-size: 12px;
  font-weight: 400;
  color: ${PALETTE.grey[600]};
`;

const CommentList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 300px;
  overflow-y: auto;
`;

const Comment = styled.div`
  display: flex;
  gap: 12px;
  padding: 12px;
  background: ${PALETTE.grey[100]};
  border-radius: 4px;
`;

const CommentContent = styled.div`
  flex: 1;
`;

const CommentAuthor = styled.div`
  font-weight: 600;
  font-size: 13px;
  color: ${PALETTE.grey[800]};
`;

const CommentTime = styled.span`
  font-weight: 400;
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  margin-left: 8px;
`;

const CommentText = styled.div`
  font-size: 13px;
  color: ${PALETTE.grey[700]};
  margin-top: 4px;
`;

// Placeholder comments/conversation
const COMMENTS = [
  {
    id: 1,
    author: 'Alice Chen',
    time: '2 hours ago',
    text: 'Started working on the database migration. Should be ready for review tomorrow.'
  },
  {
    id: 2,
    author: 'Bob Smith',
    time: '1 hour ago',
    text: 'Security scan passed. Approval from security team is granted.'
  },
  {
    id: 3,
    author: 'Carol Davis',
    time: '30 minutes ago',
    text: 'Confirmed staging environment is ready for deployment testing.'
  }
];

export default function MinimizedConversationThread() {
  return (
    <Container>
      <Header>
        Conversation
        <CommentCount>{COMMENTS.length} comments</CommentCount>
      </Header>
      <CommentList>
        {COMMENTS.map(comment => (
          <Comment key={comment.id}>
            <Avatar size="small" backgroundColor="grey">
              <UserIcon aria-hidden="true" />
            </Avatar>
            <CommentContent>
              <CommentAuthor>
                {comment.author}
                <CommentTime>{comment.time}</CommentTime>
              </CommentAuthor>
              <CommentText>{comment.text}</CommentText>
            </CommentContent>
          </Comment>
        ))}
      </CommentList>
    </Container>
  );
}
