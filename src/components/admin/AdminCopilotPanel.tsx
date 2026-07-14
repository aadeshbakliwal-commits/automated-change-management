import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { XL, MD, SM } from '@zendeskgarden/react-typography';
import HistoryIcon from '@zendeskgarden/svg-icons/src/16/history-stroke.svg?react';
import EditIcon from '@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react';
import XIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';
import ArrowIcon from '@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react';
import CopilotUserMessage from './CopilotUserMessage';
import CopilotAssistantMessage from './CopilotAssistantMessage';
import CopilotLoadingMessage from './CopilotLoadingMessage';
import CopilotPreviewCard from './CopilotPreviewCard';
import CopilotActionButtons from './CopilotActionButtons';

const PanelContainer = styled.div<{ $hasMessages: boolean }>`
  width: 360px;
  height: 100%;
  background: ${PALETTE.white};
  display: flex;
  flex-direction: column;
  box-shadow: 0px 0px 4px 0px rgba(10, 13, 14, 0.16);
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  overflow: hidden;
  flex-shrink: 0;
  position: relative;
  margin-right: 8px;

  &::before {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60%;
    background: radial-gradient(ellipse at bottom center, rgba(202, 184, 228, 0.4) 0%, rgba(226, 219, 237, 0.2) 40%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    opacity: ${props => props.$hasMessages ? 0 : 1};
    transition: opacity 400ms ease-out;
  }
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 8px 12px 20px;
  background: ${PALETTE.white};
  height: 56px;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const IconButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 24px;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: ${PALETTE.grey[700]};
  padding: 0;

  &:hover {
    background: ${PALETTE.grey[100]};
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

const PanelContent = styled.div<{ $hasMessages?: boolean }>`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: ${props => props.$hasMessages ? 'stretch' : 'center'};
  justify-content: ${props => props.$hasMessages ? 'flex-start' : 'center'};
  padding: 20px;
  gap: ${props => props.$hasMessages ? '16px' : '32px'};
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  z-index: 1;
`;


const EmptyStateContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  justify-content: center;
  z-index: 1;
  width: 100%;
`;

const SparkleIconWrapper = styled.div`
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
`;

const GradientSparkleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10.6165 2.2605C10.5107 1.90802 10.1863 1.66663 9.81832 1.66663C9.45032 1.66663 9.1259 1.90802 9.02015 2.2605C8.42065 4.25868 7.64362 5.68364 6.57281 6.75445C5.502 7.82526 4.07704 8.60229 2.07886 9.20179C1.72638 9.30754 1.48499 9.63196 1.48499 9.99996C1.48499 10.368 1.72638 10.6924 2.07886 10.7981C4.07704 11.3976 5.502 12.1746 6.57281 13.2455C7.64362 14.3163 8.42065 15.7412 9.02015 17.7394C9.1259 18.0919 9.45032 18.3333 9.81832 18.3333C10.1863 18.3333 10.5107 18.0919 10.6165 17.7394C11.216 15.7412 11.993 14.3163 13.0638 13.2455C14.1347 12.1746 15.5596 11.3976 17.5577 10.7981C17.9102 10.6924 18.1517 10.368 18.1517 9.99996C18.1517 9.63196 17.9102 9.30754 17.5577 9.20179C15.5596 8.60229 14.1347 7.82526 13.0638 6.75445C11.993 5.68364 11.216 4.25868 10.6165 2.2605Z" fill="url(#paint0_linear_sparkle)"/>
    <defs>
      <linearGradient id="paint0_linear_sparkle" x1="-2.68168" y1="-2.50004" x2="22.3183" y2="22.5" gradientUnits="userSpaceOnUse">
        <stop offset="0.3" stopColor="#8D59B1"/>
        <stop offset="1" stopColor="#406CC4"/>
      </linearGradient>
    </defs>
  </svg>
);

