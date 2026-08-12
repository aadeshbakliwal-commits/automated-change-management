import styled from "styled-components";
import { PALETTE, MD, SM, Tag, Anchor, Button } from "@zendesk-ui/react-components";
import { parseInstructionText } from "../../automation/instructionParser";
import { MOCK_ACTION_FLOWS } from "../../automation/mockData";

const AutomatableSpan = styled.span`
  background: ${PALETTE.purple[100]};
  color: ${PALETTE.purple[800]};
  border-radius: 4px;
  padding: 0 3px;
  cursor: pointer;
  border-bottom: 1px dashed ${PALETTE.purple[400]};

  &:hover {
    background: ${PALETTE.purple[200]};
  }
`;

const Hint = styled(SM)`
  display: block;
  color: ${PALETTE.purple[700]};
  margin-top: 4px;
`;

interface InstructionParserTextProps {
  text: string;
  onFlowClick?: (flowId: string) => void;
  showHints?: boolean;
}

export default function InstructionParserText({
  text,
  onFlowClick,
  showHints = true,
}: InstructionParserTextProps) {
  const segments = parseInstructionText(text);
  const hasAutomatable = segments.some((s) => s.isAutomatable);

  if (!hasAutomatable) {
    return <>{text}</>;
  }

  return (
    <>
      {segments.map((seg, i) =>
        seg.isAutomatable ? (
          <AutomatableSpan
            key={i}
            title={seg.label}
            onClick={() => seg.flowHint && onFlowClick?.(seg.flowHint)}
          >
            {seg.text}
          </AutomatableSpan>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
      {showHints && segments.some((s) => s.flowHint) && (
        <Hint>
          Automatable ·{" "}
          {segments
            .filter((s) => s.flowHint)
            .map((s) => {
              const flow = MOCK_ACTION_FLOWS.find((f) => f.id === s.flowHint);
              return flow ? (
                <Anchor
                  key={s.flowHint}
                  onClick={() => onFlowClick?.(s.flowHint!)}
                  style={{ fontSize: 12 }}
                >
                  {flow.name}
                </Anchor>
              ) : null;
            })}
        </Hint>
      )}
    </>
  );
}
