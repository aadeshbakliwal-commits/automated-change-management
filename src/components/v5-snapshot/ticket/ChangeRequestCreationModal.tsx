import { useState } from 'react';
import styled from 'styled-components';
import { Modal, Header, Body, Close } from '@zendeskgarden/react-modals';
import { Button } from '@zendeskgarden/react-buttons';
import { Field, Label, Input, Textarea, Select, Hint } from '@zendeskgarden/react-forms';
import { Well } from '@zendeskgarden/react-notifications';
import { Stepper } from '@zendeskgarden/react-accordions';
import { MD, SM, LG } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import LightbulbIcon from '@zendeskgarden/svg-icons/src/16/lightbulb-stroke.svg?react';

const ModalContent = styled.div`
  display: flex;
  gap: 24px;
  min-height: 600px;
`;

const FormColumn = styled.div`
  flex: 1;
  min-width: 0;
`;

const SidePanel = styled.div`
  width: 320px;
  flex-shrink: 0;
`;

const ChangeTypeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
`;

const ChangeTypeCard = styled.button<{ isSelected: boolean; type: 'standard' | 'normal' | 'emergency' }>`
  background: ${props => props.isSelected ?
    (props.type === 'emergency' ? 'rgba(204, 51, 64, 0.08)' :
     props.type === 'standard' ? 'rgba(3, 129, 83, 0.08)' :
     'rgba(31, 115, 183, 0.08)') :
    '#FFFFFF'};
  border: 2px solid ${props => props.isSelected ?
    (props.type === 'emergency' ? PALETTE.red[600] :
     props.type === 'standard' ? PALETTE.green[600] :
     PALETTE.blue[600]) :
    PALETTE.grey[300]};
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;

  &:hover {
    border-color: ${props =>
      props.type === 'emergency' ? PALETTE.red[600] :
      props.type === 'standard' ? PALETTE.green[600] :
      PALETTE.blue[600]};
  }
`;

const ChangeTypeTitle = styled.div`
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 4px;
  color: ${PALETTE.grey[800]};
`;

const ChangeTypeDescription = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[600]};
`;

const FormSection = styled.div`
  margin-bottom: 24px;
`;

const SectionTitle = styled(MD)`
  font-weight: 600;
  margin-bottom: 16px;
  color: ${PALETTE.grey[800]};
`;

const CopilotSuggestion = styled(Well)`
  padding: 16px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, rgba(226, 219, 237, 0.3) 0%, rgba(208, 218, 243, 0.3) 50%, rgba(246, 245, 244, 0.2) 100%);
  border: 1px solid rgba(226, 219, 237, 0.4);
`;

const SuggestionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`;

interface ChangeRequestCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ChangeType = 'standard' | 'normal' | 'emergency';

export default function ChangeRequestCreationModal({ isOpen, onClose }: ChangeRequestCreationModalProps) {
  const [changeType, setChangeType] = useState<ChangeType>('normal');
  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: '',
    urgency: '',
    implementationPlan: '',
    testPlan: '',
    backoutPlan: '',
    plannedStart: '',
    plannedEnd: '',
    expectedDowntime: '',
    userImpact: '',
    affectedSystems: '',
    emergencyReason: ''
  });

  const handleSubmit = () => {
    // Handle form submission
    console.log('Creating change request:', { changeType, ...formData });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal onClose={onClose} isLarge>
      <Header>
        <LG>Create change request</LG>
      </Header>
      <Close aria-label="Close modal" />
      <Body>
        <ModalContent>
          <FormColumn>
            {/* Change Type Selector */}
            <FormSection>
              <SectionTitle>Change type</SectionTitle>
              <ChangeTypeGrid>
                <ChangeTypeCard
                  isSelected={changeType === 'standard'}
                  type="standard"
                  onClick={() => setChangeType('standard')}
                >
                  <ChangeTypeTitle>Standard</ChangeTypeTitle>
                  <ChangeTypeDescription>
                    Pre-approved, low risk changes
                  </ChangeTypeDescription>
                </ChangeTypeCard>
                <ChangeTypeCard
                  isSelected={changeType === 'normal'}
                  type="normal"
                  onClick={() => setChangeType('normal')}
                >
                  <ChangeTypeTitle>Normal</ChangeTypeTitle>
                  <ChangeTypeDescription>
                    Requires full CAB review
                  </ChangeTypeDescription>
                </ChangeTypeCard>
                <ChangeTypeCard
                  isSelected={changeType === 'emergency'}
                  type="emergency"
                  onClick={() => setChangeType('emergency')}
                >
                  <ChangeTypeTitle>Emergency</ChangeTypeTitle>
                  <ChangeTypeDescription>
                    Immediate fix required
                  </ChangeTypeDescription>
                </ChangeTypeCard>
              </ChangeTypeGrid>
            </FormSection>

            {/* Stepper Sections */}
            <Stepper activeIndex={currentStep}>
              {/* Section 1: Basics & Classification */}
              <Stepper.Step>
                <Stepper.Label>Basics & classification</Stepper.Label>
                <Stepper.Content>
                  <FormSection>
                    <Field>
                      <Label>Subject</Label>
                      <Input
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Brief summary of the change"
                      />
                    </Field>
                  </FormSection>

                  <FormSection>
                    <Field>
                      <Label>Description / Reason for change</Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Detailed explanation of what is changing and why"
                        rows={4}
                      />
                    </Field>
                  </FormSection>

                  {changeType === 'emergency' && (
                    <FormSection>
                      <Field>
                        <Label>Reason for emergency</Label>
                        <Textarea
                          value={formData.emergencyReason}
                          onChange={(e) => setFormData({ ...formData, emergencyReason: e.target.value })}
                          placeholder="Explain why this requires immediate action"
                          rows={3}
                        />
                        <Hint>
                          Required for emergency changes to justify bypass of normal approval process
                        </Hint>
                      </Field>
                    </FormSection>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <Field>
                      <Label>Priority</Label>
                      <Select
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      >
                        <option value="">Select priority</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </Select>
                    </Field>

                    <Field>
                      <Label>Urgency</Label>
                      <Select
                        value={formData.urgency}
                        onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                      >
                        <option value="">Select urgency</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </Select>
                    </Field>
                  </div>

                  <div style={{ marginTop: '16px', textAlign: 'right' }}>
                    <Button onClick={() => setCurrentStep(1)}>Next</Button>
                  </div>
                </Stepper.Content>
              </Stepper.Step>

              {/* Section 2: The Change Plan */}
              <Stepper.Step>
                <Stepper.Label>The change plan</Stepper.Label>
                <Stepper.Content>
                  <FormSection>
                    <Field>
                      <Label>Implementation plan</Label>
                      <Textarea
                        value={formData.implementationPlan}
                        onChange={(e) => setFormData({ ...formData, implementationPlan: e.target.value })}
                        placeholder="Step-by-step instructions for executing this change..."
                        rows={6}
                      />
                      <Hint>Provide detailed steps for implementation</Hint>
                    </Field>
                  </FormSection>

                  <FormSection>
                    <Field>
                      <Label>Test plan</Label>
                      <Textarea
                        value={formData.testPlan}
                        onChange={(e) => setFormData({ ...formData, testPlan: e.target.value })}
                        placeholder="How will you verify the change worked correctly..."
                        rows={4}
                      />
                      <Hint>Define how to verify success</Hint>
                    </Field>
                  </FormSection>

                  <FormSection>
                    <Field>
                      <Label>Backout plan</Label>
                      <Textarea
                        value={formData.backoutPlan}
                        onChange={(e) => setFormData({ ...formData, backoutPlan: e.target.value })}
                        placeholder="Critical rollback instructions if something goes wrong..."
                        rows={4}
                      />
                      <Hint>
                        <strong>Required:</strong> Provide detailed rollback procedures
                      </Hint>
                    </Field>
                  </FormSection>

                  <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between' }}>
                    <Button isBasic onClick={() => setCurrentStep(0)}>Back</Button>
                    <Button onClick={() => setCurrentStep(2)}>Next</Button>
                  </div>
                </Stepper.Content>
              </Stepper.Step>

              {/* Section 3: Scope, Schedule & Systems */}
              <Stepper.Step>
                <Stepper.Label>Scope, schedule & systems</Stepper.Label>
                <Stepper.Content>
                  {changeType !== 'emergency' && (
                    <>
                      <FormSection>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <Field>
                            <Label>Planned start</Label>
                            <Input
                              type="datetime-local"
                              value={formData.plannedStart}
                              onChange={(e) => setFormData({ ...formData, plannedStart: e.target.value })}
                            />
                          </Field>

                          <Field>
                            <Label>Planned end</Label>
                            <Input
                              type="datetime-local"
                              value={formData.plannedEnd}
                              onChange={(e) => setFormData({ ...formData, plannedEnd: e.target.value })}
                            />
                          </Field>
                        </div>
                      </FormSection>
                    </>
                  )}

                  <FormSection>
                    <Field>
                      <Label>Expected downtime</Label>
                      <Input
                        value={formData.expectedDowntime}
                        onChange={(e) => setFormData({ ...formData, expectedDowntime: e.target.value })}
                        placeholder="e.g., None (rolling deployment), 15 minutes"
                      />
                    </Field>
                  </FormSection>

                  <FormSection>
                    <Field>
                      <Label>User impact</Label>
                      <Textarea
                        value={formData.userImpact}
                        onChange={(e) => setFormData({ ...formData, userImpact: e.target.value })}
                        placeholder="Describe how users will be affected during and after this change..."
                        rows={3}
                      />
                    </Field>
                  </FormSection>

                  <FormSection>
                    <Field>
                      <Label>Affected systems</Label>
                      <Input
                        value={formData.affectedSystems}
                        onChange={(e) => setFormData({ ...formData, affectedSystems: e.target.value })}
                        placeholder="e.g., Auth Service, API Gateway, User Database"
                      />
                      <Hint>Enter system names separated by commas</Hint>
                    </Field>
                  </FormSection>

                  <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between' }}>
                    <Button isBasic onClick={() => setCurrentStep(1)}>Back</Button>
                    <Button isPrimary onClick={handleSubmit}>Create change request</Button>
                  </div>
                </Stepper.Content>
              </Stepper.Step>
            </Stepper>
          </FormColumn>

          {/* Copilot Suggestions Side Panel */}
          <SidePanel>
            <MD isBold style={{ marginBottom: '16px' }}>Copilot suggestions</MD>

            <CopilotSuggestion>
              <SuggestionHeader>
                <LightbulbIcon style={{ color: PALETTE.purple[600] }} />
                <SM isBold style={{ margin: 0 }}>Scheduling recommendation</SM>
              </SuggestionHeader>
              <SM style={{ color: PALETTE.grey[600] }}>
                Based on similar changes, we recommend scheduling during off-peak hours (12 AM - 4 AM EST) to minimize user impact.
              </SM>
            </CopilotSuggestion>

            {formData.affectedSystems.toLowerCase().includes('database') && (
              <CopilotSuggestion>
                <SuggestionHeader>
                  <LightbulbIcon style={{ color: PALETTE.red[600] }} />
                  <SM isBold style={{ margin: 0 }}>Risk alert</SM>
                </SuggestionHeader>
                <SM style={{ color: PALETTE.grey[600] }}>
                  Database infrastructure modifications detected. This will be automatically flagged as High Risk and may require additional DBA approval.
                </SM>
              </CopilotSuggestion>
            )}

            {changeType === 'standard' && (
              <CopilotSuggestion>
                <SuggestionHeader>
                  <LightbulbIcon style={{ color: PALETTE.green[600] }} />
                  <SM isBold style={{ margin: 0 }}>Fast track</SM>
                </SuggestionHeader>
                <SM style={{ color: PALETTE.grey[600] }}>
                  Standard changes can be implemented immediately after creation without waiting for CAB review.
                </SM>
              </CopilotSuggestion>
            )}

            {formData.backoutPlan && (
              <CopilotSuggestion>
                <SuggestionHeader>
                  <LightbulbIcon style={{ color: PALETTE.blue[600] }} />
                  <SM isBold style={{ margin: 0 }}>Backout plan detected</SM>
                </SuggestionHeader>
                <SM style={{ color: PALETTE.grey[600] }}>
                  Good! A comprehensive backout plan reduces deployment risk by 34% based on historical data.
                </SM>
              </CopilotSuggestion>
            )}
          </SidePanel>
        </ModalContent>
      </Body>
    </Modal>
  );
}