const EmptyStateTitle = styled(XL)`
  color: ${PALETTE.grey[900]};
  margin: 0;
  text-align: left;
  font-size: 22px;
  line-height: 28px;
  letter-spacing: 0.352px;
`;

const QuickPromptsWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  z-index: 1;
  width: 100%;
`;

const QuickPromptPill = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 10px 16px;
  background: rgba(100, 104, 100, 0.08);
  border: none;
  border-radius: 99px;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  cursor: pointer;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  transition: background 600ms ease-out;
  --glow-x: 0px;
  --glow-y: 0px;

  &::before {
    content: '';
    position: absolute;
    width: 120px;
    height: 120px;
    background: radial-gradient(
      circle,
      rgba(141, 89, 177, 0.4) 0%,
      rgba(141, 89, 177, 0.16) 100%
    );
    border-radius: 50%;
    opacity: 0;
    pointer-events: none;
    filter: blur(16px);
    left: var(--glow-x);
    top: var(--glow-y);
    transform: translate(-50%, -50%);
    transition: opacity 600ms ease-out;
  }

  &:hover::before {
    opacity: 0.5;
    transition: opacity 300ms ease-in;
  }

  &:active {
    background: rgba(141, 89, 177, 0.24);
  }

  &:active::before {
    opacity: 1;
    transform: translate(-50%, -50%) scale(4);
    transition: transform 600ms ease-out, opacity 600ms ease-out;
  }

  span {
    position: relative;
    z-index: 1;
  }
`;

const DisclaimerSection = styled.div`
  padding: 0 20px 8px;
  text-align: center;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
  opacity: 1;
  transition: opacity 400ms ease-out;
`;

const DisclaimerTitle = styled(SM)`
  color: ${PALETTE.grey[600]};
  font-weight: 600;
  margin: 0 0 4px 0;
  font-size: 12px;
  line-height: 16px;
`;

const DisclaimerText = styled(SM)`
  color: ${PALETTE.grey[500]};
  margin: 0;
  font-size: 12px;
  line-height: 16px;
`;

const PanelFooter = styled.div`
  padding: 20px;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
`;

const InputWrapper = styled.div`
  position: relative;
  box-shadow: 0px 2px 8px 0px rgba(197, 175, 218, 1), 0px 8px 20px 0px rgba(226, 219, 237, 1);
  border-radius: 99px;
`;

const StyledInput = styled.input`
  width: 100%;
  min-height: 48px;
  padding: 10px 56px 10px 20px;
  border: 2px solid ${PALETTE.purple[600]};
  border-radius: 99px;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${PALETTE.grey[900]};
  background: ${PALETTE.white};
  outline: none;

  &::placeholder {
    color: ${PALETTE.grey[500]};
  }

  &:focus {
    border-color: ${PALETTE.purple[600]};
  }
`;

interface PreviewCard {
  title: string;
  items: string[];
  actions: Array<{
    label: string;
    onClick: (messageId: string) => void;
  }>;
}

interface Message {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  previewCard?: PreviewCard;
}

