import styled from "styled-components";
import { Accordion, PALETTE, Tag } from "@zendesk-ui/react-components";
const PanelContent = styled.div``;

const GaugeContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
`;

const ScoreCircle = styled.div<{ score: number }>`
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  background: ${(props) =>
    props.score >= 70
      ? PALETTE.red[100]
      : props.score >= 40
        ? PALETTE.yellow[100]
        : PALETTE.green[100]};
  color: ${(props) =>
    props.score >= 70
      ? PALETTE.red[700]
      : props.score >= 40
        ? PALETTE.yellow[700]
        : PALETTE.green[700]};
  border: 2px solid
    ${(props) =>
      props.score >= 70
        ? PALETTE.red[300]
        : props.score >= 40
          ? PALETTE.yellow[300]
          : PALETTE.green[300]};
`;

const RiskLabel = styled.div<{ score: number }>`
  font-weight: 600;
  font-size: 14px;
  color: ${(props) =>
    props.score >= 70
      ? PALETTE.red[700]
      : props.score >= 40
        ? PALETTE.yellow[700]
        : PALETTE.green[700]};
`;

const RiskDescription = styled.div`
  font-size: 12px;
  color: #5c6970;
  text-align: center;
  line-height: 1.5;
`;

const Factors = styled.div`
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e8eaec;
  width: 100%;
`;

const Factor = styled.div`
  display: flex;
  gap: 16px;
  padding: 6px 0;
  font-size: 14px;
`;

const FactorLabel = styled.div`
  color: #5c6970;
  width: 92px;
  flex-shrink: 0;
`;

const FactorValue = styled.div`
  color: #293239;
`;

interface RiskAssessmentGaugeProps {
  score?: number;
}

export default function RiskAssessmentGauge({
  score = 35,
}: RiskAssessmentGaugeProps) {
  const getRiskLevel = (score: number) => {
    if (score >= 70) return "High risk";
    if (score >= 40) return "Medium risk";
    return "Low risk";
  };

  const getRiskHue = (score: number): "red" | "yellow" | "green" => {
    if (score >= 70) return "red";
    if (score >= 40) return "yellow";
    return "green";
  };

  return (
    <Accordion level={4} isExpandable={false}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>Risk assessment</Accordion.Label>
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            <GaugeContainer>
              <Tag hue={getRiskHue(score)} size="large">
                <span>{getRiskLevel(score)}</span>
              </Tag>
              <RiskDescription>
                Based on system criticality, change scope, timing, and
                historical data
              </RiskDescription>
            </GaugeContainer>
            <Factors>
              <Factor>
                <FactorLabel>System Criticality</FactorLabel>
                <FactorValue>Medium</FactorValue>
              </Factor>
              <Factor>
                <FactorLabel>Change Scope</FactorLabel>
                <FactorValue>Limited</FactorValue>
              </Factor>
              <Factor>
                <FactorLabel>Timing</FactorLabel>
                <FactorValue>Off-Peak</FactorValue>
              </Factor>
              <Factor>
                <FactorLabel>Historical Success</FactorLabel>
                <FactorValue>95%</FactorValue>
              </Factor>
            </Factors>
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
