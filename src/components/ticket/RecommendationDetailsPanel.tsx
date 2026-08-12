import styled from "styled-components";
import {
  Accordion,
  Button,
  LG,
  MD,
  PALETTE,
  SM,
  Tag,
  Well,
} from "@zendesk-ui/react-components";
import AutomationFeedbackButtons from "./AutomationFeedbackButtons";

const PanelContainer = styled.div`
  width: 360px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: white;
  border-left: 1px solid #d8dcde;
  overflow-y: auto;
`;

const PanelHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #d8dcde;
`;

const PanelContent = styled.div`
  flex: 1;
`;

const PaddedSection = styled.div`
  padding: 0 20px;
`;

const TopPaddedSection = styled.div`
  padding: 20px;
`;

const BottomPaddedSection = styled.div`
  padding: 0 20px 20px 20px;
`;

const Divider = styled.div`
  height: 1px;
  background: ${PALETTE.grey[300]};
  width: 100%;
`;

const Section = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  margin-bottom: 8px;
`;

const BenefitBox = styled.div`
  background: ${PALETTE.green[100]};
  border: 1px solid ${PALETTE.green[300]};
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 16px;
`;

const TagsRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid ${PALETTE.grey[200]};
`;

const AccordionContent = styled.div``;

interface RecommendationDetailsPanelProps {
  recommendation: {
    id: string;
    title: string;
    benefit: string;
    tags: Array<{ label: string; hue: string }>;
    rationale: string;
    insights: string[];
    nextSteps: string[];
    context: string;
  };
  onClose: () => void;
  onApproveAiFlow?: () => void;
}

export default function RecommendationDetailsPanel({
  recommendation,
  onClose,
  onApproveAiFlow,
}: RecommendationDetailsPanelProps) {
  return (
    <PanelContainer>
      <PanelHeader>
        <LG isBold>Recommendation details</LG>
      </PanelHeader>

      <PanelContent>
        <TopPaddedSection>
          <Section>
            <LG isBold style={{ marginBottom: "12px" }}>
              {recommendation.title}
            </LG>
            <BenefitBox>
              <MD isBold style={{ color: PALETTE.green[800] }}>
                {recommendation.benefit}
              </MD>
            </BenefitBox>
            <TagsRow>
              {recommendation.tags.map((tag, index) => (
                <Tag key={index} hue={tag.hue as any} size="small">
                  <span>{tag.label}</span>
                </Tag>
              ))}
            </TagsRow>
          </Section>

          <Section>
            <SectionTitle>Rationale</SectionTitle>
            <MD style={{ color: PALETTE.grey[700], lineHeight: "20px" }}>
              {recommendation.rationale}
            </MD>
          </Section>
        </TopPaddedSection>

        <Divider />

        <Accordion level={4}>
          <Accordion.Section>
            <Accordion.Header>
              <Accordion.Label>Supporting insights</Accordion.Label>
            </Accordion.Header>
            <Accordion.Panel>
              <AccordionContent>
                <MD style={{ color: PALETTE.grey[700] }}>
                  <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                    {recommendation.insights.map((insight, index) => (
                      <li key={index} style={{ marginBottom: "8px" }}>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </MD>
              </AccordionContent>
            </Accordion.Panel>
          </Accordion.Section>

          <Accordion.Section>
            <Accordion.Header>
              <Accordion.Label>Next steps</Accordion.Label>
            </Accordion.Header>
            <Accordion.Panel>
              <AccordionContent>
                <MD style={{ color: PALETTE.grey[700] }}>
                  <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
                    {recommendation.nextSteps.map((step, index) => (
                      <li key={index} style={{ marginBottom: "8px" }}>
                        {step}
                      </li>
                    ))}
                  </ol>
                </MD>
              </AccordionContent>
            </Accordion.Panel>
          </Accordion.Section>
        </Accordion>

        <PaddedSection>
          <Section>
            <Well>
              <SM style={{ color: PALETTE.grey[600], marginBottom: "4px" }}>
                Based on analysis of
              </SM>
              <MD>{recommendation.context}</MD>
            </Well>
          </Section>
        </PaddedSection>

        <BottomPaddedSection>
          <AutomationFeedbackButtons recommendationId={recommendation.id} />
          <ActionButtons>
            <Button onClick={onClose} style={{ flex: 1 }}>
              Dismiss
            </Button>
            {onApproveAiFlow ? (
              <Button isPrimary style={{ flex: 1 }} onClick={onApproveAiFlow}>
                Review AI flow
              </Button>
            ) : (
              <Button isPrimary style={{ flex: 1 }}>
                Take action
              </Button>
            )}
          </ActionButtons>
        </BottomPaddedSection>
      </PanelContent>
    </PanelContainer>
  );
}
