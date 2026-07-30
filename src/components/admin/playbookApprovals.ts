import type { ApprovalStep } from "./approvalEditStore";

// The approvals a playbook ships with. Shared rather than inlined in the
// detail page, because the copilot has to check a proposed change against the
// approvers that actually exist.

export const PLAYBOOK_APPROVALS: {
  subject: string;
  description: string;
  steps: ApprovalStep[];
  cabRequirement: string;
} = {
  subject: "Approval requested: User Access Provisioning",
  description:
    "Description:\nPlease review and approve this access request. Your sign-off is required before provisioning can proceed.",
  steps: [
    {
      title: "Step 1",
      approvers: [{ role: "Line manager 1", hint: "Always required" }],
    },
    {
      title: "Step 2",
      approvers: [
        { role: "System owner 1", hint: "Required for privileged roles" },
        { role: "Line manager 2", hint: "Required for cross-team access" },
        { role: "System owner 2", hint: "Required for production systems" },
        {
          role: "Security reviewer",
          hint: "Required for elevated permissions",
        },
        {
          role: "IT operations",
          hint: "Required for infrastructure changes",
        },
      ],
    },
  ],
  cabRequirement: "Not required – pre-approved standard change",
};
