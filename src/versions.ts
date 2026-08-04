export type Version = {
  id: string;
  version: string;
  date: string;
  title: string;
  description: string;
  changes: string[];
  interactions?: string[];
  isLatest?: boolean;
};

const latestMainPushDate = __MAIN_PUSH_DATE__;

export const versions: Version[] = [
  {
    id: "v9",
    version: "9.0",
    date: latestMainPushDate,
    title: "Current iteration",
    description:
      "Current working iteration starting from the frozen V8 baseline. The date reflects the latest push to main.",
    changes: ["Starting point: full V8 feature set"],
    interactions: [],
    isLatest: true,
  },
  {
    id: "v8",
    version: "8.0",
    date: "2026-07-31",
    title: "Admin copilot editing and task orchestration",
    description:
      "Completed iteration turning the admin copilot into a point-and-edit assistant, rebuilding task planning around phases, and isolating every release so each version shows only its own design.",
    changes: [
      "Starting point: full V7 feature set",
      "Made the admin copilot editable in place: point at a section, field, approval, or task and the copilot proposes a change you can preview and apply",
      "Extended copilot edits to a playbook's category, change type, risk, approvals, and the tasks inside a phase",
      "Added implementation mode to playbook detail, with content specific to each playbook",
      "Rebuilt the Tasks card as a position in the phase that links out to a ticket-backed task",
      "Reworked the request form steps: the step name leads the stepper, auto-filled steps are named after the flow they belong to, and auto-filled fields stay out of reordering",
      "Restructured the Approvals card as a label/value grid and added approval editing with tag tooltips",
      "Isolated every frozen release so nav, routing, and browser storage stay within their own version",
      "Expanded the component lab with request field previews, risk assessment models, and workflow icon alternatives",
      "Added labs for approver editing, implementation mode, implementation tasks, and the playbook chooser",
      "Renamed playbook list entries to match their detail titles and refined policy upload error states",
    ],
    interactions: [],
    isLatest: false,
  },
  {
    id: "v7",
    version: "7.0",
    date: "2026-07-22",
    title: "Task planning and approval workflows",
    description:
      "Completed iteration refining change playbooks, request planning, approvals, scheduling, attachments, and shared component patterns.",
    changes: [
      "Starting point: full V6 feature set",
      "Refined Change Playbooks with AI and manual creation paths, planned task groups, draft publishing, and shared status tags",
      "Added multi-step approval editing and grouped approval summaries for request cards and side panels",
      "Added assignment filters, sequential flows, reordering, and focused previews for planned tasks",
      "Made attachments editable by stage while keeping files from earlier stages read-only",
      "Added selected-date schedule previews and conflict feedback to the request creation flow",
      "Standardized change type, risk, request status, and playbook status indicators",
      "Added adaptive multiselect tags, the change requests empty state, and a navigable component lab",
    ],
    interactions: [],
    isLatest: false,
  },
  {
    id: "v6",
    version: "6.0",
    date: "2026-06-25",
    title: "Flora migration & Change policy refresh",
    description:
      "New iteration starting from the V5 baseline. Removed the admin copilot and upgraded the components to the Flora design system.",
    changes: [
      "Starting point: full V5 feature set",
      "Removed the admin copilot (policy refine suggestions and copilot panel)",
      "Upgraded components to the Flora design system",

      // Change policy refinements
      "Reordered the Change policy sections (Change types, Risk assessment matrix, Approvals, Scheduling, Post-implementation, Required fields, Policy scope)",
      "Rewrote the Change types descriptions and tightened the section copy",
      'Added an explainer for Related playbooks and a "More playbooks" action, with the playbook cards on a single row',
      "Risk assessment matrix change types now use colored status dots (green / blue / red)",
      "Approvals shown as tags",
      "Policy document actions and previous-version table actions restyled for consistency",
    ],
    interactions: [],
    isLatest: false,
  },
  {
    id: "v5",
    version: "5.0",
    date: "2026-06-15",
    title: "Work in progress",
    description:
      "Worked on the admin experience: Overview, Policies, and Playbooks.",
    changes: [
      // Admin navigation & information architecture
      "Trimmed the IT service management subnav to Change management only (Overview, Change policy, Change Playbooks)",
      "Removed Service catalog, Incident management, and Problem management from the subnav",
      'Renamed "Templates" to "Change Playbooks"',

      // Change management Overview (new page)
      "New Change management Overview page with an active/inactive toggle",
      "Save/Cancel footer that appears only after a change is made",
      "Configuration status cards (Policy published, Playbooks ready, Calendar configured, CAB groups) with status dots",
      "Action flow templates (GitHub, Outlook calendar, Jira) with colored icon chips",
      'Resources cards and a "Learn about change management" link',

      // Change policy — main page
      "Published policy card with a compact Scheduling summary",
      "Meta shows Modified by and Last modified (removed Policy name and Status)",
      "Open opens the policy overview; View document opens a full-screen document viewer",
      "Previous versions table unified to a single Open action",
      'Opening a previous version publishes it as a new major version ("Publish as new X.0")',

      // Change policy — overview / draft
      "Policy scope section (Systems, Environments, Out of scope)",
      "Change types cards (Standard, Normal, Emergency)",
      "States shown as a numbered stepper with arrows",
      "Required fields shown as pills",
      "Risk assessment matrix rebuilt with the Garden Table component",
      "Scheduling combined into one card (Maintenance windows, CAB meetings, Change freeze periods)",
      "Approvals table",
      "Post-implementation and Exceptions shown side by side",
      "Related playbooks cards",
      'Refine with admin copilot suggestions; "Show more" opens the copilot panel',
      "Cancel/Publish footer appears only after a change is made",
      "Versioning: edits bump the minor version (1.x); uploading a new document bumps the major (2.0)",

      // Styling
      "Refreshed card styling: rounded cards, tinted icon chips, consistent headers, sentence-case labels",

      // Merged collaborator updates
      "Change playbooks: dedicated template detail page",
      "People area subnav: Team members, Roles, Groups, and configuration sections",
      "Role detail page with IT asset permissions",
    ],
    interactions: [],
    isLatest: false,
  },
  {
    id: "v4",
    version: "4.0",
    date: "2026-06-08",
    title: "Change Templates & Versioning",
    description:
      "Enhanced change management with templates system and improved version control.",
    changes: [
      "Change templates page with dedicated navigation",
      "Template management with risk levels and categories",
      "Template table with 5 default templates (User Access, Server Patch, App Deployment, Database Update, Hotfix)",
      "Enhanced version control with activate/deactivate flows",
      "Confirmation modals for version changes",
      "Previous versions table with activate actions",
      "Empty state improvements",

      // All V3 features
      "Simplified navigation: Two tabs replace five legacy config pages",
      "Policy Setup tab: Dynamic state machine with 5 distinct states",
      "State A: Drag-and-drop policy upload with Google Doc/Confluence linking",
      "State B: Real-time processing with animated status tracker",
      "State C: Conversational chatbot placeholder for clarifications",
      "State D: Review & activation with read-only policy artifact preview",
      "State E: Active dashboard with version tracking and PDF download",
      "Generated Procedure tab: Comprehensive read-only audit view",
      "Change templates with required field indicators (Standard/Normal/Emergency)",
      "Risk Assessment Matrix with 3x3 grid and policy source attribution",
      "Workflow State Gates with visual lifecycle diagram",
      "State transition requirements for Draft → Closed flow",
      "Roles & Permissions matrix with six default system roles",
      "Blackout windows configuration extracted from policy",
      "Internal anchor navigation for browsing procedure sections",
      'Policy source badges showing "FROM POLICY" vs "ITIL DEFAULT"',
      "Alert notifications explaining read-only MVP scope",
    ],
    interactions: [
      "Navigate to Templates to view and manage change templates",
      "Create new templates or clone existing ones",
      "Activate/deactivate change process versions",
      "View previous versions and activate them as needed",
    ],
    isLatest: false,
  },
  {
    id: "v3",
    version: "3.0",
    date: "2026-06-04",
    title: "AI-First Policy Configuration",
    description:
      "Complete redesign with AI-powered policy extraction. Upload a policy document and automatically generate all change management configurations.",
    changes: [
      // AI-First Admin Experience (NEW - MAJOR REDESIGN)
      "Simplified navigation: Two tabs replace five legacy config pages",
      "Policy Setup tab: Dynamic state machine with 5 distinct states",
      "State A: Drag-and-drop policy upload with Google Doc/Confluence linking",
      "State B: Real-time processing with animated status tracker",
      "State C: Conversational chatbot placeholder for clarifications",
      "State D: Review & activation with read-only policy artifact preview",
      "State E: Active dashboard with version tracking and PDF download",
      "Generated Procedure tab: Comprehensive read-only audit view",
      "Change templates with required field indicators (Standard/Normal/Emergency)",
      "Risk Assessment Matrix with 3x3 grid and policy source attribution",
      "Workflow State Gates with visual lifecycle diagram",
      "State transition requirements for Draft → Closed flow",
      "Roles & Permissions matrix with six default system roles",
      "Blackout windows configuration extracted from policy",
      "Internal anchor navigation for browsing procedure sections",
      'Policy source badges showing "FROM POLICY" vs "ITIL DEFAULT"',
      "Alert notifications explaining read-only MVP scope",

      // All V2 features
      "Change requests list view with filtering and search",
      "Full-page creation wizard with Garden Stepper component",
      'AI-powered "Generate details" button to auto-fill form fields',
      "Garden Tiles component for change type selection",
      "Smart scheduling recommendations with calculated time windows",
      "Dynamic risk assessment that updates as form is filled",
      "Detailed change request view with full ticket-style layout",
      "Approval request panel with parallel approvals visualization",
      "Task implementation list with checklist functionality",
      "Risk score gauge and assessment visualization",
      "Status progress chevron showing workflow statuses",
      "Conversation thread with comments and activity",
      "Technical context links and metadata display",
      "Action control bar for change management operations",
      "Enhanced audit log with event filtering and timeline icons",
      "Tab management with draft tab creation",
      "Apps sidebar integration",
      "Composer for adding comments and responses",
      "Admin Center navigation with IT Service Management hierarchy",
      "Change Management landing page with policy document upload",
      "Policy version history with collapsible capsule UI",
      "Metrics display showing templates, rules, and roles configured",
      "Change Types and Templates page for mapping Zendesk ticket forms",
      "Three change type cards: Standard, Normal, Emergency",
      "Form mapping with clickable form names linking to Zendesk",
      "Add form buttons and overflow menus for form actions",
      "Rules page with tabs for Standard/Normal/Emergency changes",
      "Field validation section with checkboxes for 5 ITIL fields",
      "Human approvals section with table showing approval templates",
      "Approval templates include name, approver group, and required status",
      "Task completion gate with automatic enforcement message",
      "Calendar constraints section (placeholder for blackout dates)",
      "Role authorization section (placeholder for permission matrix)",
      "Product tray switcher between Support and Admin Center",
    ],
    interactions: [
      // AI-First Policy Setup Flows (NEW)
      "Navigate to Admin Center → IT Service Management → Policy Setup",
      "In State A: Drop a policy PDF or link to Google Doc/Confluence",
      "Watch State B: Real-time processing with rotating status messages",
      "In State D: Review the extracted policy artifact preview",
      'Click "Activate Policy Version" to move to State E (Active Dashboard)',
      "In State E: Download the policy artifact PDF",
      'Click "Generated Procedure" tab to view read-only configurations',
      "Use section navigation to jump to Templates, Risk Matrix, Workflow, or Roles",
      "Review change templates with required vs optional field indicators",
      "Examine the 3x3 risk matrix with policy source badges",
      "View the visual workflow diagram showing Draft → Closed lifecycle",
      "Read state transition requirements for each gate",
      "Browse default system roles and their permissions",
      "Review extracted blackout windows from the policy",

      // Support flows
      'Click "Create request" to open the multi-step creation wizard',
      'Fill in change details and use "Generate details" for AI assistance',
      "Navigate to an existing change request from the list",
      'View the "Details" tab for change overview and recommendations',
      'View the "Validation" tab to track tasks and approvals',
      'View the "Timeline" tab for complete audit log with filtering',
      "Check off tasks and watch the progress update live",
      "Test the tabs system - open multiple change requests as tabs",

      // Admin Center flows
      "Switch to Admin Center via product tray",
      "Navigate between Change Management subnav items",
      'Click "Change types and templates" to view form mappings',
      "Click form names to open Zendesk ticket form editor",
      'Click "Rules" to configure validation gates',
      "Switch between Standard/Normal/Emergency tabs to see per-type rules",
      "Toggle field validation checkboxes to require fields",
      "View approval templates table with required tags",
      "Expand/collapse policy version history on landing page",
    ],
    isLatest: false,
  },
  {
    id: "v2",
    version: "2.0",
    date: "2026-05-23",
    title: "Complete change management experience",
    description:
      "Full end-to-end change management with both agent experience (Support) and admin configuration (Admin Center).",
    changes: [
      // Support product features
      "Change requests list view with filtering and search",
      "Full-page creation wizard with Garden Stepper component",
      'AI-powered "Generate details" button to auto-fill form fields',
      "Garden Tiles component for change type selection",
      "Smart scheduling recommendations with calculated time windows",
      "Dynamic risk assessment that updates as form is filled",
      "Detailed change request view with full ticket-style layout",
      "Approval request panel with parallel approvals visualization",
      "Task implementation list with checklist functionality",
      "Risk score gauge and assessment visualization",
      "Status progress chevron showing workflow statuses",
      "Conversation thread with comments and activity",
      "Technical context links and metadata display",
      "Action control bar for change management operations",
      "Enhanced audit log with event filtering and timeline icons",
      "Tab management with draft tab creation",
      "Apps sidebar integration",
      "Composer for adding comments and responses",

      // Admin Center features (NEW)
      "Admin Center navigation with IT Service Management hierarchy",
      "Change Management landing page with policy document upload",
      "Policy version history with collapsible capsule UI",
      "Metrics display showing templates, rules, and roles configured",
      "Change Types and Templates page for mapping Zendesk ticket forms",
      "Three change type cards: Standard, Normal, Emergency",
      "Form mapping with clickable form names linking to Zendesk",
      "Add form buttons and overflow menus for form actions",
      "Rules page with tabs for Standard/Normal/Emergency changes",
      "Field validation section with checkboxes for 5 ITIL fields",
      "Human approvals section with table showing approval templates",
      "Approval templates include name, approver group, and required status",
      "Task completion gate with automatic enforcement message",
      "Calendar constraints section (placeholder for blackout dates)",
      "Role authorization section (placeholder for permission matrix)",
      "Product tray switcher between Support and Admin Center",
    ],
    interactions: [
      // Support flows
      'Click "Create request" to open the multi-step creation wizard',
      'Fill in change details and use "Generate details" for AI assistance',
      "Navigate to an existing change request from the list",
      'View the "Details" tab for change overview and recommendations',
      'View the "Validation" tab to track tasks and approvals',
      'View the "Timeline" tab for complete audit log with filtering',
      "Check off tasks and watch the progress update live",
      "Test the tabs system - open multiple change requests as tabs",

      // Admin Center flows
      "Switch to Admin Center via product tray",
      "Navigate between Change Management subnav items",
      'Click "Change types and templates" to view form mappings',
      "Click form names to open Zendesk ticket form editor",
      'Click "Rules" to configure validation gates',
      "Switch between Standard/Normal/Emergency tabs to see per-type rules",
      "Toggle field validation checkboxes to require fields",
      "View approval templates table with required tags",
      "Expand/collapse policy version history on landing page",
    ],
    isLatest: false,
  },
  {
    id: "v1",
    version: "1.0",
    date: "2026-05-22",
    title: "Change management prototype",
    description:
      "Complete change management prototype with creation wizard, detailed request view, and approval workflows.",
    changes: [
      "Redesigned creation flow as full-page wizard instead of modal",
      "Multi-step wizard with Garden Stepper component",
      'AI-powered "Generate details" button to auto-fill form fields',
      "Garden Tiles component for change type selection",
      "Smart scheduling recommendations with calculated time windows",
      "Dynamic risk assessment that updates as form is filled",
      "Real-time change overview panel showing approval process",
      "Contextual approval workflow based on selected change type",
      'Tab management with draft tab creation on "Create request"',
      "Improved form layout with proper hint text placement",
      "Sentence case usage throughout the interface",
      "Global navigation using Zendesk-UI Navigation components",
      "Change requests list view with filtering and search",
      "Detailed change request view with full ticket-style layout",
      "Approval request panel with parallel approvals visualization",
      "Task implementation list with checklist functionality",
      "Risk score gauge and assessment visualization",
      "Status progress chevron showing workflow statuses",
      "Conversation thread with comments and activity",
      "Technical context links and metadata display",
      "Alert banners for conflicts and important notifications",
      "Action control bar for change management operations",
      "Apps sidebar integration",
      "Composer for adding comments and responses",
      "Standardized text colors to Garden grey[900] (default) and grey[700] (subtle)",
      "Version indicator in header navigation",
      "Tasks overview card dynamically reflects live task state",
      "Enhanced audit log with event filtering and timeline icons",
    ],
    interactions: [
      'Click "Create request" to open the multi-step creation wizard',
      'Fill in change details and use "Generate details" for AI assistance',
      "Select a change type to see contextual approval workflows",
      "Navigate to an existing change request from the list",
      'View the "Details" tab for change overview and recommendations',
      'View the "Validation" tab to track tasks and approvals',
      'View the "Timeline" tab for complete audit log with filtering',
      "Click approval/task items to open detail panels",
      "Use the context panel (briefcase icon) to view risk, schedule, and metadata",
      "Test the tabs system - open multiple change requests as tabs",
      "Check off tasks and watch the progress update live in the Details tab",
      "Use audit log filter buttons to view specific event types",
    ],
    isLatest: false,
  },
];

// The newest release ships as GA alongside an EAP build of the same version,
// so it's named by its channel. Earlier releases have no channel to tell apart.
export const getVersionLabel = (version: Version, isEap = false) =>
  version.isLatest
    ? `V${version.version} ${isEap ? "EAP" : "GA"}`
    : `v${version.version}`;

export const getLatestVersion = () =>
  versions.find((v) => v.isLatest) || versions[versions.length - 1];
export const getVersion = (id: string) => versions.find((v) => v.id === id);
