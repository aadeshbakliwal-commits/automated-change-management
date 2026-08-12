import styled from "styled-components";
import { PALETTE, MD, SM, LG, Button, Tag } from "@zendesk-ui/react-components";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react";
import type { AutomationRecommendation } from "../../automation/types";
import AutomationFeedbackButtons from "./AutomationFeedbackButtons";

const Card = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &:last-child { border-bottom: none; }
`;

const CardHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
`;

const BenefitText = styled(SM)`
  color: ${PALETTE.green[800]};
  background: ${PALETTE.green[100]};
  padding: 6px 10px;
  border-radius: 6px;
  margin: 8px 0;
  display: block;
`;

const TagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
`;

interface AutomationRecommendationsCardProps {
  recommendations: AutomationRecommendation[];
  onSelect: (id: string) => void;
  onRunAutomation?: (flowId: string) => void;
}

export default function AutomationRecommendationsCard({
  recommendations,
  onSelect,
  onRunAutomation,
}: AutomationRecommendationsCardProps) {
  if (recommendations.length === 0) return null;

  return (
    <div>
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${PALETTE.grey[200]}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <SparkleIcon style={{ width: 16, height: 16, color: PALETTE.purple[600] }} />
          <LG style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
            Automation recommendations
          </LG>
        </div>
        <SM style={{ color: PALETTE.grey[600], margin: "4px 0 0 0" }}>
          Context-aware suggestions during playbook execution
        </SM>
      </div>
      {recommendations.map((rec) => (
        <Card key={rec.id}>
          <CardHeader>
            <MD style={{ fontWeight: 600, margin: 0, flex: 1 }}>{rec.title}</MD>
            <Tag hue="blue" size="small">
              <span>{Math.round(rec.confidence * 100)}%</span>
            </Tag>
          </CardHeader>
          {rec.patternStat && (
            <BenefitText>{rec.patternStat}</BenefitText>
          )}
          <BenefitText>{rec.benefit}</BenefitText>
          <TagsRow>
            {rec.tags.map((tag) => (
              <Tag key={tag.label} hue={tag.hue as "yellow"} size="small">
                <span>{tag.label}</span>
              </Tag>
            ))}
          </TagsRow>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            <Button size="small" isPrimary onClick={() => onSelect(rec.id)}>
              View details
            </Button>
            {rec.suggestedFlowId && onRunAutomation && (
              <Button
                size="small"
                isBasic
                onClick={() => onRunAutomation(rec.suggestedFlowId!)}
              >
                Run automation
              </Button>
            )}
          </div>
          <AutomationFeedbackButtons recommendationId={rec.id} />
        </Card>
      ))}
    </div>
  );
}
