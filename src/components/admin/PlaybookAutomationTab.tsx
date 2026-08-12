import { useState } from "react";
import styled from "styled-components";
import {
  PALETTE,
  MD,
  SM,
  LG,
  Button,
  Tag,
  Anchor,
  Field,
  Combobox,
  ComboboxField,
  Option,
} from "@zendesk-ui/react-components";
import FlowIcon from "@zendesk-ui/assets/icons/20px/flow-fill.svg?react";
import SparkleIcon from "@zendesk-ui/assets/icons/20px/sparkle-fill.svg?react";
import {
  MOCK_ACTION_FLOWS,
  DEFAULT_TASK_AUTOMATION_LINKS,
  PATTERN_STATS,
} from "../../automation/mockData";
import type { TaskAutomationLink, AutomationType } from "../../automation/types";
import InstructionParserText from "./InstructionParserText";
import InlineFlowBuilder from "./InlineFlowBuilder";
import AiFlowApprovalPortal from "./AiFlowApprovalPortal";

const Section = styled.section`
  margin-bottom: 32px;
`;

const SectionTitle = styled(LG)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const SectionDesc = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

const Card = styled.div`
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 12px;
`;

const TaskRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px;
  align-items: start;
  padding: 16px 0;
  border-bottom: 1px solid ${PALETTE.grey[200]};

  &:last-child { border-bottom: none; }
`;

const PatternGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
`;

const PatternCard = styled.div`
  padding: 16px;
  border-radius: 10px;
  background: ${PALETTE.green[100]};
  border: 1px solid ${PALETTE.green[300]};
`;

