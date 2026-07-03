import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';

const Container = styled.div`
  padding: 16px;
  background: white;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 4px;
  margin-bottom: 16px;
`;

const Header = styled.div`
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 16px;
  color: ${PALETTE.grey[800]};
`;

const GaugeContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
`;

const ScoreCircle = styled.div<{ score: number }>`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: 700;
  background: ${props =>
    props.score >= 70 ? PALETTE.red[100] :
    props.score >= 40 ? PALETTE.yellow[100] :
    PALETTE.green[100]};
  color: ${props =>
    props.score >= 70 ? PALETTE.red[700] :
    props.score >= 40 ? PALETTE.yellow[700] :
    PALETTE.green[700]};
  border: 4px solid ${props =>
    props.score >= 70 ? PALETTE.red[400] :
    props.score >= 40 ? PALETTE.yellow[400] :
    PALETTE.green[400]};
`;

const RiskLabel = styled.div<{ score: number }>`
  font-weight: 600;
  font-size: 14px;
  color: ${props =>
    props.score >= 70 ? PALETTE.red[700] :
    props.score >= 40 ? PALETTE.yellow[700] :
    PALETTE.green[700]};
`;

const RiskDescription = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
  text-align: center;
`;

export default function RiskScoreGauge() {
  // Placeholder risk score (0-100)
  const riskScore = 35;

  const getRiskLevel = (score: number) => {
    if (score >= 70) return 'High Risk';
    if (score >= 40) return 'Medium Risk';
    return 'Low Risk';
  };

  return (
    <Container>
      <Header>Risk Assessment</Header>
      <GaugeContainer>
        <ScoreCircle score={riskScore}>{riskScore}</ScoreCircle>
        <RiskLabel score={riskScore}>{getRiskLevel(riskScore)}</RiskLabel>
        <RiskDescription>
          Based on system criticality, change scope, and timing
        </RiskDescription>
      </GaugeContainer>
    </Container>
  );
}
