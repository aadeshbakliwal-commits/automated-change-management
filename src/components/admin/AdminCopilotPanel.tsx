import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { PALETTE } from '@zendeskgarden/react-theming';
import { XL, MD, SM } from '@zendeskgarden/react-typography';
import HistoryIcon from '@zendeskgarden/svg-icons/src/16/history-stroke.svg?react';
import EditIcon from '@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react';
import XIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';
import ArrowIcon from '@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react';
import CursorArrowIcon from '../../icons/central-icon-system/cursor-1-arrow-stroke.svg?react';
import { Tag } from '@zendesk-ui/react-components';
import { copilotGlowSurface } from './SectionCopilotAction';
import type { CopilotTarget } from './CopilotTargetContext';
import {
  describeCopilotEdit,
  describeEditableActions,
  editToPatch,
  fieldNameFromTarget,
} from './copilotEdits';
import {
  proposeApprovalEdit,
  proposeEdit,
  proposeMetaEdit,
  proposeTaskEdit,
} from './copilotEditModel';
import {
  describeCopilotTaskEdit,
  describeTaskActions,
  phaseFromTarget,
  taskFromTarget,
} from './copilotTaskEdits';
import { editField } from './requestFormEditStore';
import { addTask, editTask } from './taskEditStore';
import {
  describeApprovalActions,
  describeCopilotApprovalEdit,
  isApprovalsTarget,
  type CopilotApprovalEdit,
} from './copilotApprovalEdits';
import {
  addApprovalApprover,
  approverRoles,
  removeApprovalApprover,
  setApprovalDescription,
  setApprovalSubject,
  setApprovalsRequired,
} from './approvalEditStore';
import { PLAYBOOK_APPROVALS } from './playbookApprovals';
import {
  describeCopilotMetaEdit,
  describeMetaActions,
  metaFieldFromTarget,
} from './copilotMetaEdits';
import {
  setPlaybookCategory,
  setPlaybookChangeType,
  setPlaybookRisk,
} from './playbookMetaEditStore';
import CopilotUserMessage from './CopilotUserMessage';
import CopilotAssistantMessage from './CopilotAssistantMessage';
import CopilotLoadingMessage from './CopilotLoadingMessage';
import { getAdminBasePath } from './adminRoutes';
import CopilotPreviewCard from './CopilotPreviewCard';
import CopilotActionButtons from './CopilotActionButtons';
import { addApprover, recordCopilotEdit } from './playbookDraftStore';
import { useVisionMode } from '../VisionModeContext';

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

const StyledInput = styled.input<{ $hasPicker?: boolean }>`
  width: 100%;
  min-height: 48px;
  padding: 10px 56px 10px ${props => (props.$hasPicker ? '52px' : '20px')};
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

function applyApprovalEdit(edit: CopilotApprovalEdit) {
  switch (edit.op) {
    case 'add_approver':
      return addApprovalApprover(edit.step, edit.role);
    case 'remove_approver':
      return removeApprovalApprover(edit.role);
    case 'set_subject':
      return setApprovalSubject(edit.subject);
    case 'set_description':
      return setApprovalDescription(edit.description);
    case 'set_approvals_required':
      return setApprovalsRequired(edit.isRequired);
  }
}

/** What the panel needs in order to render one assistant turn. */
interface CopilotResponse {
  text: string;
  previewCard?: PreviewCard;
  navigateToPlaybookId?: string;
}

interface Message {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  previewCard?: PreviewCard;
  // When set, renders a text link under the message that navigates to this playbook's detail page.
  navigateToPlaybookId?: string;
}

// Text link (matches the preview card's "View full preview" link), not a button.
const ViewPlaybookLink = styled.span`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #4f6bbf;
  cursor: pointer;
  align-self: flex-start;

  &:hover {
    text-decoration: underline;
  }
`;

/**
 * Starts the pick-a-part mode. Sits opposite the send button so the input reads
 * as "point at something, then ask about it".
 */
const PickButton = styled.button<{ $isActive: boolean }>`
  ${copilotGlowSurface}

  && {
    position: absolute;
    left: 8px;
    top: 50%;
    transform: translateY(-50%);
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    cursor: pointer;
    color: ${PALETTE.grey[700]};
  }

  && svg {
    position: relative;
    z-index: 1;
    width: 20px;
    height: 20px;
  }

  /* Held-down state: the button stays lit for as long as the page is armed for
     a pick, so it reads as a mode rather than a one-shot press. */
  ${props =>
    props.$isActive &&
    css`
      && {
        background: ${PALETTE.purple[700]};
        color: ${PALETTE.white};
      }

      &&:hover {
        background: ${PALETTE.purple[800]};
      }

      &&::before {
        opacity: 0;
      }
    `}