const SendButton = styled.button`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border-radius: 24px;
  border: none;
  background: rgba(100, 104, 100, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: ${PALETTE.grey[600]};

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;

interface AdminCopilotPanelProps {
  onClose: () => void;
  onRegisterHandler?: (handler: { sendMessage: (message: string) => void; openCopilot: () => void }) => void;
  pendingMessage?: string | null;
  onMessageSent?: () => void;
}

export default function AdminCopilotPanel({ onClose, onRegisterHandler, pendingMessage, onMessageSent }: AdminCopilotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const processedMessageRef = useRef<string | null>(null);

  const getResponseForMessage = (message: string): { text: string; previewCard?: PreviewCard } => {
    const lowerMessage = message.toLowerCase();

    // ── Create new playbook — guided flow ─────────────────────────
    // Step 1: kick off — ask for title & description
    if (lowerMessage === 'create new playbook') {
      return {
        text: "Let's create a new change playbook together. I'll walk you through it step by step.\n\nFirst, what should we call this playbook, and what's it for? For example: \"Database Schema Update — for structured database migrations with rollback.\""
      };
    }
    // Step 2: user gave title/description → confirm and ask for request fields
    if (lowerMessage.startsWith('title:') || lowerMessage.includes('playbook for') || lowerMessage.includes('call it')) {
      return {
        text: "Great — I've captured the title and description. Here's the draft so far.\n\nNext, what fields should the requester fill in? I've pre-filled the standard ones — you can keep these or tell me what to add or remove.",
        previewCard: {
          title: 'Request form fields',
          items: [
            'Title — Textbox (required)',
            'Description — Text area (required)',
            'Requester — Textbox (auto, can be null)',
            'Change ID — Textbox (auto-generated, can be null)',
            'Affected systems — Multi-select (required)',
          ],
          actions: [
            { label: 'Looks good, continue', onClick: (messageId: string) => sendMessageInternal('Confirm request fields', messageId) },
          ]
        }
      };
    }
    // Step 3: fields confirmed → ask for approval flow
    if (lowerMessage === 'confirm request fields' || lowerMessage.includes('add field')) {
      return {
        text: "Fields saved. Now let's define who approves this change before it's implemented.\n\nHere's a suggested approval flow based on your policy — you can adjust the steps.",
        previewCard: {
          title: 'Approval steps',
          items: [
            'Step 1 — Line manager (single approver)',
            'Step 2 — System owner + Security reviewer (all must approve)',
            'Step 3 — Change Advisory Board (for High risk only)',
          ],
          actions: [
            { label: 'Confirm approvals', onClick: (messageId: string) => sendMessageInternal('Confirm approvals', messageId) },
          ]
        }
      };
    }
    // Step 4: approvals confirmed → propose intent / classification
    if (lowerMessage === 'confirm approvals') {
      return {
        text: "Based on the fields and approval flow, here's how I'd classify this playbook. Confirm the intent so I can set the right risk and change type.",
        previewCard: {
          title: 'Suggested classification',
          items: [
            'Change type: Normal — production-impacting, needs assessment',
            'Risk level: Medium — reversible with a documented backout plan',
            'Category: Infrastructure',
          ],
          actions: [
            { label: 'Confirm classification', onClick: (messageId: string) => sendMessageInternal('Confirm classification', messageId) },
          ]
        }
      };
    }
    // Step 5: classification confirmed → propose post-approval implementation steps
    if (lowerMessage === 'confirm classification') {
      return {
        text: "Almost there. Here are the post-approval implementation steps — the happy path, rollback, and wrap-up. Review and confirm to finish.",
        previewCard: {
          title: 'Implementation checklist',
          items: [
            'Implementation: Run migration, verify data integrity, smoke-test',
            'If it fails: Execute backout plan, restore from snapshot, notify stakeholders',
            'If successful: Mark implemented in ITSM, close change, post status update',
          ],
          actions: [
            { label: 'Create playbook', onClick: (messageId: string) => sendMessageInternal('Confirm create playbook', messageId) },
          ]
        }
      };
    }
    // Step 6: final confirmation → done
    if (lowerMessage === 'confirm create playbook') {
      return {
        text: "Done! Your new playbook has been created as a Draft. You'll find it at the top of the Change playbooks list under the Draft group. You can review the full details, edit any section, and publish it when you're ready."
      };
    }

    // Handle action confirmations
    if (lowerMessage === 'add fields') {
      return {
        text: "Done! I've added the Testing verification, Communication plan, and Backout plan fields to your change templates. You can see them reflected in the templates on the left."
      };
    } else if (lowerMessage === 'update matrix') {
      return {
        text: "Updated! The risk assessment matrix now shows Emergency + Low Priority changes as Low risk. The change is reflected in your risk matrix."
      };
    } else if (lowerMessage === 'add gate') {
      return {
        text: "Added! The System Owner Approval gate has been inserted between Pending Approval and Scheduled states for Normal and Emergency changes. Check the workflow gates section to see it."
      };
    } else if (lowerMessage === 'add compliance fields') {
      return {
        text: "Complete! Security impact assessment and Data privacy review fields have been added to your change templates. The compliance fields are now visible in the relevant templates."
      };
    }

    if (lowerMessage.includes('missing fields')) {
      return {
        text: "I've reviewed your change templates and identified some fields that would improve your process.",
        previewCard: {
          title: 'Suggested fields',
          items: [
            'Add "Testing verification" field to Standard template to document test results before deployment',
            'Add "Communication plan" field to all templates to track stakeholder notifications',
            'Add "Backout plan" field to Emergency template for rapid rollback procedures'
          ],
          actions: [
            { label: 'Add fields', onClick: (messageId: string) => sendMessageInternal('Add fields', messageId) }
          ]
        }
      };
    } else if (lowerMessage.includes('risk assessment')) {
      return {
        text: "Your risk assessment matrix looks comprehensive. Here's a suggested adjustment.",
        previewCard: {
          title: 'Risk matrix update',
          items: [
            'Change Emergency + Low Priority from "Medium" to "Low" risk',
            'This allows urgent low-impact fixes to proceed faster while maintaining safety',
            'Based on ITIL best practices for emergency change management'
          ],
          actions: [
            { label: 'Update matrix', onClick: (messageId: string) => sendMessageInternal('Update matrix', messageId) }
          ]
        }
      };
    } else if (lowerMessage.includes('workflow gates')) {
      return {
        text: "I recommend adding a validation gate to improve change coordination.",
        previewCard: {
          title: 'New workflow gate',
          items: [
            'Add gate: "System Owner Approval" between Pending Approval → Scheduled',
            'Applies to Normal and Emergency changes only',
            'Requires sign-off from owners of all affected systems',
            'Helps prevent scheduling conflicts and ensures awareness'
          ],
          actions: [
            { label: 'Add gate', onClick: (messageId: string) => sendMessageInternal('Add gate', messageId) }
          ]
        }
      };
    } else if (lowerMessage.includes('compliance')) {
      return {
        text: "Here are compliance-focused field additions for your change process.",
        previewCard: {
          title: 'Compliance fields',
          items: [
            'Add mandatory "Security impact assessment" field to Normal and Emergency changes',
            'Add "Data privacy review" checkbox for changes affecting customer data systems',
            'Add "Compliance sign-off" field requiring approval from compliance team for high-risk changes'
          ],
          actions: [
            { label: 'Add compliance fields', onClick: (messageId: string) => sendMessageInternal('Add compliance fields', messageId) }
          ]
        }
      };
    } else {
      return {
        text: "I've analyzed your change process and have some suggestions for improvement."
      };
    }
  };

  const removeActionButtons = (messageId: string) => {
    setMessages(prev => prev.map(msg =>
      msg.id === messageId && msg.previewCard
        ? { ...msg, previewCard: { ...msg.previewCard, actions: [] } }
        : msg
    ));
  };

  const sendMessageInternal = (message: string, sourceMessageId?: string) => {
    // Remove the action buttons from the source message if provided
    if (sourceMessageId) {
      removeActionButtons(sourceMessageId);
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      text: message
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    setTimeout(() => {
      const response = getResponseForMessage(message);
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        text: response.text,
        previewCard: response.previewCard
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  // Handle pending message from external trigger
  useEffect(() => {
    if (pendingMessage && pendingMessage !== processedMessageRef.current) {
      processedMessageRef.current = pendingMessage;
      sendMessageInternal(pendingMessage);
      onMessageSent?.();
    }
  }, [pendingMessage]);

  // Register handler for external components to send messages
  useEffect(() => {
    if (onRegisterHandler) {
      onRegisterHandler({
        sendMessage: sendMessageInternal,
        openCopilot: () => {} // Not needed since panel is already open
      });
    }
  }, [onRegisterHandler]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handlePillMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    (e.currentTarget as HTMLButtonElement).style.setProperty('--glow-x', `${x}px`);
    (e.currentTarget as HTMLButtonElement).style.setProperty('--glow-y', `${y}px`);
  };

  const handleSendMessage = () => {
    if (!inputValue.trim() || isLoading) return;

    const messageText = inputValue;
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      text: messageText
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Route through the scripted responses so the guided flows work from the input box too
    setTimeout(() => {
      const response = getResponseForMessage(messageText);
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        text: response.text,
        previewCard: response.previewCard
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      text: prompt
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate assistant response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        text: "I've analyzed your change process and have some suggestions for improvement."
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <PanelContainer $hasMessages={messages.length > 0}>
      <PanelHeader>
        <div style={{ width: 32, height: 32 }} />
        <HeaderActions>
          <IconButton>
            <HistoryIcon />
          </IconButton>
          <IconButton>
            <EditIcon />
          </IconButton>
          <IconButton onClick={onClose}>
            <XIcon />
          </IconButton>
        </HeaderActions>
      </PanelHeader>

      <PanelContent $hasMessages={messages.length > 0} ref={contentRef}>
        {messages.length === 0 ? (
          <>
            <EmptyStateContent>
              <SparkleIconWrapper>
                <GradientSparkleIcon />
              </SparkleIconWrapper>
              <EmptyStateTitle>How can I help?</EmptyStateTitle>
            </EmptyStateContent>

            <QuickPromptsWrapper>
              <QuickPromptPill
                onMouseMove={handlePillMouseMove}
                onClick={() => handleQuickPrompt('Suggest missing fields')}
              >
                <span>Suggest missing fields</span>
              </QuickPromptPill>
              <QuickPromptPill
                onMouseMove={handlePillMouseMove}
                onClick={() => handleQuickPrompt('Review risk assessment')}
              >
                <span>Review risk assessment</span>
              </QuickPromptPill>
              <QuickPromptPill
                onMouseMove={handlePillMouseMove}
                onClick={() => handleQuickPrompt('Add workflow gates')}
              >
                <span>Add workflow gates</span>
              </QuickPromptPill>
            </QuickPromptsWrapper>
          </>
        ) : (
          <>
            {messages.map((message, index) => {
              const isFirstInSequence = index === 0 || messages[index - 1].type !== message.type;
              const isLastInSequence = index === messages.length - 1 || messages[index + 1].type !== message.type;

              if (message.type === 'user') {
                return (
                  <CopilotUserMessage
                    key={message.id}
                    text={message.text}
                    showAvatar={isFirstInSequence}
                    isLast={isLastInSequence}
                  />
                );
              } else {
                return (
                  <div key={message.id} style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                    <CopilotAssistantMessage text={message.text} />
                    {message.previewCard && (
                      <>
                        <CopilotPreviewCard
                          title={message.previewCard.title}
                          items={message.previewCard.items}
                        />
                        {message.previewCard.actions.length > 0 && (
                          <CopilotActionButtons
                            actions={message.previewCard.actions.map(action => ({
                              ...action,
                              onClick: () => action.onClick(message.id)
                            }))}
                          />
                        )}
                      </>
                    )}
                  </div>
                );
              }
            })}
            {isLoading && <CopilotLoadingMessage />}
          </>
        )}
      </PanelContent>

      {messages.length === 0 && (
        <DisclaimerSection>
          <DisclaimerTitle>Powered by AI</DisclaimerTitle>
          <DisclaimerText>
            AI content can be inaccurate or misleading. Review it carefully.
          </DisclaimerText>
        </DisclaimerSection>
      )}

      <PanelFooter>
        <InputWrapper>
          <StyledInput
            placeholder="Ask admin copilot"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
          />
          <SendButton disabled={!inputValue.trim() || isLoading} onClick={handleSendMessage}>
            <ArrowIcon />
          </SendButton>
        </InputWrapper>
      </PanelFooter>
    </PanelContainer>
  );
}
