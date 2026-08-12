export type AutomationType = "action_flow" | "custom_agent" | "manual";

export interface ActionFlow {
  id: string;
  name: string;
  description: string;
  category: "github" | "jira" | "identity" | "notification" | "custom";
  steps: FlowStep[];
  status: "published" | "draft" | "pending_approval";
  generatedByAi?: boolean;
}

export interface FlowStep {
  id: string;
  label: string;
  action: string;
  connector?: string;
}

export interface TaskAutomationLink {
  taskKey: string;
  phase: string;
  automationType: AutomationType;
  flowId?: string;
  agentName?: string;
  label: string;
}

export interface AutomationRecommendation {
  id: string;
  title: string;
  benefit: string;
  tags: Array<{ label: string; hue: string }>;
  rationale: string;
  insights: string[];
  nextSteps: string[];
  context: string;
  suggestedFlowId?: string;
  confidence: number;
  patternStat?: string;
}

export interface WorkflowState {
  id: string;
  name: string;
  description: string;
  order: number;
  isTerminal?: boolean;
}

export interface PlaybookRoleRule {
  roleId: string;
  roleName: string;
  canRunAutomation: boolean;
  canApproveAiFlows: boolean;
  skipPhases: string[];
}

export interface AdaptiveBranch {
  id: string;
  condition: string;
  action: string;
  status: "active" | "resolved" | "pending";
}
