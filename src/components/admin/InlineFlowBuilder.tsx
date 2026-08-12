import { useState } from "react";
import styled from "styled-components";
import {
  PALETTE,
  MD,
  SM,
  LG,
  Button,
  Field,
  Input,
  Tag,
} from "@zendesk-ui/react-components";
import FlowIcon from "@zendesk-ui/assets/icons/20px/flow-fill.svg?react";
import PlusIcon from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react";
import type { ActionFlow, FlowStep } from "../../automation/types";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  justify-content: flex-end;
`;

const Panel = styled.div`
  width: 480px;
  max-width: 100%;
  height: 100%;
  background: ${PALETTE.white};
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.12);
`;

const PanelHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid ${PALETTE.grey[300]};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const PanelBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;

const PanelFooter = styled.div`
  padding: 20px 24px;
  border-top: 1px solid ${PALETTE.grey[300]};
  display: flex;
  justify-content: flex-end;
  gap: 12px;
`;

const StepCard = styled.div`
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
`;

const ConnectorTag = styled(Tag)`
  margin-top: 6px;
`;

interface InlineFlowBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (flow: Partial<ActionFlow>) => void;
  initialFlow?: Partial<ActionFlow>;
}

export default function InlineFlowBuilder({
  isOpen,
  onClose,
  onSave,
  initialFlow,
}: InlineFlowBuilderProps) {
  const [name, setName] = useState(initialFlow?.name ?? "New action flow");
  const [description, setDescription] = useState(initialFlow?.description ?? "");
  const [steps, setSteps] = useState<FlowStep[]>(
    initialFlow?.steps ?? [
      { id: "new-1", label: "Trigger on task start", action: "zendesk.task_started", connector: "Zendesk" },
    ],
  );

  if (!isOpen) return null;

  const addStep = () => {
    setSteps([
      ...steps,
      {
        id: `new-${Date.now()}`,
        label: "New step",
        action: "custom.action",
        connector: "Custom",
      },
    ]);
  };

  return (
    <Overlay onClick={onClose}>
      <Panel onClick={(e) => e.stopPropagation()}>
        <PanelHeader>
          <FlowIcon aria-hidden="true" />
          <div>
            <LG style={{ margin: 0, fontWeight: 600 }}>Action flow builder</LG>
            <SM style={{ color: PALETTE.grey[600], margin: 0 }}>
              Build or edit a flow linked to playbook tasks
            </SM>
          </div>
        </PanelHeader>
        <PanelBody>
          <Field style={{ marginBottom: 20 }}>
            <Field.Label>Flow name</Field.Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field style={{ marginBottom: 24 }}>
            <Field.Label>Description</Field.Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <MD style={{ fontWeight: 600, marginBottom: 12 }}>Steps</MD>
          {steps.map((step, index) => (
            <StepCard key={step.id}>
              <SM style={{ color: PALETTE.grey[600], margin: "0 0 4px 0" }}>
                Step {index + 1}
              </SM>
              <Input
                value={step.label}
                onChange={(e) =>
                  setSteps(steps.map((s) =>
                    s.id === step.id ? { ...s, label: e.target.value } : s,
                  ))
                }
              />
              <ConnectorTag hue="blue" size="small">
                <span>{step.connector}</span>
              </ConnectorTag>
            </StepCard>
          ))}
          <Button isBasic onClick={addStep}>
            <PlusIcon style={{ width: 14, height: 14, marginRight: 6 }} />
            Add step
          </Button>
        </PanelBody>
        <PanelFooter>
          <Button isBasic onClick={onClose}>Cancel</Button>
          <Button
            isPrimary
            onClick={() =>
              onSave({
                name,
                description,
                steps,
                category: "custom",
                status: "draft",
              })
            }
          >
            Save flow
          </Button>
        </PanelFooter>
      </Panel>
    </Overlay>
  );
}
