import { Tag } from "@zendesk-ui/react-components";

export const PLAYBOOK_STATUSES = [
  "active",
  "draft",
  "inactive",
  "archived",
] as const;

export type PlaybookStatus = (typeof PLAYBOOK_STATUSES)[number];

const PLAYBOOK_STATUS_LABELS: Record<PlaybookStatus, string> = {
  active: "Active",
  draft: "Draft",
  inactive: "Inactive",
  archived: "Archived",
};

export default function PlaybookStatusTag({
  status,
}: {
  status: PlaybookStatus;
}) {
  return (
    <Tag size="medium" hue={status === "active" ? "green" : undefined}>
      <span>{PLAYBOOK_STATUS_LABELS[status]}</span>
    </Tag>
  );
}
