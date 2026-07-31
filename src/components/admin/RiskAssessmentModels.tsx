import { useState } from "react";
import styled from "styled-components";
import {
  Alert,
  Button,
  DEFAULT_THEME,
  Field,
  Input,
  MD,
  PALETTE,
  SM,
  Table,
  ToggleButton,
} from "@zendesk-ui/react-components";
import { AFFECTED_SYSTEMS } from "../affectedSystems";
import RiskPill from "../RiskPill";

// The three ways a policy can assign a risk level to a change request. Shared
// by the change process draft page and the component lab so both stay in sync.

const RISK_MODELS = [
  { id: "matrix", label: "Matrix-based" },
  { id: "rules", label: "Rule-based" },
  { id: "manual", label: "Manual" },
] as const;

type RiskModelId = (typeof RISK_MODELS)[number]["id"];

const RISK_LEVELS = ["Low", "Medium", "High"] as const;

type RiskLevel = (typeof RISK_LEVELS)[number];

const RISK_MATRIX_ROWS: {
  changeType: string;
  color: string;
  levels: [RiskLevel, RiskLevel, RiskLevel];
}[] = [
  {
    changeType: "Standard",
    color: PALETTE.green[600],
    levels: ["Low", "Low", "Medium"],
  },
  {
    changeType: "Normal",
    color: PALETTE.blue[600],
    levels: ["Low", "Medium", "High"],
  },
  {
    changeType: "Emergency",
    color: PALETTE.red[600],
    levels: ["Medium", "High", "High"],
  },
];

// Example conditions only — the shape follows the trigger builder: each row is
// a category, an operator, and a value, and the group runs the actions below
// it. Categories and values come from the request form and the affected
// systems catalog, so the example reads against real change data.
const RISK_CONDITIONS = [
  {
    category: "Affected systems",
    operator: "Is",
    value: AFFECTED_SYSTEMS[0],
  },
  { category: "Type", operator: "Is", value: "Emergency" },
  { category: "Severity", operator: "Is", value: "High" },
] as const;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
  margin-bottom: ${DEFAULT_THEME.space.base * 4}px;
`;

const ControlLabel = styled(SM).attrs({ tag: "span" })`
  margin: 0 ${DEFAULT_THEME.space.xxs} 0 0;
  color: ${PALETTE.grey[700]};
  font-weight: 600;
`;

const InteractiveModel = styled.div`
  position: relative;
  border-radius: ${DEFAULT_THEME.borderRadii.lg};
`;

// Shared by every preview so policy and lab spacing cannot drift apart. The
// matrix follows the compact table-card inset used by Approvals; rules need
// room for their nested condition cards.
const ModelContainer = styled.div<{ $model: Exclude<RiskModelId, "manual"> }>`
  padding: ${({ $model }) =>
    $model === "matrix"
      ? `${DEFAULT_THEME.space.xs} ${DEFAULT_THEME.space.base * 4}px`
      : `${DEFAULT_THEME.space.base * 6}px`};
  overflow: hidden;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.lg};

  tbody tr:last-child,
  tbody tr:last-child td {
    border-bottom: none;
  }
`;

// A transparent Garden button sits beside, rather than around, the rich table
// content. This keeps the table semantics available to assistive technology
// while making the full card a mouse and keyboard target.
const ModelCycleButton = styled(Button)`
  && {
    position: absolute;
    z-index: 1;
    inset: 0;
    width: 100%;
    height: 100%;
    min-width: 0;
    padding: 0;
    border: 0;
    border-radius: inherit;
    background: transparent;
    cursor: default;
  }

  &&:hover {
    background: transparent;
    box-shadow: none;
  }

  &&:focus,
  &&:focus-visible {
    background: transparent;
  }

  &&:focus-visible {
    outline: 2px solid ${PALETTE.blue[600]};
    outline-offset: 2px;
  }
`;

const RiskType = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
`;

const RiskTypeDot = styled.span<{ $color: string }>`
  width: ${DEFAULT_THEME.space.xs};
  height: ${DEFAULT_THEME.space.xs};
  flex: 0 0 auto;
  border-radius: 50%;
  background: ${({ $color }) => $color};
`;

// Rule-based risk, laid out like the trigger builder: condition rows above the
// actions they run.
const RuleGroups = styled.div`
  display: grid;
  gap: ${DEFAULT_THEME.space.lg};
  padding: ${DEFAULT_THEME.space.xs} 0;
`;

const RuleGroup = styled.div`
  display: grid;
  gap: ${DEFAULT_THEME.space.sm};
`;

