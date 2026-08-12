// Planned tasks previewed per phase, so the requester can see up front what
// each current or upcoming phase will involve.
// Shared by the in-workspace Tasks card and the Tasks side panel.
// Type-only, so this stays a data module at runtime even though the panel it
// borrows the shape from imports these phases.
import type { LinkedTicket } from "./CustomTasksPanel";

export interface DraftPhaseTask {
  title: string;
  description: string;
  isAutomated?: boolean;
  // Work tracked in its own ticket: the task closes out with that ticket
  // rather than being ticked off here.
  linkedTicket?: LinkedTicket;
}

// Names the set of tasks a phase runs and says what finishing them achieves,
// so the list reads as the playbook's checklist for this step rather than a
// bare set of rows.
export interface DraftPhaseChecklist {
  title: string;
  description: string;
}

export const DRAFT_TASK_PHASE_CHECKLISTS: Record<string, DraftPhaseChecklist> =
  {
    Implementation: {
      title: "Access provisioning checklist",
      description:
        "Create the user's identity and grant the access approved in this request.",
    },
    Review: {
      title: "Change closure checklist",
      description:
        "Confirm the change is complete and attach the evidence before closing it.",
    },
    "Rolled back": {
      title: "Rollback checklist",
      description:
        "Remove the access this change granted and record why it was rolled back.",
    },
  };

export const DRAFT_TASK_PHASES: Record<string, DraftPhaseTask[]> = {
  Implementation: [
    {
      title: "Create identity record in Okta",
      description:
        "Provision the user's account in Okta as the source of identity.",
      isAutomated: true,
    },
    {
      title: "Assign requested AD/Okta group membership",
      description:
        "Add the user to the Active Directory and Okta groups approved in the request.",
      linkedTicket: {
        ticketNumber: "#2481",
        status: "Open",
        assignee: { name: "Dana Whitfield" },
      },
    },
    {
      title: "Trigger downstream sync to Google Workspace and SaaS apps",
      description:
        "Push the new identity and group membership to Google Workspace and connected SaaS apps.",
      isAutomated: true,
    },
    {
      title: "Notify requester with access summary",
      description: "Send the requester a summary of the access that was granted.",
    },
  ],
  Review: [
    {
      title: "Mark change as Implemented in ITSM",
      description:
        "Update the change status to Implemented in the ITSM system.",
      linkedTicket: {
        ticketNumber: "#2494",
        status: "Pending",
        assignee: { name: "Marco Reyes" },
      },
    },
    {
      title: "Send closure notification to requester and manager",
      description:
        "Notify the requester and their manager that the change is complete.",
    },
    {
      title: "Attach approval evidence and validation screenshots",
      description:
        "Add the approval evidence and validation screenshots to the change record.",
    },
  ],
  "Rolled back": [
    {
      title: "Remove user from assigned groups",
      description:
        "Take the user out of the AD and Okta groups added during provisioning.",
    },
    {
      title: "Revoke SaaS entitlements via SCIM",
      description:
        "Use SCIM to withdraw the entitlements synced to downstream SaaS apps.",
    },
    {
      title: "Log rollback reason in change record",
      description:
        "Record why the change was rolled back in the change record.",
    },
  ],
};

// Phases previewable from Draft, in order, including the current status.
export const DRAFT_PREVIEW_PHASES = [
  "Draft",
  "Implementation",
  "Review",
  "Rolled back",
] as const;

export const TASK_PHASE_ORDER = [
  "Draft",
  "Pending approval",
  "Scheduled",
  "Implementation",
  "Review",
  "Rolled back",
] as const;
