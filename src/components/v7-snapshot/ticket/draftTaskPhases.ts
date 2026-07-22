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
      title: "Verify gateway health and backup configuration",
      description:
        "Confirm the high-availability pair is healthy, the running configuration is backed up, and the rollback image is available.",
    },
    {
      title: "Upgrade the standby VPN gateway",
      description:
        "Install the approved firmware on the standby gateway and wait for it to rejoin the high-availability pair.",
    },
    {
      title: "Validate the upgraded standby gateway",
      description:
        "Check firmware integrity, tunnel status, routing, authentication, CPU, and memory.",
    },
    {
      title: "Fail traffic over to the upgraded gateway",
      description:
        "Move production VPN traffic to the upgraded gateway and confirm sessions reconnect.",
    },
    {
      title: "Approve the second gateway upgrade",
      description:
        "Review the failover results and confirm the change can continue.",
    },
    {
      title: "Upgrade the former active gateway",
      description:
        "Install the firmware, restore the high-availability pair, and confirm configuration synchronization.",
    },
    {
      title: "Monitor VPN service health",
      description:
        "Track active sessions, tunnel failures, authentication errors, latency, and packet loss throughout the change.",
    },
    {
      title: "Update the change record",
      description:
        "Record timestamps, test results, incidents, and rollback decisions as the work progresses.",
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
