// Planned tasks previewed per phase, so the requester can see up front what
// each current or upcoming phase will involve.
// Shared by the in-workspace Tasks card and the Tasks side panel.
export interface DraftPhaseTask {
  title: string;
  description: string;
}

export const DRAFT_TASK_PHASES: Record<string, DraftPhaseTask[]> = {
  Implementation: [
    {
      title: "Create identity record in Okta",
      description:
        "Provision the user's account in Okta as the source of identity.",
    },
    {
      title: "Assign requested AD/Okta group membership",
      description:
        "Add the user to the Active Directory and Okta groups approved in the request.",
    },
    {
      title: "Trigger downstream sync to Google Workspace and SaaS apps",
      description:
        "Push the new identity and group membership to Google Workspace and connected SaaS apps.",
    },
    {
      title: "Notify requester with access summary",
      description: "Send the requester a summary of the access that was granted.",
    },
  ],
  Review: [
    {
      title: "Review VPN service metrics",
      description:
        "Compare session stability, authentication errors, latency, and tunnel health with the pre-change baseline.",
    },
    {
      title: "Update the gateway maintenance runbook",
      description:
        "Document firmware behavior, validation results, and follow-up actions for the next gateway update.",
    },
    {
      title: "Close the maintenance communication",
      description:
        "Notify stakeholders that the change is complete and describe any remaining impact.",
    },
  ],
  "Rolled back": [
    {
      title: "Fail traffic back to the stable gateway",
      description:
        "Move production VPN traffic to the gateway running the previous firmware.",
    },
    {
      title: "Restore the saved gateway configuration",
      description:
        "Apply the pre-change configuration and confirm high-availability synchronization.",
    },
    {
      title: "Verify VPN connectivity after rollback",
      description:
        "Confirm remote-access sessions, site-to-site tunnels, routing, and authentication are stable.",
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
