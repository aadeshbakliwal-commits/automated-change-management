import type {
  ActionFlow,
  AutomationRecommendation,
  TaskAutomationLink,
  WorkflowState,
} from "./types";

export const MOCK_ACTION_FLOWS: ActionFlow[] = [
  {
    id: "flow-github-sync",
    name: "GitHub branch sync",
    description: "Creates a release branch and opens a PR from the approved change ticket.",
    category: "github",
    status: "published",
    steps: [
      { id: "s1", label: "Create branch", action: "github.create_branch", connector: "GitHub" },
      { id: "s2", label: "Open pull request", action: "github.open_pr", connector: "GitHub" },
      { id: "s3", label: "Link to change ticket", action: "zendesk.link_ticket", connector: "Zendesk" },
    ],
  },
  {
    id: "flow-jira-update",
    name: "Jira deployment tracker",
    description: "Updates linked Jira issues with deployment status and assignee.",
    category: "jira",
    status: "published",
    steps: [
      { id: "s1", label: "Find linked issues", action: "jira.search", connector: "Jira" },
      { id: "s2", label: "Transition to Deploying", action: "jira.transition", connector: "Jira" },
    ],
  },
  {
    id: "flow-okta-provision",
    name: "Okta identity provision",
    description: "Creates identity record and assigns approved group membership.",
    category: "identity",
    status: "published",
    steps: [
      { id: "s1", label: "Create Okta user", action: "okta.create_user", connector: "Okta" },
      { id: "s2", label: "Assign groups", action: "okta.assign_groups", connector: "Okta" },
      { id: "s3", label: "Trigger SaaS sync", action: "okta.sync_apps", connector: "Okta" },
    ],
  },
  {
    id: "flow-notify-closure",
    name: "Change closure notification",
    description: "Sends closure summary to requester and manager with evidence links.",
    category: "notification",
    status: "published",
    steps: [
      { id: "s1", label: "Compose summary", action: "ai.summarize_change", connector: "Admin Copilot" },
      { id: "s2", label: "Send email", action: "email.send", connector: "Email" },
    ],
  },
  {
    id: "flow-ai-deploy",
    name: "AI-generated staging deploy",
    description: "Copilot-generated flow: deploy to staging, run smoke tests, notify on failure.",
    category: "custom",
    status: "pending_approval",
    generatedByAi: true,
    steps: [
      { id: "s1", label: "Deploy to staging", action: "ci.deploy", connector: "GitHub Actions" },
      { id: "s2", label: "Run smoke tests", action: "ci.test", connector: "GitHub Actions" },
      { id: "s3", label: "Notify on failure", action: "slack.notify", connector: "Slack" },
      { id: "s4", label: "Update change status", action: "zendesk.update_ticket", connector: "Zendesk" },
    ],
  },
];

export const DEFAULT_WORKFLOW_STATES: WorkflowState[] = [
  { id: "draft", name: "Draft", description: "Change is being prepared", order: 0 },
  { id: "approvals", name: "Pending approval", description: "Awaiting approver sign-off", order: 1 },
  { id: "scheduled", name: "Scheduled", description: "Approved and scheduled for implementation", order: 2 },
  { id: "implementation", name: "Implementation", description: "Work in progress", order: 3 },
  { id: "review", name: "Review", description: "Post-implementation validation", order: 4 },
  { id: "closed", name: "Closed", description: "Change completed", order: 5, isTerminal: true },
];

export const DEFAULT_TASK_AUTOMATION_LINKS: TaskAutomationLink[] = [
  {
    taskKey: "Create identity record in Okta",
    phase: "Implementation",
    automationType: "action_flow",
    flowId: "flow-okta-provision",
    label: "Okta identity provision",
  },
  {
    taskKey: "Trigger downstream sync to Google Workspace and SaaS apps",
    phase: "Implementation",
    automationType: "action_flow",
    flowId: "flow-okta-provision",
    label: "Okta identity provision",
  },
  {
    taskKey: "Send closure notification to requester and manager",
    phase: "Review",
    automationType: "action_flow",
    flowId: "flow-notify-closure",
    label: "Change closure notification",
  },
  {
    taskKey: "Deploy API changes to staging",
    phase: "Implementation",
    automationType: "custom_agent",
    agentName: "Deploy assistant",
    label: "Custom agent: Deploy assistant",
  },
];

export const MOCK_RECOMMENDATIONS: AutomationRecommendation[] = [
  {
    id: "rec-github-sync",
    title: "Automate GitHub branch creation",
    benefit: "Saves ~25 min per change · 89% of similar changes used this flow",
    tags: [
      { label: "Pattern detected", hue: "yellow" },
      { label: "High confidence", hue: "green" },
    ],
    rationale:
      "This change type (application deployment) typically requires a release branch. 89% of similar Normal changes in the last quarter linked the GitHub branch sync flow.",
    insights: [
      "12 of 14 similar Auth Service changes used GitHub sync",
      "Average manual time: 28 minutes vs 3 minutes automated",
      "Rollback branch is created automatically when flow runs",
    ],
    nextSteps: [
      "Link the GitHub branch sync flow to the first implementation task",
      "Review the AI-generated deploy flow pending approval",
      "Run automation when entering Implementation stage",
    ],
    context: "142 similar Normal · Application deployment changes (Q2 FY26)",
    suggestedFlowId: "flow-github-sync",
    confidence: 0.89,
    patternStat: "89% used GitHub sync on similar changes",
  },
  {
    id: "rec-dba-approval",
    title: "Add secondary DBA approval before proceeding",
    benefit: "Could reduce deployment failures by 14%",
    tags: [
      { label: "Risk signal", hue: "red" },
      { label: "Adaptive", hue: "blue" },
    ],
    rationale:
      "Database schema changes without secondary DBA review showed a 14% higher rollback rate in the last two quarters.",
    insights: [
      "3 of 21 schema changes rolled back lacked DBA sign-off",
      "Policy allows optional DBA review for Normal changes",
    ],
    nextSteps: [
      "Add DBA approval gate before Implementation",
      "Link Jira deployment tracker for audit trail",
    ],
    context: "Database update playbook · Risk assessment matrix",
    confidence: 0.72,
  },
  {
    id: "rec-ai-deploy",
    title: "Review AI-generated staging deploy flow",
    benefit: "New flow ready for approval · matches your playbook steps",
    tags: [
      { label: "AI generated", hue: "purple" },
      { label: "Pending approval", hue: "yellow" },
    ],
    rationale:
      "Admin Copilot generated a staging deploy flow from your implementation tasks. It includes smoke tests and failure notifications.",
    insights: [
      "4 steps mapped from playbook implementation phase",
      "Uses existing GitHub Actions connector",
    ],
    nextSteps: [
      "Open AI Flow Approval portal to review steps",
      "Edit or reject individual steps before publishing",
    ],
    context: "Auth Service Upgrade playbook · Implementation phase",
    suggestedFlowId: "flow-ai-deploy",
    confidence: 0.85,
  },
];

export const PATTERN_STATS = [
  { pattern: "GitHub sync on app deployments", rate: 0.89, sampleSize: 142 },
  { pattern: "Okta provision on access requests", rate: 0.94, sampleSize: 87 },
  { pattern: "Jira tracker on infrastructure changes", rate: 0.76, sampleSize: 53 },
  { pattern: "Closure notification on Standard changes", rate: 0.91, sampleSize: 201 },
];