`;

/** Names the attached part above the input, with an X to detach it. */
const TargetChipRow = styled.div`
  display: flex;
  padding: 0 0 8px 4px;
`;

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

// Maps a section-scoped prompt back to the phrase used in the reply.
const SECTION_EDIT_TARGETS: Record<string, string> = {
  'the request form': 'the request form',
  approvals: 'the approvals',
  'implementation tasks': 'the implementation tasks',
  'post-approval actions': 'the post-approval actions',
};

interface AdminCopilotPanelProps {
  onClose: () => void;
  onRegisterHandler?: (handler: {
    sendMessage: (message: string) => void;
    prefillMessage: (message: string) => void;
    openCopilot: () => void;
  }) => void;
  pendingMessage?: string | null;
  pendingPrefill?: string | null;
  onMessageSent?: () => void;
  onPrefillApplied?: () => void;
  isPickingTarget?: boolean;
  onTogglePickTarget?: () => void;
  selectedTarget?: CopilotTarget | null;
  onClearTarget?: () => void;
}

export default function AdminCopilotPanel({
  onClose,
  onRegisterHandler,
  pendingMessage,
  pendingPrefill,
  onMessageSent,
  onPrefillApplied,
  isPickingTarget = false,
  onTogglePickTarget,
  selectedTarget = null,
  onClearTarget
}: AdminCopilotPanelProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isVisionMode = useVisionMode();
  // Vision carries the content-design pass; v8 keeps the shipped wording.
  const copy = (vision: string, v8: string) => (isVisionMode ? vision : v8);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState(pendingPrefill ?? '');
  const [isLoading, setIsLoading] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const processedMessageRef = useRef<string | null>(null);

  const prefillMessage = useCallback((message: string) => {
    setInputValue(message);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(0, 0);
      if (inputRef.current) inputRef.current.scrollLeft = 0;
    });
  }, []);

  // Build a version-aware path to a playbook's detail page (e.g. /v7/admin/change-process/templates/CHG-DB-001).
  const goToPlaybook = (playbookId: string) => {
    const basePath = getAdminBasePath(location.pathname);
    navigate(`${basePath}/change-process/templates/${playbookId}`);
  };
  // Mirror of messages so getResponseForMessage can read the latest history synchronously.
  const messagesRef = useRef<Message[]>([]);
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  const getResponseForMessage = (message: string, scope?: string | null): { text: string; previewCard?: PreviewCard; navigateToPlaybookId?: string } => {
    const lowerMessage = message.toLowerCase();

    // A part of the page is attached, so every question stays inside it rather
    // than falling through to the whole-playbook suggestions below.
    if (scope) {
      return {
        text: `Working on ${scope} only — the rest of the playbook stays as it is. What should change there?`
      };
    }

    // ── Create playbook — describe-then-generate flow ─────────
    // Step 1: kick off — explain what we'll capture, invite a description
    if (lowerMessage === 'create playbook' || lowerMessage === 'create new playbook') {
      return {
        text: copy(
          "Let's create a playbook. I'll help you define:\n\n1. Title\n2. Description\n3. Request form fields and requirements\n4. Approvals\n5. Tasks for implementation, review, and rollback\n\nWhat change is this playbook for? Share as much detail as you have, and I'll draft it for you.",
          "Let's create a new change playbook together. To build it, I'll help you define:\n\n1. Playbook title\n2. Description\n3. Request fields (with type, and whether a value can be null)\n4. Approval steps\n5. Implementation steps (including what happens if it fails or succeeds)\n\nIf you're not sure about all of these yet, just describe the change in your own words — as much detail as you can — and I'll draft the whole playbook for you. What change is this playbook for?"
        )
      };
    }
    // Step 2: user described the change → generate the FULL playbook draft at once
    // Any substantive free-text description (not one of the scripted commands) triggers generation.
    const isKnownCommand = [
      'confirm create playbook', 'edit draft',
      'add fields', 'update matrix', 'add gate', 'add compliance fields',
    ].includes(lowerMessage);
    // An "add approver to step N" edit should NOT be treated as a new playbook description.
    const isApproverEdit = lowerMessage.includes('approver') || (lowerMessage.startsWith('add') && lowerMessage.includes('step'));
    // Section-scoped prompts from the sparkle actions on a playbook's detail page.
    const phaseEdit = message.match(/^Edit tasks in the (.+?) phase for the .+ playbook$/i);
    const sectionEdit = message.match(
      /^Edit (the request form|approvals|implementation tasks|post-approval actions) for the .+ playbook$/i
    );
    const looksLikeDescription =
      !isKnownCommand &&
      !isApproverEdit &&
      !phaseEdit &&
      !sectionEdit &&
      messagesRef.current.some(m => m.type === 'assistant' && m.text.includes("What change is this playbook for?")) &&
      message.trim().length > 12;

    if (looksLikeDescription) {
      return {
        text: copy(
          "Here's a complete playbook draft based on your description. Review each section. You can ask me to change anything, or create it as a draft to refine later.",
          "Here's a complete playbook draft based on your description. Review each section — you can ask me to change anything, or create it as a draft to refine later."
        ),
        previewCard: {
          title: 'Suggested playbook',
          items: [
            'Title: Database Schema Update',
            'Description: Structured database migrations with a verified rollback path and stakeholder notifications.',
            'Field · Title — Textbox (required)',
            'Field · Description — Text area (required)',
            'Field · Requester — Textbox (auto, can be null)',
            'Field · Change ID — Textbox (auto-generated, can be null)',
            'Field · Affected systems — Multi-select (required)',
            'Approval 1 — Line manager (single approver)',
            copy(
              'Approval 2 — System owner and Security reviewer (all must approve)',
              'Approval 2 — System owner + Security reviewer (all must approve)'
            ),
            'Approval 3 — Change Advisory Board (High risk only)',
            'Implementation — Run migration, verify integrity, smoke-test',
            'If implementation fails — Execute backout plan, restore snapshot, notify stakeholders',
            'If implementation succeeds — Mark implemented in ITSM, close change, post status update',
          ],
          actions: [
            { label: 'Create playbook', onClick: (messageId: string) => sendMessageInternal('Confirm create playbook', messageId) },
            { label: 'Edit draft', onClick: (messageId: string) => sendMessageInternal('Edit draft', messageId) },
          ]
        }
      };
    }

    // Edit — let the user refine a specific section instead of rejecting the whole draft
    if (lowerMessage === 'edit draft') {
      return {
        text: copy(
          "What would you like to change? I'll update just that part.",
          "Sure — tell me what you'd like to change and I'll update just that part. What would you like to adjust?"
        )
      };
    }

    // Add an approver to a step, e.g. "add Line manager 2 to step 1" or
    // "add another approver Line manager 2 under step 1".
    if (lowerMessage.includes('approver') || (lowerMessage.startsWith('add') && lowerMessage.includes('step'))) {
      const stepMatch = message.match(/step\s*(\d+)/i);
      const step = stepMatch ? parseInt(stepMatch[1], 10) : 1;
      // Pull the role name: prefer a quoted value, else "add <role> to/under step".
      const quoted = message.match(/"([^"]+)"/);
      const inline = message.match(/add(?:\s+(?:another\s+)?approver)?\s+(.+?)\s+(?:to|under|in|for)\s+step/i);
      const role = (quoted?.[1] || inline?.[1] || 'Line manager 2').trim();
      addApprover(step, role);
      return {
        text: copy(
          `I've added "${role}" as an approver on Step ${step} of the Database Schema Update playbook. Open the playbook to review, then Publish when you're ready.`,
          `Done — I've added "${role}" as an approver on Step ${step} of the Database Schema Update playbook. Open the playbook to review, then Publish when you're ready.`
        ),
        navigateToPlaybookId: 'CHG-DB-001'
      };
    }

    // Final confirmation → done, with a CTA into the new playbook's detail page
    if (lowerMessage === 'confirm create playbook') {
      return {
        text: copy(
          "I've created your playbook as a Draft. You'll find it at the top of the Change playbooks list under the Draft group. You can review the full details, edit any section, and publish it when you're ready.",
          "Done! Your new playbook has been created as a Draft. You'll find it at the top of the Change playbooks list under the Draft group. You can review the full details, edit any section, and publish it when you're ready."
        ),
        navigateToPlaybookId: 'CHG-DB-001'
      };
    }

    // Edit an existing playbook — triggered from the row action menu ("Edit the ... playbook")
    // Scope the reply to the section the sparkle action came from, so the
    // answer matches the part of the playbook the admin is looking at.
    if (phaseEdit) {
      return {
        text: `What would you like to change in the ${phaseEdit[1]} phase? I'll update just that part.`
      };
    }

    if (sectionEdit) {
      const section = SECTION_EDIT_TARGETS[sectionEdit[1].toLowerCase()];
      return {
        text: `What would you like to change in ${section}? I'll update just that part.`
      };
    }

    if (lowerMessage.startsWith('edit the') && lowerMessage.includes('playbook')) {
      const nameMatch = message.match(/Edit the "(.+?)" playbook/i);
      const target = nameMatch ? `the "${nameMatch[1]}" playbook` : 'this playbook';
      return {
        text: copy(
          `What would you like to change in ${target}? I'll update just that part.`,
          `Sure — let's edit ${target}. Tell me what you'd like to change and I'll update just that part. What would you like to adjust?`
        )
      };
    }

    // Handle action confirmations
    if (lowerMessage === 'add fields') {
      return {
        text: copy(
          "I've added the Testing verification, Communication plan, and Backout plan fields to your change templates. You can see them reflected in the templates on the left.",
          "Done! I've added the Testing verification, Communication plan, and Backout plan fields to your change templates. You can see them reflected in the templates on the left."
        )
      };
    } else if (lowerMessage === 'update matrix') {
      return {
        text: copy(
          "The risk assessment matrix now shows Emergency and Low Priority changes as Low risk.",
          "Updated! The risk assessment matrix now shows Emergency + Low Priority changes as Low risk. The change is reflected in your risk matrix."
        )
      };
    } else if (lowerMessage === 'add gate') {
      return {
        text: copy(
          "I've added the System Owner Approval gate between the Pending Approval and Scheduled states for Normal and Emergency changes. Check the workflow gates section to see it.",
          "Added! The System Owner Approval gate has been inserted between Pending Approval and Scheduled states for Normal and Emergency changes. Check the workflow gates section to see it."
        )
      };
    } else if (lowerMessage === 'add compliance fields') {
      return {
        text: copy(
          "I've added the Security impact assessment and Data privacy review fields to your change templates. The compliance fields are now visible in the relevant templates.",
          "Complete! Security impact assessment and Data privacy review fields have been added to your change templates. The compliance fields are now visible in the relevant templates."
        )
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
            copy(
              'Change Emergency and Low Priority from "Medium" to "Low" risk',
              'Change Emergency + Low Priority from "Medium" to "Low" risk'
            ),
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
        previewCard: response.previewCard,
        navigateToPlaybookId: response.navigateToPlaybookId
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

  useEffect(() => {
    if (pendingPrefill) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.setSelectionRange(0, 0);
        if (inputRef.current) inputRef.current.scrollLeft = 0;
      });
      onPrefillApplied?.();
    }
  }, [onPrefillApplied, pendingPrefill]);

  // Attaching a part of the page is the start of a question, so the caret
  // lands in the input rather than making the admin click into it.
  useEffect(() => {
    if (!selectedTarget) return;

    requestAnimationFrame(() => inputRef.current?.focus());
  }, [selectedTarget]);

  // Register handler for external components to send messages
  useEffect(() => {
    if (onRegisterHandler) {
      onRegisterHandler({
        sendMessage: sendMessageInternal,
        prefillMessage,
        openCopilot: () => {} // Not needed since panel is already open
      });
    }
  }, [onRegisterHandler, prefillMessage]);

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

  /**
   * With a field attached, the question is first read as an edit to that
   * field. Only when it isn't one does it fall through to the scripted
   * answers, so "make it optional" changes the form instead of describing it.
   */
  /**
   * Reads the question as a change to whatever is attached. Each branch keeps
   * its answer about that part rather than falling back to a whole-playbook
   * reply, so a request that cannot be met says why.
   */
  const tryTargetEdit = async (
    instruction: string,
  ): Promise<CopilotResponse | null> => {
    const field = fieldNameFromTarget(selectedTarget);
    if (field) {
      const edit = await proposeEdit({
        instruction,
        field,
        // Only the attached field is in scope, so an edit can never reach a
        // field the admin did not point at.
        knownFields: [field],
      });
      if (!edit) return { text: describeEditableActions(field) };

      editField(edit.field, editToPatch(edit));

      return { text: describeCopilotEdit(edit) };
    }

    const metaField = metaFieldFromTarget(selectedTarget);
    if (metaField) {
      const edit = await proposeMetaEdit({ instruction, field: metaField });
      if (!edit) return { text: describeMetaActions(metaField) };

      if (edit.op === 'set_category') setPlaybookCategory(edit.category);
      else if (edit.op === 'set_change_type')
        setPlaybookChangeType(edit.changeType);
      else setPlaybookRisk(edit.riskLevel);

      return { text: describeCopilotMetaEdit(edit) };
    }

    if (isApprovalsTarget(selectedTarget)) {
      const knownRoles = approverRoles(PLAYBOOK_APPROVALS.steps);
      const edit = await proposeApprovalEdit({ instruction, knownRoles });
      if (!edit) return { text: describeApprovalActions() };

      applyApprovalEdit(edit);

      return { text: describeCopilotApprovalEdit(edit) };
    }

    const task = taskFromTarget(selectedTarget);
    const phase = task?.phase ?? phaseFromTarget(selectedTarget);
    if (!phase) return null;

    const edit = await proposeTaskEdit({
      instruction,
      phase,
      key: task?.key,
    });
    if (!edit) {
      return {
        text: describeTaskActions(
          task ? "that task" : `the ${phase} phase`,
        ),
      };
    }

    if (edit.op === "add_task") {
      addTask(edit.phase, { title: edit.title, description: edit.description });
    } else if (edit.op === "remove_task") {
      editTask(edit.phase, edit.key, { isRemoved: true });
    } else if (edit.op === "rename_task") {
      editTask(edit.phase, edit.key, { title: edit.title });
    } else {
      editTask(edit.phase, edit.key, { description: edit.description });
    }

    return { text: describeCopilotTaskEdit(edit) };
  };

  const handleSendMessage = () => {
    if (!inputValue.trim() || isLoading) return;

    const messageText = inputValue;
    const isEditingDraftPlaybook =
      location.pathname.endsWith('/change-process/templates/CHG-DB-001') &&
      messagesRef.current.some(
        message =>
          message.type === 'user' &&
          /^Edit the ".+" playbook$/i.test(message.text)
      );

    if (isEditingDraftPlaybook) {
      recordCopilotEdit();
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      text: messageText
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Route through the scripted responses so the guided flows work from the input box too
    setTimeout(async () => {
      const applied = await tryTargetEdit(messageText);
      const response: CopilotResponse =
        applied ?? getResponseForMessage(messageText, selectedTarget?.scope);
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        type: 'assistant',
        text: response.text,
        previewCard: response.previewCard,
        navigateToPlaybookId: response.navigateToPlaybookId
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
    <PanelContainer data-copilot-panel $hasMessages={messages.length > 0}>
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
                    {message.navigateToPlaybookId && (
                      <ViewPlaybookLink onClick={() => goToPlaybook(message.navigateToPlaybookId!)}>
                        View playbook
                      </ViewPlaybookLink>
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
        {selectedTarget && (
          <TargetChipRow>
            <Tag size="medium" hue={PALETTE.pink[300]} isPill>
              <span>{selectedTarget.label}</span>
              <Tag.Close
                aria-label={`Remove ${selectedTarget.label} from the question`}
                onClick={onClearTarget}
              />
            </Tag>
          </TargetChipRow>
        )}
        <InputWrapper>
          {isVisionMode && (
            <PickButton
              type="button"
              $isActive={isPickingTarget}
              aria-pressed={isPickingTarget}
              aria-label={
                isPickingTarget
                  ? 'Cancel picking a part of the page'
                  : 'Pick a part of the page to ask about'
              }
              onClick={onTogglePickTarget}
              onMouseMove={handlePillMouseMove}
            >
              <CursorArrowIcon />
            </PickButton>
          )}
          <StyledInput
            ref={inputRef}
            $hasPicker={isVisionMode}
            placeholder={
              selectedTarget
                ? `Ask about ${selectedTarget.label}`
                : isPickingTarget
                  ? 'Pick a part of the page'
                  : 'Ask admin copilot'
            }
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
