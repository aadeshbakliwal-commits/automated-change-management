import { useState, useMemo } from 'react';
import styled from 'styled-components';
import { Button } from '@zendeskgarden/react-buttons';
import { Field, Label, Input, Textarea, Select, Hint, Tiles, FileUpload, File, FileList } from '@zendeskgarden/react-forms';
import { Tag } from '@zendeskgarden/react-tags';
import { MD, SM, LG, XXL } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Stepper } from '@zendeskgarden/react-accordions';
import PaperclipIcon from '@zendeskgarden/svg-icons/src/16/paperclip.svg?react';
import XIcon from '@zendeskgarden/svg-icons/src/12/x-stroke.svg?react';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9f9;
`;


const ContentWrapper = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
  background: white;
`;

const MainColumn = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 40px;
  padding-bottom: 100px;
`;

const SheetContainer = styled.div`
  width: 420px;
  flex-shrink: 0;
  border-left: 1px solid ${PALETTE.grey[300]};
  overflow-y: auto;
  padding: 32px;
  padding-bottom: 100px;
`;

const StickyFooter = styled.div`
  position: fixed;
  bottom: 0;
  left: 56px;
  right: 0;
  background: white;
  border-top: 1px solid ${PALETTE.grey[300]};
  padding: 20px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 100;
`;

const SectionTitle = styled(LG)`
  font-weight: 600;
  margin-bottom: 24px;
  color: ${PALETTE.grey[800]};
`;

const StyledTiles = styled(Tiles)`
  margin-top: 8px;

  /* Grid layout for tiles */
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
`;

const SchedulingTiles = styled(Tiles)`
  margin-top: 8px;

  /* Grid layout for scheduling tiles */
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
`;

const FormSection = styled.div`
  margin-bottom: 32px;
