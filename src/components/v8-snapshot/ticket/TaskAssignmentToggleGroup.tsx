import styled from "styled-components";
import { ToggleButton } from "@zendesk-ui/react-components";

import BotSparkleIcon from "@zendeskgarden/svg-icons/src/16/bot-sparkle-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import InboxIcon from "@zendeskgarden/svg-icons/src/16/inbox-stroke.svg?react";
import type {
  TaskAssignmentCounts,
  TaskAssignmentFilter,
} from "./taskAssignment";
import { hasAssignedTasks } from "./taskAssignment";

const OPTIONS = [
  {
    value: null,
    label: "All",
    compactLabel: "All",
    accessibleLabel: "All tasks",
    Icon: null,
  },
  {
    value: "ai",
    label: "AI",
    compactLabel: "AI",
    accessibleLabel: "Assigned to AI",
    Icon: BotSparkleIcon,
  },
  {
    value: "people",
    label: "User",
    compactLabel: "User",
    accessibleLabel: "Assigned to users",
    Icon: UserGroupIcon,
  },
  {
    value: "single",
    label: "Unassigned",
    compactLabel: "Unassigned",
    accessibleLabel: "Unassigned single tasks",
    Icon: InboxIcon,
  },
] as const;

const Group = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const ButtonIcon = styled.span`
  display: inline-flex;
  margin-right: 6px;
  vertical-align: middle;

  svg {
    width: 16px;
    height: 16px;
  }
`;

const Count = styled.span`
  margin-left: 6px;
  font-variant-numeric: tabular-nums;
`;

export default function TaskAssignmentToggleGroup({
  value,
  counts,
  onChange,
  isCompact = false,
}: {
  value: TaskAssignmentFilter;
  counts: TaskAssignmentCounts;
  onChange: (value: TaskAssignmentFilter) => void;
  isCompact?: boolean;
}) {
  if (!hasAssignedTasks(counts)) return null;

  const effectiveValue = value !== null && counts[value] === 0 ? null : value;
  const visibleOptions = OPTIONS.filter(
    (option) => option.value === null || counts[option.value] > 0,
  );

  return (
    <Group
      role="group"
      aria-label="Filter tasks by assignment"
      onClick={(event) => event.stopPropagation()}
    >
      {visibleOptions.map((option) => {
        const Icon = option.Icon;
        const count =
          option.value === null
            ? counts.ai + counts.people + counts.single
            : counts[option.value];
        const isPressed = effectiveValue === option.value;

        return (
          <ToggleButton
            key={option.value}
            size="small"
            isPressed={isPressed}
            aria-label={`${option.accessibleLabel}, ${count} ${
              count === 1 ? "task" : "tasks"
            }`}
            onClick={() => onChange(isPressed ? null : option.value)}
          >
            {Icon && (
              <ButtonIcon>
                <Icon aria-hidden="true" />
              </ButtonIcon>
            )}
            {isCompact ? option.compactLabel : option.label}
            <Count>{count}</Count>
          </ToggleButton>
        );
      })}
    </Group>
  );
}
