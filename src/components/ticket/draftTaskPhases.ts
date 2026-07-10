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
      title: "Complete pre-deployment testing",
      description:
        "Verify all test cases pass in staging — unit, integration, and end-to-end flows.",
    },
    {
      title: "Deploy API changes to staging",
      description:
        "Deploy the updated authentication endpoints to staging for final validation.",
    },
    {
      title: "Validate OAuth 2.0 flows in staging",
      description:
        "Confirm login, token refresh, and logout work with the updated authentication flow.",
    },
    {
      title: "Deploy to production",
      description: "Execute the deployment runbook and monitor for errors.",
    },
    {
      title: "Enable OAuth 2.0 for pilot traffic",
      description:
        "Turn on the OAuth 2.0 feature flag for a small group of production clients.",
    },
    {
      title: "Monitor authentication health",
      description:
        "Track authentication errors, latency, and token failures during the pilot.",
    },
    {
      title: "Expand rollout to all clients",
      description:
        "Increase OAuth 2.0 traffic after the pilot meets the rollout criteria.",
    },
    {
      title: "Confirm OAuth 1.0 fallback",
      description:
        "Verify the legacy authentication flow remains available during the transition.",
    },
  ],
  Review: [
    {
      title: "Update runbook documentation",
      description:
        "Document changes to authentication endpoints and token formats for downstream consumers.",
    },
    {
      title: "Notify stakeholders",
      description: "Send a deployment notification to all affected teams.",
    },
  ],
  "Rolled back": [
    {
      title: "Disable OAuth 2.0 feature flag",
      description:
        "Flip auth.oauth2.enabled to false in LaunchDarkly to revert to OAuth 1.0.",
    },
    {
      title: "Run database rollback scripts",
      description:
        "Execute db/rollback/oauth_v1_revert.sql to restore the previous auth schema.",
    },
    {
      title: "Verify authentication restored",
      description:
        "Confirm login, token refresh, and logout work on OAuth 1.0 after rollback.",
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