const RuleGroupTitle = styled(MD).attrs({ tag: "h3" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
`;

const RuleCards = styled.div`
  display: grid;
  gap: ${DEFAULT_THEME.space.base * 4}px;
`;

const RuleCard = styled.div`
  width: 100%;
  max-width: 800px;
  box-sizing: border-box;
  padding: ${DEFAULT_THEME.space.base * 4}px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
`;

// Column ratio follows the trigger condition card: category, operator, value.
const RuleFields = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 250fr) minmax(0, 216fr) minmax(0, 250fr);
  gap: ${DEFAULT_THEME.space.xs};

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const RuleActionFields = styled(RuleFields)`
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const RuleField = styled(Field)`
  min-width: 0;
`;

function ReadOnlyRuleField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <RuleField>
      <Field.Label>{label}</Field.Label>
      <Input isCompact readOnly value={value} />
    </RuleField>
  );
}

function RiskModelControls({
  model,
  onModelChange,
}: {
  model: RiskModelId;
  onModelChange: (model: RiskModelId) => void;
}) {
  return (
    <Controls role="group" aria-label="Risk assessment models">
      <ControlLabel>Model</ControlLabel>
      {RISK_MODELS.map(({ id, label }) => (
        <ToggleButton
          key={id}
          size="small"
          isPressed={model === id}
          onClick={() => onModelChange(id)}
        >
          {label}
        </ToggleButton>
      ))}
    </Controls>
  );
}

/**
 * The selected model's configuration. Renders without an outer card so each
 * page can supply its own container.
 */
function RiskModelContent({ model }: { model: RiskModelId }) {
  if (model === "rules") {
    return (
      <RuleGroups>
        <RuleGroup>
          <RuleGroupTitle>Meet any of the following conditions</RuleGroupTitle>
          <RuleCards>
            {RISK_CONDITIONS.map(({ category, operator, value }) => (
              <RuleCard key={category}>
                <RuleFields>
                  <ReadOnlyRuleField label="Category" value={category} />
                  <ReadOnlyRuleField label="Operator" value={operator} />
                  <ReadOnlyRuleField label="Value" value={value} />
                </RuleFields>
              </RuleCard>
            ))}
          </RuleCards>
        </RuleGroup>

        <RuleGroup>
          <RuleGroupTitle>Actions</RuleGroupTitle>
          <RuleCard>
            <RuleActionFields>
              <ReadOnlyRuleField label="Category" value="Risk level" />
              <ReadOnlyRuleField label="Value" value="High" />
            </RuleActionFields>
          </RuleCard>
        </RuleGroup>
      </RuleGroups>
    );
  }

  if (model === "manual") {
    return (
      <Alert type="info">
        <Alert.Title>Risk is set manually</Alert.Title>
        This model has no matrix or rules. The change owner reviews each change
        and sets the risk level.
      </Alert>
    );
  }

  return (
    <Table>
      <Table.Head>
        <Table.HeaderRow>
          <Table.HeaderCell width="25%">Change type</Table.HeaderCell>
          <Table.HeaderCell width="25%">Low priority</Table.HeaderCell>
          <Table.HeaderCell width="25%">Medium priority</Table.HeaderCell>
          <Table.HeaderCell width="25%">High priority</Table.HeaderCell>
        </Table.HeaderRow>
      </Table.Head>
      <Table.Body>
        {RISK_MATRIX_ROWS.map(({ changeType, color, levels }) => (
          <Table.Row key={changeType}>
            <Table.Cell>
              <RiskType>
                <RiskTypeDot $color={color} aria-hidden="true" />
                {changeType}
              </RiskType>
            </Table.Cell>
            {levels.map((level, index) => (
              <Table.Cell key={`${changeType}-${RISK_LEVELS[index]}`}>
                <RiskPill level={level} />
              </Table.Cell>
            ))}
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}

/**
 * The policy page uses the full-card demo target. The component lab opts into
 * explicit controls so each model can be selected directly.
 */
export default function RiskAssessmentModels({
  showControls = false,
}: {
  showControls?: boolean;
}) {
  const [model, setModel] = useState<RiskModelId>("matrix");
  const modelIndex = RISK_MODELS.findIndex(({ id }) => id === model);
  const currentModel = RISK_MODELS[modelIndex];
  const nextModel = RISK_MODELS[(modelIndex + 1) % RISK_MODELS.length];

  return (
    <>
      {showControls && (
        <RiskModelControls model={model} onModelChange={setModel} />
      )}
      <InteractiveModel>
        {model === "manual" ? (
          <RiskModelContent model={model} />
        ) : (
          <ModelContainer $model={model}>
            <RiskModelContent model={model} />
          </ModelContainer>
        )}
        {!showControls && (
          <ModelCycleButton
            isBasic
            aria-label={`Current risk assessment model: ${currentModel.label}. Show ${nextModel.label}`}
            onClick={() => setModel(nextModel.id)}
          />
        )}
      </InteractiveModel>
    </>
  );
}
