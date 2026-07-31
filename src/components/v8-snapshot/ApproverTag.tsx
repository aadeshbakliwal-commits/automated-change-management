import styled from 'styled-components';
import UserSoloIcon from '@zendeskgarden/svg-icons/src/12/user-solo-stroke.svg?react';
import UserGroupIcon from '@zendeskgarden/svg-icons/src/12/user-group-stroke.svg?react';

// Approver tags render consistently across the prototype as a rounded grey pill
// with a leading user/group avatar and the approver name. Values mirror the
// Figma "Parallel approvals" reference (tag/bg/default #e9ebed,
// bg/emphasis #68737d, tag/fg/default #49545c).
const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  padding: 2px 8px 2px 2px;
  border-radius: 16px;
  background: #e9ebed;
`;

const Avatar = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 100px;
  background: #68737d;
  color: #ffffff;
  flex-shrink: 0;

  svg {
    width: 12px;
    height: 12px;
  }
`;

const Name = styled.span`
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  color: #49545c;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

// The circular avatar shown at the start of every approver tag. Exported so
// editable comboboxes can inject the same avatar into their selected tags.
export function ApproverAvatar({ isGroup }: { isGroup?: boolean }) {
  return <Avatar>{isGroup ? <UserGroupIcon /> : <UserSoloIcon />}</Avatar>;
}

interface ApproverTagProps {
  name: string;
  isGroup?: boolean;
  className?: string;
}

export default function ApproverTag({ name, isGroup, className }: ApproverTagProps) {
  return (
    <Pill className={className}>
      <ApproverAvatar isGroup={isGroup} />
      <Name>{name}</Name>
    </Pill>
  );
}

// Inner content (avatar + name) without the pill wrapper — used as the
// `children` of Garden combobox tags, which already supply the pill styling.
export function ApproverTagContent({ name, isGroup }: ApproverTagProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
      <ApproverAvatar isGroup={isGroup} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {name}
      </span>
    </span>
  );
}
