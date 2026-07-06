import { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Accordion,
  Button,
  Combobox,
  ComboboxField as ComboField,
  IconButton,
  Option,
  PALETTE,
  SM,
  Tag,
} from "@zendesk-ui/react-components";
import EditIcon from "@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react";

const PanelContent = styled.div``;

const ActionButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e8eaec;
`;

const RISK_OPTIONS = ["Low", "Medium", "High"];

const riskHue = (level: string): "red" | "yellow" | "green" => {
  if (level.includes("High")) return "red";
  if (level.includes("Medium")) return "yellow";
  return "green";
};

interface RiskAssessmentGaugeProps {
  // "" means the risk level hasn't been set yet.
  riskLevel?: string;
  onRiskLevelChange?: (level: string) => void;
  startEditing?: boolean;
  onEditStarted?: () => void;
  readOnly?: boolean;
}

export default function RiskAssessmentGauge({
  riskLevel = "",
  onRiskLevelChange,
  startEditing,
  onEditStarted,
  readOnly = false,
}: RiskAssessmentGaugeProps) {
  const [isEditing, setIsEditing] = useState(false);
  // Pending selection — only persisted when the user confirms with Save.
  const [draftRisk, setDraftRisk] = useState(riskLevel);
  // Set when the user saves without picking a level.
  const [showError, setShowError] = useState(false);

  // Let the Details "Edit" button open this section straight into edit mode.
  useEffect(() => {
    if (startEditing) {
      setDraftRisk(riskLevel);
      setShowError(false);
      setIsEditing(true);
      onEditStarted?.();
    }
  }, [startEditing, onEditStarted, riskLevel]);

  const handleEdit = () => {
    setDraftRisk(riskLevel);
    setShowError(false);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!draftRisk) {
      setShowError(true);
      return;
    }
    onRiskLevelChange?.(draftRisk);
    setShowError(false);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setShowError(false);
    setIsEditing(false);
  };

  return (
    <Accordion level={4} isExpandable={false}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>Risk assessment</Accordion.Label>
          {!isEditing && !readOnly && (
            <IconButton
              aria-label="Edit risk assessment"
              size="small"
              isBasic
              onClick={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
            >
              <EditIcon />
            </IconButton>
          )}
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            {isEditing ? (
              <>
                <ComboField>
                  <ComboField.Label>Risk level</ComboField.Label>
                  <Combobox
                    isEditable={false}
                    validation={showError ? "error" : undefined}
                    onChange={(changes) => {
                      // selectionValue is only present on an actual selection
                      // change; other events (open/close/input) omit it, so
                      // ignore them to avoid clearing the pick.
                      if (typeof changes.selectionValue === "string") {
                        setDraftRisk(changes.selectionValue);
                        setShowError(false);
                      }
                    }}
                  >
                    {RISK_OPTIONS.map((option) => (
                      <Option
                        key={option}
                        value={option}
                        isSelected={draftRisk === option}
                      />
                    ))}
                  </Combobox>
                  {showError && (
                    <ComboField.Message validation="error">
                      Select a risk level
                    </ComboField.Message>
                  )}
                </ComboField>
                <ActionButtons>
                  <Button onClick={handleCancel}>Cancel</Button>
                  <Button isPrimary onClick={handleSave}>
                    Save
                  </Button>
                </ActionButtons>
              </>
            ) : riskLevel ? (
              <Tag hue={riskHue(riskLevel)} size="large">
                <span>{riskLevel}</span>
              </Tag>
            ) : (
              <SM style={{ color: PALETTE.grey[700] }}>
                Set the risk level before this change moves to the next status.
              </SM>
            )}
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