`;

const OverviewSection = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const OverviewItem = styled.div`
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const ProcessList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ProcessItem = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
`;




interface ChangeRequestWizardProps {
  onCancel: () => void;
  onComplete?: (data: any) => void;
}

type ChangeType = 'standard' | 'normal' | 'emergency';

export default function ChangeRequestWizard({ onCancel, onComplete }: ChangeRequestWizardProps) {
  const [changeType, setChangeType] = useState<ChangeType | ''>('');
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [schedulingWindow, setSchedulingWindow] = useState<'off-peak' | 'weekend' | 'business' | 'custom'>('off-peak');

  // Calculate specific scheduling windows
  const getSchedulingWindows = () => {
    const now = new Date();
    const tonight = new Date(now);
    tonight.setHours(0, 0, 0, 0);
    tonight.setDate(tonight.getDate() + 1); // Tomorrow at midnight

    const tonightEnd = new Date(tonight);
    tonightEnd.setHours(4, 0, 0, 0);

    // Next weekend (Saturday)
    const weekend = new Date(now);
    const daysUntilSaturday = (6 - weekend.getDay() + 7) % 7 || 7;
    weekend.setDate(weekend.getDate() + daysUntilSaturday);
    weekend.setHours(8, 0, 0, 0);

    const weekendEnd = new Date(weekend);
    weekendEnd.setHours(12, 0, 0, 0);

    // Next business day morning
    const business = new Date(now);
    const currentDay = business.getDay();
    const currentHour = business.getHours();

    // If it's Friday after 5 PM or weekend, go to next Monday
    if (currentDay === 5 && currentHour >= 17) {
      business.setDate(business.getDate() + 3);
    } else if (currentDay === 6) {
      business.setDate(business.getDate() + 2);
    } else if (currentDay === 0) {
      business.setDate(business.getDate() + 1);
    } else if (currentHour >= 17) {
      business.setDate(business.getDate() + 1);
    }
    business.setHours(9, 0, 0, 0);

    const businessEnd = new Date(business);
    businessEnd.setHours(10, 0, 0, 0);

    return { tonight, tonightEnd, weekend, weekendEnd, business, businessEnd };
  };

  const windows = getSchedulingWindows();

  const formatWindowTime = (start: Date, end: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    };

    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} - ${end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} EST`;
  };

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

  const [attachments, setAttachments] = useState<File[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Mock template data
  const TEMPLATES = [
    {
      id: 'database-patch',
      name: 'Database Patch Template',
      description: 'Pre-approved process for routine database updates with automated rollback and 2-hour maintenance window.',
      keywords: ['database', 'patch', 'sql', 'migration', 'schema']
    },
    {
      id: 'auth-update',
      name: 'Auth Service Update',
      description: 'Standard change for authentication system updates with security review and zero-downtime rolling deployment.',
      keywords: ['auth', 'authentication', 'security', 'oauth', 'login', 'identity']
    },
    {
      id: 'infrastructure',
      name: 'Infrastructure Change',
      description: 'Normal change requiring CAB approval for infrastructure modifications with full impact assessment.',
      keywords: ['infrastructure', 'server', 'network', 'cloud', 'aws', 'kubernetes']
    },
    {
      id: 'api-deployment',
      name: 'API Deployment',
      description: 'Standard deployment template with automated testing, canary deployment, and instant rollback capability.',
      keywords: ['api', 'endpoint', 'service', 'microservice', 'deployment']
    },
    {
      id: 'emergency-patch',
      name: 'Emergency Security Patch',
      description: 'Emergency change for critical security vulnerabilities requiring expedited approval and immediate deployment.',
      keywords: ['emergency', 'critical', 'security', 'vulnerability', 'hotfix', 'urgent']
    }
  ];

  // Smart template recommendations based on input
  const recommendedTemplates = useMemo(() => {
    const searchText = `${formData.subject} ${formData.description}`.toLowerCase();

    if (!searchText.trim()) {
      // Default recommendations when nothing is typed
      return TEMPLATES.slice(0, 3);
    }

    // Score templates based on keyword matches
    const scored = TEMPLATES.map(template => {
      const score = template.keywords.reduce((acc, keyword) => {
        return acc + (searchText.includes(keyword) ? 1 : 0);
      }, 0);
      return { ...template, score };
    });

    // Sort by score and return top 3
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [formData.subject, formData.description]);

  // Calculate risk level based on form data
  const calculateRiskLevel = (): 'low' | 'medium' | 'high' => {
    if (changeType === 'emergency') return 'high';
    if (formData.affectedSystems.toLowerCase().includes('database')) return 'high';
    if (formData.priority === 'critical' || formData.urgency === 'urgent') return 'high';
    if (changeType === 'standard') return 'low';
    if (formData.priority === 'high' || formData.urgency === 'high') return 'medium';
    return 'low';
  };

  const riskLevel = calculateRiskLevel();

  const handleGenerateDetails = async () => {
    if (!formData.subject || !formData.description) {
      return;
    }

    setIsGenerating(true);

    // Simulate AI generation with a realistic delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock AI-generated suggestions based on the input
    const suggestions = {
      changeType: 'normal' as ChangeType,
      priority: 'medium',
      urgency: 'medium',
      implementationPlan: `1. Review current configuration\n2. Apply the changes described: ${formData.subject}\n3. Verify functionality\n4. Monitor for issues`,
      testPlan: `1. Verify the system operates as expected after changes\n2. Test all affected workflows\n3. Confirm no regression in existing functionality`,
      backoutPlan: `1. Document current state before changes\n2. If issues occur, revert to previous configuration\n3. Restore from backup if necessary\n4. Notify stakeholders of rollback`,
      affectedSystems: 'Production Environment',
      userImpact: 'Users may experience brief service interruption during deployment',
      expectedDowntime: '15 minutes'
    };

    // Populate the form with generated data
    setChangeType(suggestions.changeType);
    setFormData({
      ...formData,
      priority: suggestions.priority,
      urgency: suggestions.urgency,
      implementationPlan: suggestions.implementationPlan,
      testPlan: suggestions.testPlan,
      backoutPlan: suggestions.backoutPlan,
      affectedSystems: suggestions.affectedSystems,
      userImpact: suggestions.userImpact,
      expectedDowntime: suggestions.expectedDowntime
    });

    setIsGenerating(false);
  };

  const handleSubmit = () => {
    console.log('Creating change request:', { changeType, ...formData });
    onComplete?.({ changeType, ...formData });
  };

  return (
    <Container>
      <ContentWrapper>
        <MainColumn>
          <XXL style={{ marginBottom: 8 }}>Create change request</XXL>
          <MD style={{ color: PALETTE.grey[600], marginBottom: 32 }}>
            Complete the form below to create a new change request. All changes will be reviewed according to your organization's change management policy.
          </MD>

          <Stepper activeIndex={currentStep}>
            {/* Step 0: Basics */}
            <Stepper.Step>
              <Stepper.Label>Basics</Stepper.Label>
              <Stepper.Content>
              <FormSection>
                <Field>
                  <Label>Name</Label>
                  <Input
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Brief summary of the change"
                  />
                </Field>
              </FormSection>

              <FormSection>
                <Field>
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed explanation of what is changing and why..."
                    rows={6}
                  />
                </Field>
              </FormSection>

              <FormSection>
                <Field>
                  <Label>Attachments</Label>
                  <Hint>Add relevant documentation, diagrams, or supporting files for AI analysis</Hint>
                  <div style={{ marginTop: '4px' }} onClick={() => {
                    // Mock file attachments for demo
                    const mockFiles = [
                      { name: 'deployment-runbook.pdf', size: 245760, type: 'pdf' },
                      { name: 'architecture-diagram.png', size: 1024000, type: 'image' },
                      { name: 'rollback-procedures.docx', size: 51200, type: 'document' }
                    ];
                    setAttachments(mockFiles as any);
                  }}>
                    <FileUpload
                      accept="*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        setAttachments([...attachments, ...files]);
                      }}
                    >
                      <span>Choose files or drag and drop</span>
                    </FileUpload>
                  </div>
                  {attachments.length > 0 && (
                    <FileList style={{ marginTop: '12px' }}>
                      {attachments.map((file: any, index) => (
                        <div key={index} style={{ marginBottom: index < attachments.length - 1 ? '8px' : 0 }}>
                          <File type={file.type || 'generic'}>
                            {file.name}
                            <File.Close
                              aria-label="Remove file"
                              onClick={() => {
                                setAttachments(attachments.filter((_, i) => i !== index));
                              }}
                            />
                          </File>
                        </div>
                      ))}
                    </FileList>
                  )}
                </Field>
              </FormSection>

              </Stepper.Content>
            </Stepper.Step>

            {/* Step 1: Type & Priority */}
            <Stepper.Step>
              <Stepper.Label>Type & priority</Stepper.Label>
              <Stepper.Content>
              <SectionTitle>Classification</SectionTitle>

              <FormSection>
                <Field>
                  <Label>Change type</Label>
                  <StyledTiles
                    name="change-type"
                    value={changeType as string}
                    onChange={(e) => setChangeType(e.target.value as ChangeType)}
                  >
                  <Tiles.Tile value="standard">
                    <Tiles.Label>Standard</Tiles.Label>
                    <Tiles.Description>
                      Pre-approved, low risk changes with established procedures
                    </Tiles.Description>
                  </Tiles.Tile>
                  <Tiles.Tile value="normal">
                    <Tiles.Label>Normal</Tiles.Label>
                    <Tiles.Description>
                      Requires full Change Advisory Board review and approval
                    </Tiles.Description>
                  </Tiles.Tile>
                  <Tiles.Tile value="emergency">
                    <Tiles.Label>Emergency</Tiles.Label>
                    <Tiles.Description>
                      Critical issue requiring immediate implementation
                    </Tiles.Description>
                  </Tiles.Tile>
                </StyledTiles>
                </Field>
              </FormSection>

              {changeType === 'emergency' && (
                <FormSection>
                  <Field>
                    <Label>Reason for emergency</Label>
                    <Textarea
                      value={formData.emergencyReason}
                      onChange={(e) => setFormData({ ...formData, emergencyReason: e.target.value })}
                      placeholder="Explain why this requires immediate action..."
                      rows={4}
                    />
                    <Hint>
                      Required to justify bypass of normal approval process
                    </Hint>
                  </Field>
                </FormSection>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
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
              </Stepper.Content>
            </Stepper.Step>

            {/* Step 2: Change Plan */}
            <Stepper.Step>
              <Stepper.Label>Change plan</Stepper.Label>
              <Stepper.Content>
              <SectionTitle>Implementation details</SectionTitle>

              <FormSection>
                <Field>
                  <Label>Implementation plan</Label>
                  <Hint>Provide detailed steps for implementation</Hint>
                  <Textarea
                    value={formData.implementationPlan}
                    onChange={(e) => setFormData({ ...formData, implementationPlan: e.target.value })}
                    placeholder="Step-by-step instructions for executing this change..."
                    rows={8}
                  />
                </Field>
              </FormSection>

              <FormSection>
                <Field>
                  <Label>Test plan</Label>
                  <Hint>Define how to verify success</Hint>
                  <Textarea
                    value={formData.testPlan}
                    onChange={(e) => setFormData({ ...formData, testPlan: e.target.value })}
                    placeholder="How will you verify the change worked correctly..."
                    rows={6}
                  />
                </Field>
              </FormSection>

              <FormSection>
                <Field>
                  <Label>Backout plan</Label>
                  <Hint>
                    <strong>Required:</strong> Provide detailed rollback procedures
                  </Hint>
                  <Textarea
                    value={formData.backoutPlan}
                    onChange={(e) => setFormData({ ...formData, backoutPlan: e.target.value })}
                    placeholder="Critical rollback instructions if something goes wrong..."
                    rows={6}
                  />
                </Field>
              </FormSection>
              </Stepper.Content>
            </Stepper.Step>

            {/* Step 3: Scope & Schedule */}
            <Stepper.Step>
              <Stepper.Label>Scope & schedule</Stepper.Label>
              <Stepper.Content>
              <SectionTitle>Scheduling</SectionTitle>

              {changeType !== 'emergency' && (
                <>
                  <FormSection>
                    <Field>
                      <Label>Recommended window</Label>
                      <Hint style={{ marginBottom: 8 }}>
                        Select a recommended time window or choose custom
                      </Hint>
                      <SchedulingTiles
                        name="scheduling-window"
                        value={schedulingWindow}
                        onChange={(e) => {
                          const value = e.target.value as typeof schedulingWindow;
                          setSchedulingWindow(value);

                          // Auto-populate dates when selecting a preset window
                          if (value === 'off-peak') {
                            setFormData({
                              ...formData,
                              plannedStart: windows.tonight.toISOString().slice(0, 16),
                              plannedEnd: windows.tonightEnd.toISOString().slice(0, 16)
                            });
                          } else if (value === 'weekend') {
                            setFormData({
                              ...formData,
                              plannedStart: windows.weekend.toISOString().slice(0, 16),
                              plannedEnd: windows.weekendEnd.toISOString().slice(0, 16)
                            });
                          } else if (value === 'business') {
                            setFormData({
                              ...formData,
                              plannedStart: windows.business.toISOString().slice(0, 16),
                              plannedEnd: windows.businessEnd.toISOString().slice(0, 16)
                            });
                          }
                        }}
                      >
                        <Tiles.Tile value="off-peak">
                          <Tiles.Label>Off-peak hours (Recommended)</Tiles.Label>
                          <Tiles.Description>
                            {formatWindowTime(windows.tonight, windows.tonightEnd)}
                          </Tiles.Description>
                        </Tiles.Tile>
                        <Tiles.Tile value="weekend">
                          <Tiles.Label>Weekend</Tiles.Label>
                          <Tiles.Description>
                            {formatWindowTime(windows.weekend, windows.weekendEnd)}
                          </Tiles.Description>
                        </Tiles.Tile>
                        <Tiles.Tile value="business">
                          <Tiles.Label>Business hours</Tiles.Label>
                          <Tiles.Description>
                            {formatWindowTime(windows.business, windows.businessEnd)}
                          </Tiles.Description>
                        </Tiles.Tile>
                        <Tiles.Tile value="custom">
                          <Tiles.Label>Custom window</Tiles.Label>
                          <Tiles.Description>
                            Define specific times
                          </Tiles.Description>
                        </Tiles.Tile>
                      </SchedulingTiles>
                    </Field>
                  </FormSection>

                  {schedulingWindow === 'custom' && (
                    <FormSection>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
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
                  )}
                </>
              )}

              <SectionTitle style={{ marginTop: 40 }}>Impact assessment</SectionTitle>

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
                    rows={4}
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
              </Stepper.Content>
            </Stepper.Step>
          </Stepper>
        </MainColumn>

        {/* Overview Panel */}
        <SheetContainer>
          {currentStep === 0 ? (
            <>
              <MD isBold style={{ marginBottom: 24 }}>Templates</MD>

              {/* Recommended Templates */}
              {recommendedTemplates.length > 0 && (
                <div style={{ marginBottom: 32 }}>
                  <SM isBold style={{ display: 'block', marginBottom: 12, color: PALETTE.blue[700] }}>
                    Recommended for you
                  </SM>
                  <Tiles
                    name="sheet-template-recommended"
                    value={selectedTemplate}
                    onChange={(e) => {
                      setSelectedTemplate(e.target.value === selectedTemplate ? '' : e.target.value);
                    }}
                  >
                    {recommendedTemplates.map(template => (
                      <Tiles.Tile key={template.id} value={template.id} style={{ marginBottom: 12 }}>
                        <Tiles.Label>{template.name}</Tiles.Label>
                        <Tiles.Description>
                          {template.description}
                        </Tiles.Description>
                      </Tiles.Tile>
                    ))}
                  </Tiles>
                </div>
              )}

              {/* All Other Templates */}
              <div>
                <SM isBold style={{ display: 'block', marginBottom: 12 }}>
                  All other templates
                </SM>
                <Tiles
                  name="sheet-template-all"
                  value={selectedTemplate}
                  onChange={(e) => {
                    setSelectedTemplate(e.target.value === selectedTemplate ? '' : e.target.value);
                  }}
                >
                  {TEMPLATES.filter(t => !recommendedTemplates.find(r => r.id === t.id)).map(template => (
                    <Tiles.Tile key={template.id} value={template.id} style={{ marginBottom: 12 }}>
                      <Tiles.Label>{template.name}</Tiles.Label>
                      <Tiles.Description>
                        {template.description}
                      </Tiles.Description>
                    </Tiles.Tile>
                  ))}
                </Tiles>
              </div>
            </>
          ) : (
            <>
              <MD isBold style={{ marginBottom: 24 }}>Change overview</MD>

              {/* Selected Template */}
              {selectedTemplate && (
                <OverviewSection>
                  <SM isBold style={{ display: 'block', marginBottom: 8 }}>Template</SM>
                  <MD>{TEMPLATES.find(t => t.id === selectedTemplate)?.name}</MD>
                  <Button
                    isBasic
                    size="small"
                    style={{ marginTop: 8 }}
                    onClick={() => setSelectedTemplate('')}
                  >
                    Clear template
                  </Button>
                </OverviewSection>
              )}

          {/* Risk Assessment */}
          <OverviewSection>
            <SM isBold style={{ display: 'block', marginBottom: 8 }}>Risk assessment</SM>
            <Tag
              hue={riskLevel === 'high' ? 'red' : riskLevel === 'medium' ? 'orange' : 'green'}
            >
              <span>{riskLevel === 'high' ? 'High risk' : riskLevel === 'medium' ? 'Medium risk' : 'Low risk'}</span>
            </Tag>
            {formData.affectedSystems.toLowerCase().includes('database') && (
              <SM style={{ display: 'block', marginTop: 8, color: PALETTE.grey[600] }}>
                Database changes require additional DBA approval
              </SM>
            )}
          </OverviewSection>

          {/* Change Details Summary */}
          {(changeType || formData.priority || formData.urgency || formData.affectedSystems) && (
            <OverviewSection>
              <SM isBold style={{ display: 'block', marginBottom: 12 }}>Details</SM>
              {changeType && (
                <OverviewItem>
                  <SM style={{ display: 'block', color: PALETTE.grey[600], marginBottom: 4 }}>Type</SM>
                  <SM isBold style={{ textTransform: 'capitalize' }}>{changeType}</SM>
                </OverviewItem>
              )}
              {formData.priority && (
                <OverviewItem>
                  <SM style={{ display: 'block', color: PALETTE.grey[600], marginBottom: 4 }}>Priority</SM>
                  <SM isBold style={{ textTransform: 'capitalize' }}>{formData.priority}</SM>
                </OverviewItem>
              )}
              {formData.urgency && (
                <OverviewItem>
                  <SM style={{ display: 'block', color: PALETTE.grey[600], marginBottom: 4 }}>Urgency</SM>
                  <SM isBold style={{ textTransform: 'capitalize' }}>{formData.urgency}</SM>
                </OverviewItem>
              )}
              {formData.affectedSystems && (
                <OverviewItem>
                  <SM style={{ display: 'block', color: PALETTE.grey[600], marginBottom: 4 }}>Affected systems</SM>
                  <SM>{formData.affectedSystems}</SM>
                </OverviewItem>
              )}
            </OverviewSection>
          )}

          {/* Approval Process */}
          {changeType && (
            <OverviewSection>
              <SM isBold style={{ display: 'block', marginBottom: 16 }}>Approval process</SM>
              <ProcessList>
                <ProcessItem>
                  <SM style={{ color: PALETTE.grey[600], minWidth: 20 }}>1.</SM>
                  <div>
                    <SM isBold style={{ display: 'block' }}>Submit request</SM>
                    <SM style={{ display: 'block', color: PALETTE.grey[600] }}>Create and submit for review</SM>
                  </div>
                </ProcessItem>
                {changeType === 'standard' ? (
                  <ProcessItem>
                    <SM style={{ color: PALETTE.grey[600], minWidth: 20 }}>2.</SM>
                    <div>
                      <SM isBold style={{ display: 'block' }}>Auto-approved</SM>
                      <SM style={{ display: 'block', color: PALETTE.grey[600] }}>Ready for implementation</SM>
                    </div>
                  </ProcessItem>
                ) : changeType === 'emergency' ? (
                  <>
                    <ProcessItem>
                      <SM style={{ color: PALETTE.grey[600], minWidth: 20 }}>2.</SM>
                      <div>
                        <SM isBold style={{ display: 'block' }}>Emergency approval</SM>
                        <SM style={{ display: 'block', color: PALETTE.grey[600] }}>Manager review required</SM>
                      </div>
                    </ProcessItem>
                    <ProcessItem>
                      <SM style={{ color: PALETTE.grey[600], minWidth: 20 }}>3.</SM>
                      <div>
                        <SM isBold style={{ display: 'block' }}>Post-implementation review</SM>
                        <SM style={{ display: 'block', color: PALETTE.grey[600] }}>CAB reviews after deployment</SM>
                      </div>
                    </ProcessItem>
                  </>
                ) : (
                  <>
                    <ProcessItem>
                      <SM style={{ color: PALETTE.grey[600], minWidth: 20 }}>2.</SM>
                      <div>
                        <SM isBold style={{ display: 'block' }}>CAB review</SM>
                        <SM style={{ display: 'block', color: PALETTE.grey[600] }}>Change Advisory Board assessment</SM>
                      </div>
                    </ProcessItem>
                    <ProcessItem>
                      <SM style={{ color: PALETTE.grey[600], minWidth: 20 }}>3.</SM>
                      <div>
                        <SM isBold style={{ display: 'block' }}>Approval decision</SM>
                        <SM style={{ display: 'block', color: PALETTE.grey[600] }}>Approved or rejected</SM>
                      </div>
                    </ProcessItem>
                    <ProcessItem>
                      <SM style={{ color: PALETTE.grey[600], minWidth: 20 }}>4.</SM>
                      <div>
                        <SM isBold style={{ display: 'block' }}>Implementation</SM>
                        <SM style={{ display: 'block', color: PALETTE.grey[600] }}>Execute approved change</SM>
                      </div>
                    </ProcessItem>
                  </>
                )}
              </ProcessList>
            </OverviewSection>
              )}
            </>
          )}
        </SheetContainer>
      </ContentWrapper>

      <StickyFooter>
        <Button isBasic onClick={currentStep === 0 ? onCancel : () => setCurrentStep(currentStep - 1)}>
          {currentStep === 0 ? 'Cancel' : 'Back'}
        </Button>
        <Button
          isPrimary
          disabled={currentStep === 0 && (!formData.subject || !formData.description) || isGenerating}
          onClick={async () => {
            if (currentStep === 0) {
              // Generate AI details when moving from Step 0 to Step 1
              await handleGenerateDetails();
              setCurrentStep(currentStep + 1);
            } else if (currentStep === 3) {
              handleSubmit();
            } else {
              setCurrentStep(currentStep + 1);
            }
          }}
        >
          {isGenerating ? 'Generating...' : currentStep === 3 ? 'Create change request' : 'Next'}
        </Button>
      </StickyFooter>
    </Container>
  );
}