const PatternRate = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: ${PALETTE.green[800]};
`;

interface PlaybookTask {
  key: string;
  title: string;
  description: string;
  isAutomated?: boolean;
}

interface PlaybookAutomationTabProps {
  phases: Array<{ label: string; tasks: PlaybookTask[] }>;
  onOpenFlowBuilder?: () => void;
}

const AUTOMATION_TYPE_OPTIONS: { value: AutomationType; label: string }[] = [
  { value: "action_flow", label: "Action flow" },
  { value: "custom_agent", label: "Custom agent" },
  { value: "manual", label: "Manual only" },
];

export default function PlaybookAutomationTab({ phases }: PlaybookAutomationTabProps) {
  const [links, setLinks] = useState<TaskAutomationLink[]>(DEFAULT_TASK_AUTOMATION_LINKS);
  const [flowBuilderOpen, setFlowBuilderOpen] = useState(false);
  const [approvalFlowId, setApprovalFlowId] = useState<string | null>(null);
  const [selectedFlowForLink, setSelectedFlowForLink] = useState<string | null>(null);

  const pendingAiFlow = MOCK_ACTION_FLOWS.find((f) => f.status === "pending_approval");

  const getLinkForTask = (taskTitle: string, phase: string) =>
    links.find((l) => l.taskKey === taskTitle && l.phase === phase);

  const updateLink = (taskTitle: string, phase: string, updates: Partial<TaskAutomationLink>) => {
    const existing = getLinkForTask(taskTitle, phase);
    if (existing) {
      setLinks(links.map((l) =>
        l.taskKey === taskTitle && l.phase === phase ? { ...l, ...updates } : l,
      ));
    } else {
      setLinks([
        ...links,
        {
          taskKey: taskTitle,
          phase,
          automationType: "manual",
          label: "Manual",
          ...updates,
        },
      ]);
    }
  };

  return (
    <>
      <Section>
        <SectionTitle>Ticket-to-automation mapping</SectionTitle>
        <SectionDesc>
          Link each playbook task to an Action Flow, Custom Agent, or manual execution.
          Mappings carry through when a change ticket runs this playbook.
        </SectionDesc>
        {phases.map((phase) => (
          <Card key={phase.label}>
            <MD style={{ fontWeight: 600, margin: "0 0 12px 0" }}>{phase.label}</MD>
            {phase.tasks.map((task) => {
              const link = getLinkForTask(task.title, phase.label);
              return (
                <TaskRow key={task.key}>
                  <div>
                    <MD style={{ fontWeight: 500, margin: 0 }}>{task.title}</MD>
                    <SM style={{ color: PALETTE.grey[700], margin: "4px 0 0 0", display: "block" }}>
                      <InstructionParserText
                        text={task.description}
                        onFlowClick={(flowId) => setSelectedFlowForLink(flowId)}
                      />
                    </SM>
                    {link && link.automationType !== "manual" && (
                      <Tag hue="purple" size="small" style={{ marginTop: 8 }}>
                        <span>{link.label}</span>
                      </Tag>
                    )}
                  </div>
                  <Field style={{ minWidth: 200 }}>
                    <ComboboxField>
                      <Combobox
                        inputValue={link?.label ?? "Manual only"}
                        onChange={(changes) => {
                          const val = changes.selectionValue as AutomationType;
                          if (val === "action_flow") {
                            updateLink(task.title, phase.label, {
                              automationType: "action_flow",
                              flowId: "flow-github-sync",
                              label: "GitHub branch sync",
                            });
                          } else if (val === "custom_agent") {
                            updateLink(task.title, phase.label, {
                              automationType: "custom_agent",
                              agentName: "Deploy assistant",
                              label: "Custom agent: Deploy assistant",
                            });
                          } else {
                            updateLink(task.title, phase.label, {
                              automationType: "manual",
                              label: "Manual only",
                            });
                          }
                        }}
                      >
                        {AUTOMATION_TYPE_OPTIONS.map((opt) => (
                          <Option key={opt.value} value={opt.value}>
                            {opt.label}
                          </Option>
                        ))}
                      </Combobox>
                    </ComboboxField>
                  </Field>
                </TaskRow>
              );
            })}
          </Card>
        ))}
      </Section>

      <Section>
        <SectionTitle>Pattern learning</SectionTitle>
        <SectionDesc>
          Insights from similar changes — mock analytics showing adoption patterns.
        </SectionDesc>
        <PatternGrid>
          {PATTERN_STATS.map((p) => (
            <PatternCard key={p.pattern}>
              <PatternRate>{Math.round(p.rate * 100)}%</PatternRate>
              <SM style={{ color: PALETTE.green[800], margin: 0 }}>{p.pattern}</SM>
              <SM style={{ color: PALETTE.grey[600], margin: "4px 0 0 0" }}>
                {p.sampleSize} similar changes
              </SM>
            </PatternCard>
          ))}
        </PatternGrid>
      </Section>

      <Section>
        <SectionTitle>Available action flows</SectionTitle>
        <SectionDesc>
          Published flows and AI-generated flows awaiting approval.
        </SectionDesc>
        {MOCK_ACTION_FLOWS.map((flow) => (
          <Card key={flow.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <FlowIcon style={{ width: 16, height: 16, color: PALETTE.blue[600] }} />
                  <MD style={{ fontWeight: 600, margin: 0 }}>{flow.name}</MD>
                  {flow.generatedByAi && (
                    <Tag hue="purple" size="small"><span>AI generated</span></Tag>
                  )}
                  <Tag
                    hue={flow.status === "published" ? "green" : flow.status === "pending_approval" ? "yellow" : "grey"}
                    size="small"
                  >
                    <span>{flow.status.replace("_", " ")}</span>
                  </Tag>
                </div>
                <SM style={{ color: PALETTE.grey[700], margin: 0 }}>{flow.description}</SM>
                <SM style={{ color: PALETTE.grey[600], margin: "8px 0 0 0" }}>
                  {flow.steps.length} steps ·{" "}
                  <Anchor onClick={() => setSelectedFlowForLink(flow.id)}>View steps</Anchor>
                </SM>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {flow.status === "pending_approval" && (
                  <Button isPrimary size="small" onClick={() => setApprovalFlowId(flow.id)}>
                    Review
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
        <Button isBasic onClick={() => setFlowBuilderOpen(true)} style={{ marginTop: 8 }}>
          <SparkleIcon style={{ width: 16, height: 16, marginRight: 6 }} />
          Create new flow
        </Button>
      </Section>

      <InlineFlowBuilder
        isOpen={flowBuilderOpen}
        onClose={() => setFlowBuilderOpen(false)}
        onSave={() => setFlowBuilderOpen(false)}
      />

      {pendingAiFlow && approvalFlowId === pendingAiFlow.id && (
        <AiFlowApprovalPortal
          flow={pendingAiFlow}
          isOpen
          onClose={() => setApprovalFlowId(null)}
          onApprove={() => setApprovalFlowId(null)}
          onReject={() => setApprovalFlowId(null)}
        />
      )}
    </>
  );
}
