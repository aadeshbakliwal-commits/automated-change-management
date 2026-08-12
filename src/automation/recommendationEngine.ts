import { MOCK_RECOMMENDATIONS } from "./mockData";
import type { AutomationRecommendation } from "./types";

export interface RecommendationContext {
  changeType?: string;
  stage?: string;
  playbookId?: string;
  hasDatabaseChange?: boolean;
  hasPendingAiFlow?: boolean;
}

export function getRecommendationsForContext(
  context: RecommendationContext,
): AutomationRecommendation[] {
  const results: AutomationRecommendation[] = [];

  if (context.stage === "Implementation" || context.stage === "Draft") {
    results.push(MOCK_RECOMMENDATIONS[0]);
  }

  if (context.hasDatabaseChange) {
    results.push(MOCK_RECOMMENDATIONS[1]);
  }

  if (context.hasPendingAiFlow !== false) {
    results.push(MOCK_RECOMMENDATIONS[2]);
  }

  if (results.length === 0) {
    return MOCK_RECOMMENDATIONS.slice(0, 2);
  }

  return results;
}

export function getRecommendationById(id: string): AutomationRecommendation | undefined {
  return MOCK_RECOMMENDATIONS.find((r) => r.id === id);
}
