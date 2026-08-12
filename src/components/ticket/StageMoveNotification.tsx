import styled from "styled-components";
import { DEFAULT_THEME, Notification } from "@zendesk-ui/react-components";

// Two or more moves read as a list rather than a run-on line. Bedrock strips
// list styling, so the bullets are asked for explicitly.
const MoveList = styled.ul`
  margin: 0;
  padding-left: ${DEFAULT_THEME.space.md};
  list-style: disc;
`;

/**
 * The one message that reports a stage rearranging the Details tab, shared by
 * the ticket and the lab that tries alternatives to it.
 */
export default function StageMoveNotification({
  title,
  moves,
  onClose,
}: {
  title: string;
  moves: string[];
  onClose: () => void;
}) {
  return (
    <Notification type="success" style={{ maxWidth: 380 }}>
      <Notification.Title>{title}</Notification.Title>
      {/* A step that leaves the tab alone has nothing to add: the title already
          says the step landed. */}
      {moves.length === 1 && (
        <Notification.Paragraph>{moves[0]}.</Notification.Paragraph>
      )}
      {moves.length > 1 && (
        <MoveList>
          {moves.map((move) => (
            <li key={move}>{move}</li>
          ))}
        </MoveList>
      )}
      <Notification.Close aria-label="Close" onClick={onClose} />
    </Notification>
  );
}
