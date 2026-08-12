import { useState } from "react";
import styled from "styled-components";
import {
  XXL,
  LG,
  MD,
  SM,
  PALETTE,
  Breadcrumb,
  Button,
  Field,
  Input,
  Tag,
  Anchor,
} from "@zendesk-ui/react-components";
import FlowIcon from "@zendesk-ui/assets/icons/20px/flow-fill.svg?react";
import ChevronUpIcon from "@zendeskgarden/svg-icons/src/16/chevron-up-stroke.svg?react";
import ChevronDownIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";
import {
  loadWorkflowStates,
  reorderWorkflowStates,
  renameWorkflowState,
  saveWorkflowStates,
} from "../../automation/workflowStatesStore";
import type { WorkflowState } from "../../automation/types";

const PageWrapper = styled.div`
  padding: 32px 40px;
  max-width: 880px;
`;

const BreadcrumbSection = styled.div`
  margin-bottom: 16px;
  span { color: ${PALETTE.grey[700]}; }
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const PageTitle = styled(XXL).attrs({ tag: "h1" })`
  margin: 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 32px 0;
  max-width: 640px;
  line-height: 20px;
`;

const StateList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 32px;
`;

const StateRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  background: ${PALETTE.white};
`;

const OrderControls = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const OrderButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 6px;
  background: ${PALETTE.white};
  cursor: pointer;
  color: ${PALETTE.grey[700]};

  &:hover:not(:disabled) {
    background: ${PALETTE.grey[100]};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  svg { width: 14px; height: 14px; }
`;

const StateNumber = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${PALETTE.blue[100]};
  color: ${PALETTE.blue[700]};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
`;

const StateBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const StateMeta = styled(SM)`
  color: ${PALETTE.grey[600]};
  margin: 4px 0 0 0;
`;

const InfoCard = styled.div`
  padding: 20px 24px;
  border-radius: 12px;
  background: ${PALETTE.blue[100]};
  border: 1px solid ${PALETTE.blue[300]};
  margin-bottom: 32px;

  svg {
    width: 20px;
    height: 20px;
    color: ${PALETTE.blue[600]};
    margin-bottom: 8px;
  }
`;

const FooterActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 24px;
  border-top: 1px solid ${PALETTE.grey[300]};
`;

export default function WorkflowStates() {
  const [states, setStates] = useState<WorkflowState[]>(() => loadWorkflowStates());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  const moveUp = (index: number) => {
    if (index === 0) return;
    setStates(reorderWorkflowStates(states, index, index - 1));
    setIsDirty(true);
  };

  const moveDown = (index: number) => {
    if (index >= states.length - 1) return;
    setStates(reorderWorkflowStates(states, index, index + 1));
    setIsDirty(true);
  };

  const startEdit = (state: WorkflowState) => {
    setEditingId(state.id);
    setEditValue(state.name);
  };

  const commitEdit = (id: string) => {
    if (editValue.trim()) {
      setStates(renameWorkflowState(states, id, editValue.trim()));
      setIsDirty(true);
    }
    setEditingId(null);
  };

  const handleSave = () => {
    saveWorkflowStates(states);
    setIsDirty(false);
  };

  const handleCancel = () => {
    setStates(loadWorkflowStates());
    setIsDirty(false);
    setEditingId(null);
  };

  return (
    <PageWrapper>
      <BreadcrumbSection>
        <Breadcrumb aria-label="Breadcrumb">
          <Breadcrumb.Item href="#">Admin Center</Breadcrumb.Item>
          <Breadcrumb.Item href="#">IT service management</Breadcrumb.Item>
          <Breadcrumb.Item isCurrent>Workflow states</Breadcrumb.Item>
        </Breadcrumb>
      </BreadcrumbSection>

      <TitleRow>
        <PageTitle>Workflow states</PageTitle>
        <Tag hue="blue"><span>Configurable</span></Tag>
      </TitleRow>
      <PageDescription>
        Define the lifecycle states for change requests. Playbooks inherit these states
        without duplicating steps — reorder and rename states to match your organization's process.
      </PageDescription>

      <InfoCard>
        <FlowIcon aria-hidden="true" />
        <LG style={{ margin: "0 0 4px 0", fontWeight: 600 }}>Inherited by all playbooks</LG>
        <MD style={{ margin: 0, color: PALETTE.grey[700] }}>
          Changes here apply to every change playbook. Individual playbooks define tasks
          and approvals per state, not the states themselves.
        </MD>
      </InfoCard>

      <StateList>
        {states.map((state, index) => (
          <StateRow key={state.id}>
            <OrderControls>
              <OrderButton
                type="button"
                aria-label={`Move ${state.name} up`}
                disabled={index === 0}
                onClick={() => moveUp(index)}
              >
                <ChevronUpIcon />
              </OrderButton>
              <OrderButton
                type="button"
                aria-label={`Move ${state.name} down`}
                disabled={index === states.length - 1 || state.isTerminal}
                onClick={() => moveDown(index)}
              >
                <ChevronDownIcon />
              </OrderButton>
            </OrderControls>
            <StateNumber>{index + 1}</StateNumber>
            <StateBody>
              {editingId === state.id ? (
                <Field>
                  <Input
                    value={editValue}
                    autoFocus
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => commitEdit(state.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitEdit(state.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                  />
                </Field>
              ) : (
                <>
                  <MD style={{ fontWeight: 600, margin: 0 }}>
                    {state.name}
                    {state.isTerminal && (
                      <Tag hue="grey" size="small" style={{ marginLeft: 8 }}>
                        <span>Terminal</span>
                      </Tag>
                    )}
                  </MD>
                  <StateMeta>{state.description}</StateMeta>
                </>
              )}
            </StateBody>
            {editingId !== state.id && !state.isTerminal && (
              <Button isBasic size="small" onClick={() => startEdit(state)}>
                Rename
              </Button>
            )}
          </StateRow>
        ))}
      </StateList>

      <MD style={{ color: PALETTE.grey[600], marginBottom: 24 }}>
        Learn about{" "}
        <Anchor href="#">workflow state configuration</Anchor>
      </MD>

      {isDirty && (
        <FooterActions>
          <Button isBasic onClick={handleCancel}>Cancel</Button>
          <Button isPrimary onClick={handleSave}>Save changes</Button>
        </FooterActions>
      )}
    </PageWrapper>
  );
}
