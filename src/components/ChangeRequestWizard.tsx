import { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import {
  ThemeProvider,
  Button,
  Field,
  Input,
  Textarea,
  Select,
  Tiles,
  FileUpload,
  File,
  FileList,
  Tag,
  SM,
  MD,
  LG,
  XXL,
  PALETTE,
  getColor,
  DEFAULT_THEME,
  Stepper,
  Timeline,
  Table,
  Combobox,
  ComboboxField as ComboField,
  Option,
  OptGroup,
  OffsetPagination as Pagination,
  DatePicker,
} from '@zendesk-ui/react-components';
// No Flora 20px equivalent yet — Garden fallback (per flora-check).
import AlertWarningIcon from '@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg?react';

// Flora exposes forms Label / Hint / Message as compound subcomponents of Field.
const Label = Field.Label;
const Hint = Field.Hint;
const Message = Field.Message;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: ${(p) => getColor({ theme: p.theme, variable: 'background.subtle' })};
`;

const ContentWrapper = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
  background: ${PALETTE.white};
`;

const MainColumn = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: ${(p) => p.theme.space.xl};
  padding-bottom: 100px;
`;

const ContentArea = styled.div`
  max-width: 1080px;
  margin: 0 auto;
`;

const RightColumn = styled.aside`
  width: 320px;
  flex-shrink: 0;
  border-left: 1px solid ${(p) => getColor({ theme: p.theme, variable: 'border.default' })};
  overflow-y: auto;
  padding: ${(p) => p.theme.space.md};
  padding-bottom: ${(p) => p.theme.space.base * 25}px;
`;

const SidebarTitle = styled(MD)`
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin-bottom: ${(p) => p.theme.space.base * 4}px;
`;

const PlaybookName = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  margin-bottom: ${(p) => p.theme.space.sm};
`;

/* Side-by-side label / value rows (grey label, dark value) per the Figma. */
const MetaRow = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.base * 6}px;
  align-items: baseline;
  padding: ${(p) => p.theme.space.xxs} 0;
`;

const MetaLabel = styled(MD)`
  flex: 0 0 ${(p) => p.theme.space.base * 28}px;
  color: ${PALETTE.grey[600]};
  margin: 0;
`;

const MetaValue = styled(MD)`
  flex: 1;
  color: ${PALETTE.grey[800]};
  margin: 0;
`;

const SidebarDivider = styled.div`
  border-top: 1px solid ${(p) => getColor({ theme: p.theme, variable: 'border.subtle' })};
  margin: ${(p) => p.theme.space.md} 0;
`;

/* Classification table styled like the admin "Change policy" risk matrix:
   a plain Garden Table inside a rounded, padded card (admin TableCard). */
const RiskMatrixCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${(p) => p.theme.space.base * 3}px;
  overflow: hidden;
  padding: ${(p) => p.theme.space.xs} ${(p) => p.theme.space.base * 4}px;

  tbody tr:last-child,
  tbody tr:last-child td {
    border-bottom: none;
  }
`;

/* Tighten Garden Timeline's default 20px vertical padding. The content and the
   dot separator share the same vertical padding so the dot stays aligned. */
const ExecutionTimeline = styled(Timeline)`
  [data-garden-id='timeline.content'] {
    padding: ${(p) => p.theme.space.xs} ${(p) => p.theme.space.base * 4}px;
  }

  [data-garden-id='timeline.content.separator'] {
    padding: ${(p) => p.theme.space.xs} ${(p) => p.theme.space.base}px;
  }
`;

const LifecycleState = styled(MD)`
  display: block;
  color: ${PALETTE.grey[800]};
`;

const LifecycleApproval = styled(SM)`
  display: block;
  color: ${PALETTE.grey[600]};
`;

const ConflictBanner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${(p) => p.theme.space.sm};
  margin-top: ${(p) => p.theme.space.md};
  padding: ${(p) => p.theme.space.sm} ${(p) => p.theme.space.md};
  border: 1px solid ${PALETTE.yellow[300]};
  background: ${PALETTE.yellow[100]};
  border-radius: ${(p) => p.theme.borderRadii.md};
  color: ${PALETTE.yellow[800]};

  svg {
    flex-shrink: 0;
    margin-top: 2px;
    color: ${PALETTE.yellow[700]};
  }
`;

const TagGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${(p) => p.theme.space.xs};
`;

const ApprovalRequestCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${(p) => p.theme.space.md};
  margin-top: ${(p) => p.theme.space.md};
  padding: ${(p) => p.theme.space.md};
  border: 1px solid ${(p) => getColor({ theme: p.theme, variable: 'border.default' })};
  border-radius: ${(p) => p.theme.borderRadii.md};
  background: ${(p) => getColor({ theme: p.theme, variable: 'background.subtle' })};
`;

const FooterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.sm};
`;

const StickyFooter = styled.div`
  position: fixed;
  bottom: 0;
  left: 56px;
  right: 0;
  background: ${PALETTE.white};
  border-top: 1px solid ${(p) => getColor({ theme: p.theme, variable: 'border.default' })};
  padding: ${(p) => p.theme.space.md} ${(p) => p.theme.space.xl};
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 100;
`;

const SectionTitle = styled(LG)`
  font-weight: 600;
  margin-bottom: ${(p) => p.theme.space.base * 6}px;
  color: ${PALETTE.grey[800]};
`;

const SchedulingTiles = styled(Tiles)`
  margin-top: ${(p) => p.theme.space.xs};

  /* Responsive grid so any number of recommended slots flows cleanly */
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(248px, 1fr));
  gap: ${(p) => p.theme.space.sm};
`;

const SlotTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${(p) => p.theme.space.xs};
  margin-top: ${(p) => p.theme.space.sm};
`;

const DateTimeRow = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.xs};
  align-items: flex-start;
`;

const DatePickerWrap = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const TimeFieldWrap = styled.div`
  flex: 0 0 132px;
`;

const FormSection = styled.div`
  margin-bottom: ${(p) => p.theme.space.lg};
`;

const RequiredIndicator = styled.span`
  margin-left: ${(p) => p.theme.space.xxs};
`;

/* ---- Playbook selection (step 1) ---- */

const FilterRow = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.base * 4}px;
  align-items: flex-end;
  margin-bottom: ${(p) => p.theme.space.base * 4}px;
`;

const PaginationWrap = styled.div`
  display: flex;
  justify-content: center;
  margin-top: ${(p) => p.theme.space.lg};
`;

const PlaybookTiles = styled(Tiles)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: ${(p) => p.theme.space.base * 4}px;
  text-align: left;

  /* No tile icon is used, so remove Garden's icon indent on the description */
  [data-garden-id='forms.tile_description'] {
    margin-left: 0;
  }
`;

const TileHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: ${(p) => p.theme.space.xs};
  margin-bottom: ${(p) => p.theme.space.xs};
`;

const TileTitle = styled.span`
  font-weight: 700;
  line-height: 1.3;
  min-width: 0;
`;

const Badge = styled(Tag)`
  flex-shrink: 0;
`;

const EmptyState = styled.div`
  padding: ${(p) => p.theme.space.base * 6}px 0;
  color: ${PALETTE.grey[600]};
`;

const TwoColRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${(p) => p.theme.space.base * 6}px;
`;

const DowntimeRow = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.sm};
  align-items: flex-end;
`;

type Playbook = {
  id: string;
  name: string;
  badge: 'Standard' | 'Normal' | 'Emergency';
  description: string;
  successRate: number | null;
};

// Change models offered when starting a change request. Default is listed first.
const PLAYBOOKS: Playbook[] = [
  { id: 'default', name: 'Default', badge: 'Normal', description: 'Default change model.', successRate: null },
  { id: 'change-registration', name: 'Change Registration', badge: 'Standard', description: 'This model is customized. Intend to capture low-risk changes. There are no approvals associated with this change model.', successRate: null },
  { id: 'cloud-infrastructure', name: 'Cloud Infrastructure', badge: 'Normal', description: 'This model can be used for provisioning and decommissioning cloud infrastructure services', successRate: 100 },
  { id: 'emergency', name: 'Emergency', badge: 'Emergency', description: 'ITIL Mode 1 Emergency Change', successRate: null },
  { id: 'network', name: 'Network', badge: 'Normal', description: 'This model can be used to create the Changes associated to network.', successRate: 95 },
  { id: 'normal', name: 'Normal', badge: 'Normal', description: 'ITIL Mode 1 Normal Change', successRate: 90 },
  { id: 'ot-change-advanced', name: 'OT Change - Advanced', badge: 'Normal', description: 'OT Change process with approvals', successRate: null },
  { id: 'ot-change-basic', name: 'OT Change - Basic', badge: 'Standard', description: 'OT Change process without approvals', successRate: null },
  { id: 'ot-change-remediation', name: 'OT Change - Remediation', badge: 'Normal', description: 'For remediation of vulnerable items', successRate: null },
  { id: 'add-network-switch', name: 'Add network switch to datacenter cabinet', badge: 'Standard', description: 'This standard change template describes adding a new network switch to a datacenter cabinet', successRate: 100 },
  { id: 'reboot-windows-server', name: 'Reboot Windows Server', badge: 'Standard', description: 'Reboot a Windows Server (after patching or to clear a fault) making sure that it is removed from monitoring alerts, that network attached storage is detached, and that it is gracefully restarted.', successRate: 100 },
  { id: 'microsoft-monthly-patching', name: 'Microsoft Monthly Patching Cycle', badge: 'Standard', description: 'Microsoft Monthly Patching Cycle', successRate: null },
  { id: 'decommission-domain-controller', name: 'Decommission local office Domain Controller', badge: 'Standard', description: 'Decommission a server from use including removal from backup, systems management and monitoring systems and disposal of hardware', successRate: 100 },
];

const BADGE_HUE: Record<Playbook['badge'], string> = {
  'Standard': 'green',
  'Normal': 'blue',
  'Emergency': 'red',
};

// Number of playbook tiles shown per pagination page.
const ITEMS_PER_PAGE = 12;

type ChangeType = 'standard' | 'normal' | 'emergency';

type Approval = { role: string; requirement: string };

// Approvals overview is derived from the change type. These are generic ITIL
// roles already used elsewhere in the prototype (Manager / CAB / ECAB).
const getApprovals = (type: ChangeType | ''): Approval[] => {
  switch (type) {
    case 'standard':
      return [];
    case 'emergency':
      return [{ role: 'Emergency CAB (ECAB)', requirement: 'Post-implementation review' }];
    case 'normal':
    default:
      return [
        { role: 'Line manager', requirement: 'Required' },
        { role: 'Change Advisory Board (CAB)', requirement: 'Required' },
      ];
  }
};

const getApprovalSummary = (type: ChangeType | '') => {
  const approvals = getApprovals(type);
  if (approvals.length === 0) return 'Pre-approved — no approval required';
  return approvals.map((a) => a.role).join(' · ');
};

const capitalize = (value: string) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : '');

// Read-only label + description for each change type, shown in Classification.
const CHANGE_TYPE_META: Record<ChangeType, { label: string; description: string }> = {
  standard: { label: 'Standard', description: 'Pre-approved, low risk changes with established procedures' },
  normal: { label: 'Normal', description: 'Requires full Change Advisory Board review and approval' },
  emergency: { label: 'Emergency', description: 'Critical issue requiring immediate implementation' },
};

type RiskLevel = 'low' | 'medium' | 'high';

const PRIORITY_COLUMNS = ['low', 'medium', 'high'] as const;

// Risk classification matrix (change type × priority), mirrored from the policy
// risk matrix in admin/GeneratedProcedure.
const RISK_MATRIX: { type: ChangeType; cells: { risk: RiskLevel; source: 'policy' | 'itil' }[] }[] = [
  { type: 'standard', cells: [{ risk: 'low', source: 'policy' }, { risk: 'low', source: 'policy' }, { risk: 'medium', source: 'policy' }] },
  { type: 'normal', cells: [{ risk: 'low', source: 'policy' }, { risk: 'medium', source: 'policy' }, { risk: 'high', source: 'policy' }] },
  { type: 'emergency', cells: [{ risk: 'medium', source: 'itil' }, { risk: 'high', source: 'policy' }, { risk: 'high', source: 'policy' }] },
];

// Mock approver groups / users for the "Create approval request" combobox.
// Group names align with getApprovals() so required approvers can be pre-selected.
const APPROVER_GROUPS = [
  'Change Advisory Board (CAB)',
  'Emergency CAB (ECAB)',
  'Line manager',
  'Security team',
  'Infrastructure team',
];
const APPROVER_USERS = ['Alex Rivera', 'Sam Taylor', 'Jordan Lee', 'Morgan Chen'];

// Mock catalog for the "Affected systems" combobox. Users can pick from these or
// type a value that isn't listed to add it as a custom tag.
const AFFECTED_SYSTEMS = [
  'Production Environment',
  'Staging Environment',
  'Auth Service',
  'API Gateway',
  'User Database',
  'Payment Service',
  'Notification Service',
  'Load Balancer',
  'Message Queue',
  'CDN',
];

// Deterministic mock policy version so the same playbook always shows the same value.
const POLICY_VERSIONS = ['v1.0', 'v1.4', 'v2.1', 'v2.3', 'v3.0'];
const getPolicyVersion = (id: string) => {
  if (!id) return '—';
  const hash = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return POLICY_VERSIONS[hash % POLICY_VERSIONS.length];
};

const RISK_META: Record<string, { label: string; hue: string }> = {
  low: { label: 'Low', hue: 'green' },
  medium: { label: 'Medium', hue: 'yellow' },
  high: { label: 'High', hue: 'red' },
};

type BlackoutWindow = { name: string; label: string; start: Date; end: Date };

// Formats a Date as a `YYYY-MM-DDTHH:mm` local string for datetime form state.
const toLocalInput = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// 30-minute time options (value in 24h `HH:mm`, label in 12h AM/PM) for the
// schedule time pickers.
const TIME_OPTIONS = (() => {
  const options: { value: string; label: string }[] = [];
  for (let h = 0; h < 24; h += 1) {
    for (const m of [0, 30]) {
      const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      const meridiem = h < 12 ? 'AM' : 'PM';
      options.push({
        value,
        label: `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${meridiem}`,
      });
    }
  }
  return options;
})();

// Mock freeze / maintenance / scheduled-change windows used to detect schedule
// conflicts. Computed relative to "now" so the demo always has a live example.
const getBlackoutWindows = (): BlackoutWindow[] => {
  const now = new Date();

  // Upcoming weekend — change freeze (Sat 00:00 through Sun 23:59).
  const freezeStart = new Date(now);
  const daysUntilSat = (6 - freezeStart.getDay() + 7) % 7 || 7;
  freezeStart.setDate(freezeStart.getDate() + daysUntilSat);
  freezeStart.setHours(0, 0, 0, 0);
  const freezeEnd = new Date(freezeStart);
  freezeEnd.setDate(freezeEnd.getDate() + 1);
  freezeEnd.setHours(23, 59, 59, 0);

  // Datacenter maintenance window — five days out, overnight.
  const maintStart = new Date(now);
  maintStart.setDate(maintStart.getDate() + 5);
  maintStart.setHours(1, 0, 0, 0);
  const maintEnd = new Date(maintStart);
  maintEnd.setHours(5, 0, 0, 0);

  // An already-scheduled change — four days out, evening.
  const schedStart = new Date(now);
  schedStart.setDate(schedStart.getDate() + 4);
  schedStart.setHours(22, 0, 0, 0);
  const schedEnd = new Date(schedStart);
  schedEnd.setHours(23, 30, 0, 0);

  return [
    { name: 'the quarterly change freeze window', label: 'Quarterly change freeze', start: freezeStart, end: freezeEnd },
    { name: 'a datacenter maintenance window', label: 'Datacenter maintenance', start: maintStart, end: maintEnd },
    { name: 'scheduled change CHG-2087 (database upgrade)', label: 'Scheduled change CHG-2087', start: schedStart, end: schedEnd },
  ];
};

interface ChangeRequestWizardProps {
  onCancel: () => void;
  onComplete?: (data: any) => void;
}

// Date + time field built on the Flora DatePicker. The calendar handles the date
// while a paired time input preserves the time of day (the calendar is date-only).
function DateTimeField({
  label,
  value,
  minValue,
  onChange,
}: {
  label: string;
  value: string;
  minValue?: Date;
  onChange: (value: string) => void;
}) {
  const parsed = value ? new Date(value) : undefined;
  const dateValue = parsed && !Number.isNaN(parsed.getTime()) ? parsed : undefined;
  const timeValue = value ? value.slice(11, 16) : '';

  return (
    <Field>
      <Label>{label}</Label>
      <DateTimeRow>
        <DatePickerWrap>
          <DatePicker
            value={dateValue}
            minValue={minValue}
            formatDate={(d) =>
              d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            }
            onChange={(d) => {
              if (!d || Number.isNaN(d.getTime())) return;
              const next = new Date(d);
              // The calendar only changes the date; keep the chosen time of day.
              if (dateValue) {
                next.setHours(dateValue.getHours(), dateValue.getMinutes(), 0, 0);
              }
              onChange(toLocalInput(next));
            }}
          >
            <Input placeholder="Select date" />
          </DatePicker>
        </DatePickerWrap>
        <TimeFieldWrap>
          <ComboField>
            <ComboField.Label hidden>{`${label} time`}</ComboField.Label>
            <Combobox
              key={timeValue || 'unset'}
              isEditable={false}
              listboxMaxHeight="240px"
              placeholder="Time"
              onChange={(changes) => {
                if (typeof changes.selectionValue === 'string') {
                  const datePart = value ? value.slice(0, 10) : toLocalInput(new Date()).slice(0, 10);
                  onChange(`${datePart}T${changes.selectionValue}`);
                }
              }}
            >
              {TIME_OPTIONS.map((o) => (
                <Option
                  key={o.value}
                  value={o.value}
                  label={o.label}
                  isSelected={o.value === timeValue}
                />
              ))}
            </Combobox>
          </ComboField>
        </TimeFieldWrap>
      </DateTimeRow>
    </Field>
  );
}

export default function ChangeRequestWizard(props: ChangeRequestWizardProps) {
  return (
    <ThemeProvider>
      <ChangeRequestWizardContent {...props} />
    </ThemeProvider>
  );
}

function ChangeRequestWizardContent({ onCancel, onComplete }: ChangeRequestWizardProps) {
  const [changeType, setChangeType] = useState<ChangeType | ''>('');
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [schedulingWindow, setSchedulingWindow] = useState<string>('off-peak');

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

  // Start of today — used to disable past dates in the schedule date pickers.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const formatWindowTime = (start: Date, end: Date) => {
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} - ${end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} EST`;
  };

  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: '',
    urgency: '',
    risk: '',
    implementationPlan: '',
    testPlan: '',
    backoutPlan: '',
    plannedStart: '',
    plannedEnd: '',
    expectedDowntime: '',
    expectedDowntimeUnit: 'minutes',
    userImpact: '',
    affectedSystems: '',
    emergencyReason: ''
  });

  // Pre-fill the default recommended window so the schedule always has concrete
  // dates even if the requester never opens the slot tiles.
  useEffect(() => {
    if (!formData.plannedStart && !formData.plannedEnd) {
      setFormData((prev) => ({
        ...prev,
        plannedStart: toLocalInput(windows.tonight),
        plannedEnd: toLocalInput(windows.tonightEnd),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [attachments, setAttachments] = useState<File[]>([]);

  // Approval request form — defaults are pre-filled so the requester can review/edit.
  const [approvalSubject, setApprovalSubject] = useState('Approval to proceed with this change');
  const [approvalDescription, setApprovalDescription] = useState(
    'Please review the change details, risk assessment, and implementation and rollback plans, then approve so we can schedule the implementation window.'
  );
  // Tracks whether any approver is selected so the combobox placeholder can be
  // hidden once a selection exists.
  const [hasApprovers, setHasApprovers] = useState(false);
  // Validation for the required Basics fields, surfaced when Next is clicked empty.
  const [basicsErrors, setBasicsErrors] = useState<{ subject?: boolean; description?: boolean }>({});

  // Step 1 — playbook selection. "Default" is pre-selected and can only be
  // switched (radio tiles can't be unselected), so Next is always available.
  const [selectedPlaybook, setSelectedPlaybook] = useState<string>('default');
  const [playbookSearch, setPlaybookSearch] = useState('');
  const filteredPlaybooks = PLAYBOOKS.filter((p) => {
    const q = playbookSearch.trim().toLowerCase();
    return q === '' || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
  });

  const [currentPage, setCurrentPage] = useState(1);

  // Return to the first page whenever the search changes.
  useEffect(() => {
    setCurrentPage(1);
  }, [playbookSearch]);

  // Paginate the real playbooks, up to ITEMS_PER_PAGE per page. The page count
  // adjusts to the (filtered) result set.
  const totalPages = Math.max(1, Math.ceil(filteredPlaybooks.length / ITEMS_PER_PAGE));
  const pageItems = filteredPlaybooks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Step 2 — "Affected systems" multiselect combobox. The selection is stored
  // back into formData.affectedSystems as a comma-separated string so the rest
  // of the flow keeps its existing data model. Memoized to keep stable array
  // references for the controlled combobox.
  const [systemInput, setSystemInput] = useState('');
  // Selection is uncontrolled (Garden's combobox double-fires `option:click` when
  // `selectionValue` is controlled, which cancels catalog selections). We sync the
  // selection into formData one-way via onChange, and bump this key to remount the
  // combobox so it re-reads programmatic values (e.g. AI auto-fill) as initial tags.
  const [systemsResetKey, setSystemsResetKey] = useState(0);
  const selectedSystems = useMemo(
    () =>
      formData.affectedSystems
        ? formData.affectedSystems.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    [formData.affectedSystems]
  );
  const systemOptions = useMemo(
    () => Array.from(new Set([...AFFECTED_SYSTEMS, ...selectedSystems])),
    [selectedSystems]
  );
  const trimmedSystemInput = systemInput.trim();
  const showAddSystem =
    trimmedSystemInput.length > 0 &&
    !systemOptions.some((o) => o.toLowerCase() === trimmedSystemInput.toLowerCase());

  const handleSystemsChange = (changes: {
    type: string;
    selectionValue?: string | string[] | null;
    inputValue?: string;
  }) => {
    if (changes.selectionValue !== undefined) {
      const next = Array.isArray(changes.selectionValue)
        ? changes.selectionValue
        : changes.selectionValue
          ? [changes.selectionValue]
          : [];
      setFormData((prev) => ({ ...prev, affectedSystems: next.join(', ') }));
      setSystemInput('');
    } else if (changes.inputValue !== undefined) {
      setSystemInput(changes.inputValue);
    }
  };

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
      risk: 'medium',
      implementationPlan: `1. Review current configuration\n2. Apply the changes described: ${formData.subject}\n3. Verify functionality\n4. Monitor for issues`,
      testPlan: `1. Verify the system operates as expected after changes\n2. Test all affected workflows\n3. Confirm no regression in existing functionality`,
      backoutPlan: `1. Document current state before changes\n2. If issues occur, revert to previous configuration\n3. Restore from backup if necessary\n4. Notify stakeholders of rollback`,
      affectedSystems: 'Production Environment',
      userImpact: 'Users may experience brief service interruption during deployment',
      expectedDowntime: '15',
      expectedDowntimeUnit: 'minutes'
    };

    // Populate the form with generated data
    setChangeType(suggestions.changeType);
    setFormData({
      ...formData,
      priority: suggestions.priority,
      urgency: suggestions.urgency,
      risk: suggestions.risk,
      implementationPlan: suggestions.implementationPlan,
      testPlan: suggestions.testPlan,
      backoutPlan: suggestions.backoutPlan,
      affectedSystems: suggestions.affectedSystems,
      userImpact: suggestions.userImpact,
      expectedDowntime: suggestions.expectedDowntime,
      expectedDowntimeUnit: suggestions.expectedDowntimeUnit
    });
    // Remount the affected-systems combobox so the auto-filled value shows as a tag.
    setSystemsResetKey((k) => k + 1);

    setIsGenerating(false);
  };

  const handleSubmit = () => {
    console.log('Creating change request:', { playbook: selectedPlaybook, changeType, ...formData });
    onComplete?.({ playbook: selectedPlaybook, changeType, ...formData });
  };

  // Send the user back to playbook selection to start over.
  const handleChangePlaybook = () => {
    setSelectedPlaybook('');
    setCurrentStep(0);
  };

  // ----- Derived context for the right sidebar -----
  const selectedPlaybookObj = PLAYBOOKS.find((p) => p.id === selectedPlaybook);
  const playbookName = selectedPlaybookObj?.name ?? 'Selected playbook';
  const policyVersion = getPolicyVersion(selectedPlaybook);
  const approvals = getApprovals(changeType);
  const riskMeta = formData.risk ? RISK_META[formData.risk] : null;

  // Only the selected change type + priority cell from the policy risk matrix.
  const selectedMatrixRow = RISK_MATRIX.find((row) => row.type === changeType);
  const selectedPriorityIndex = PRIORITY_COLUMNS.findIndex((col) => col === formData.priority);
  const selectedRiskCell =
    selectedMatrixRow && selectedPriorityIndex >= 0
      ? selectedMatrixRow.cells[selectedPriorityIndex]
      : null;

  const lifecycle: { state: string; detail?: string }[] = [
    { state: 'Draft' },
    { state: 'Pending approval', detail: getApprovalSummary(changeType) },
    { state: 'Scheduled' },
    { state: 'Implementation' },
    { state: 'Completed' },
  ];

  // ----- Schedule conflict detection -----
  const blackoutWindows = getBlackoutWindows();
  const getScheduleConflict = (startStr: string, endStr: string): BlackoutWindow | null => {
    if (!startStr || !endStr) return null;
    const start = new Date(startStr).getTime();
    const end = new Date(endStr).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
    return blackoutWindows.find((w) => start < w.end.getTime() && w.start.getTime() < end) ?? null;
  };
  const scheduleConflict = getScheduleConflict(formData.plannedStart, formData.plannedEnd);

  // Recommended scheduling windows. This list is data-driven, so any number of
  // slots can be offered; each is checked against blackout windows so conflicts
  // surface directly on the tile.
  const recommendations = [
    { id: 'off-peak', label: 'Off-peak hours', start: windows.tonight, end: windows.tonightEnd, recommended: true },
    { id: 'weekend', label: 'Weekend', start: windows.weekend, end: windows.weekendEnd, recommended: false },
    { id: 'business', label: 'Business hours', start: windows.business, end: windows.businessEnd, recommended: false },
  ].map((slot) => ({
    ...slot,
    conflict: getScheduleConflict(slot.start.toISOString(), slot.end.toISOString()),
  }));

  const isLastStep = currentStep === 3;

  return (
    <Container>
      <ContentWrapper>
        <MainColumn>
          <ContentArea>
            <XXL style={{ marginBottom: DEFAULT_THEME.space.xs }}>Create change request</XXL>
            <MD style={{ color: PALETTE.grey[600], marginBottom: DEFAULT_THEME.space.lg }}>
              Complete the form below to create a new change request. All changes will be reviewed according to your organization's change management policy.
            </MD>

            <Stepper activeIndex={currentStep}>
              {/* Step 0: Select playbook */}
              <Stepper.Step>
                <Stepper.Label>Select playbook</Stepper.Label>
                <Stepper.Content>
                  <Hint style={{ display: 'block', marginBottom: DEFAULT_THEME.space.base * 4 }}>
                    Choose a change model to base this request on.
                  </Hint>

                  <FilterRow>
                    <Field style={{ width: 400 }}>
                      <Label>Search</Label>
                      <Input
                        value={playbookSearch}
                        onChange={(e) => setPlaybookSearch(e.target.value)}
                        placeholder="Search playbooks"
                      />
                    </Field>
                  </FilterRow>

                  {pageItems.length === 0 ? (
                    <EmptyState>No playbooks match your search.</EmptyState>
                  ) : (
                    <PlaybookTiles
                      name="playbook"
                      isCentered={false}
                      value={selectedPlaybook}
                      onChange={(e) => setSelectedPlaybook(e.target.value)}
                    >
                      {pageItems.map((playbook) => (
                        <Tiles.Tile key={playbook.id} value={playbook.id}>
                          <TileHeader>
                            <TileTitle>{playbook.name}</TileTitle>
                            <Badge hue={BADGE_HUE[playbook.badge]} size="small">
                              <span>{playbook.badge}</span>
                            </Badge>
                          </TileHeader>
                          <Tiles.Description>{playbook.description}</Tiles.Description>
                        </Tiles.Tile>
                      ))}
                    </PlaybookTiles>
                  )}

                  {totalPages > 1 && (
                    <PaginationWrap>
                      <Pagination
                        totalPages={totalPages}
                        currentPage={currentPage}
                        onChange={(page) => setCurrentPage(page)}
                      />
                    </PaginationWrap>
                  )}
                </Stepper.Content>
              </Stepper.Step>

              {/* Step 1: Basics */}
              <Stepper.Step>
                <Stepper.Label>Basics</Stepper.Label>
                <Stepper.Content>
                  <FormSection>
                    <Field>
                      <Label>
                        Name
                        <RequiredIndicator aria-hidden="true">* (required)</RequiredIndicator>
                      </Label>
                      <Input
                        value={formData.subject}
                        onChange={(e) => {
                          setFormData({ ...formData, subject: e.target.value });
                          if (basicsErrors.subject) setBasicsErrors((p) => ({ ...p, subject: false }));
                        }}
                        placeholder="Brief summary of the change"
                        aria-required="true"
                        validation={basicsErrors.subject ? 'error' : undefined}
                      />
                      {basicsErrors.subject && (
                        <Message validation="error">Enter a name</Message>
                      )}
                    </Field>
                  </FormSection>

                  <FormSection>
                    <Field>
                      <Label>
                        Description
                        <RequiredIndicator aria-hidden="true">*</RequiredIndicator>
                      </Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => {
                          setFormData({ ...formData, description: e.target.value });
                          if (basicsErrors.description) setBasicsErrors((p) => ({ ...p, description: false }));
                        }}
                        placeholder="Detailed explanation of what is changing and why..."
                        rows={6}
                        aria-required="true"
                        validation={basicsErrors.description ? 'error' : undefined}
                      />
                      {basicsErrors.description && (
                        <Message validation="error">Enter a description</Message>
                      )}
                    </Field>
                  </FormSection>

                  <FormSection>
                    <Field>
                      <Label>Attachments</Label>
                      <Hint>Add relevant documentation, diagrams, or supporting files for AI analysis</Hint>
                      <div style={{ marginTop: DEFAULT_THEME.space.xxs }} onClick={() => {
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
                        <FileList style={{ marginTop: DEFAULT_THEME.space.sm }}>
                          {attachments.map((file: any, index) => (
                            <div key={index} style={{ marginBottom: index < attachments.length - 1 ? DEFAULT_THEME.space.xs : 0 }}>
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

              {/* Step 2: Change details */}
              <Stepper.Step>
                <Stepper.Label>Change details</Stepper.Label>
                <Stepper.Content>
                  <Hint style={{ display: 'block', marginBottom: DEFAULT_THEME.space.base * 4 }}>
                    Standard and custom fields below were pre-filled from the "{playbookName}" playbook and your description. Review and adjust as needed.
                  </Hint>

                  <SectionTitle>Classification</SectionTitle>

                  <FormSection>
                    {changeType && selectedRiskCell ? (
                      <>
                        <RiskMatrixCard>
                          <Table>
                            <Table.Head>
                              <Table.HeaderRow>
                                <Table.HeaderCell>Change type</Table.HeaderCell>
                                <Table.HeaderCell>Priority</Table.HeaderCell>
                                <Table.HeaderCell>Notes</Table.HeaderCell>
                              </Table.HeaderRow>
                            </Table.Head>
                            <Table.Body>
                              <Table.Row>
                                <Table.Cell>
                                  <strong>{CHANGE_TYPE_META[changeType].label}</strong>
                                </Table.Cell>
                                <Table.Cell>
                                  <Tag hue={RISK_META[selectedRiskCell.risk].hue} size="small">
                                    <span>{RISK_META[selectedRiskCell.risk].label} risk</span>
                                  </Tag>{' '}
                                  <Tag hue={selectedRiskCell.source === 'policy' ? 'blue' : 'grey'} size="small">
                                    <span>{selectedRiskCell.source === 'policy' ? 'FROM POLICY' : 'ITIL DEFAULT'}</span>
                                  </Tag>
                                </Table.Cell>
                                <Table.Cell>
                                  {CHANGE_TYPE_META[changeType].description} · {capitalize(formData.urgency) || '—'} urgency.
                                </Table.Cell>
                              </Table.Row>
                            </Table.Body>
                          </Table>
                        </RiskMatrixCard>
                      </>
                    ) : (
                      <Hint style={{ display: 'block' }}>
                        Risk is auto-assessed from the change type and priority per policy.
                      </Hint>
                    )}
                  </FormSection>

                  <SectionTitle style={{ marginTop: DEFAULT_THEME.space.xl }}>Required approvals</SectionTitle>

                  {approvals.length === 0 ? (
                    <FormSection>
                      <Hint style={{ display: 'block' }}>
                        Pre-approved — no approvals required for this change type.
                      </Hint>
                    </FormSection>
                  ) : (
                    <FormSection>
                      <TagGroup>
                        {approvals.map((approval) => (
                          <Tag key={approval.role} hue="grey" size="large">
                            <span>{approval.role}</span>
                          </Tag>
                        ))}
                      </TagGroup>

                      <ApprovalRequestCard>
                        <MD style={{ fontWeight: 700, color: PALETTE.grey[800] }}>
                          Create approval request
                        </MD>

                        <ComboField>
                          <ComboField.Label>Approvers</ComboField.Label>
                          <Combobox
                            isAutocomplete
                            isMultiselectable
                            maxTags={3}
                            placeholder={hasApprovers ? undefined : 'Search users and groups'}
                            onChange={(changes) => {
                              if (changes.selectionValue !== undefined) {
                                const v = changes.selectionValue;
                                setHasApprovers(Array.isArray(v) ? v.length > 0 : Boolean(v));
                              }
                            }}
                          >
                            <OptGroup legend="Groups">
                              {APPROVER_GROUPS.map((group) => (
                                <Option key={group} value={group} />
                              ))}
                            </OptGroup>
                            <OptGroup legend="Users">
                              {APPROVER_USERS.map((user) => (
                                <Option key={user} value={user} />
                              ))}
                            </OptGroup>
                          </Combobox>
                        </ComboField>

                        <Field>
                          <Label>Subject</Label>
                          <Hint>What you need approved</Hint>
                          <Input
                            value={approvalSubject}
                            onChange={(e) => setApprovalSubject(e.target.value)}
                          />
                        </Field>

                        <Field>
                          <Label>Description</Label>
                          <Hint>The info the approver needs to make a decision</Hint>
                          <Textarea
                            value={approvalDescription}
                            onChange={(e) => setApprovalDescription(e.target.value)}
                            rows={4}
                          />
                        </Field>
                      </ApprovalRequestCard>
                    </FormSection>
                  )}

                  <SectionTitle style={{ marginTop: DEFAULT_THEME.space.xl }}>Implementation details</SectionTitle>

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

                  <SectionTitle style={{ marginTop: DEFAULT_THEME.space.xl }}>Impact</SectionTitle>

                  <FormSection>
                    <DowntimeRow>
                      <Field style={{ flex: '0 0 160px' }}>
                        <Label>Expected downtime</Label>
                        <Input
                          type="number"
                          min={0}
                          value={formData.expectedDowntime}
                          onChange={(e) => setFormData({ ...formData, expectedDowntime: e.target.value })}
                          placeholder="e.g., 15"
                        />
                      </Field>
                      <Field style={{ flex: '0 0 200px' }}>
                        <Label>Unit</Label>
                        <Select
                          value={formData.expectedDowntimeUnit}
                          onChange={(e) => setFormData({ ...formData, expectedDowntimeUnit: e.target.value })}
                        >
                          <option value="seconds">Seconds</option>
                          <option value="minutes">Minutes</option>
                          <option value="hours">Hours</option>
                          <option value="days">Days</option>
                        </Select>
                      </Field>
                    </DowntimeRow>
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
                    <ComboField>
                      <ComboField.Label>Affected systems</ComboField.Label>
                      <Combobox
                        key={systemsResetKey}
                        isAutocomplete
                        isEditable
                        isMultiselectable
                        maxTags={3}
                        inputValue={systemInput}
                        onChange={handleSystemsChange}
                        placeholder={
                          selectedSystems.length > 0
                            ? undefined
                            : 'e.g., Auth Service, API Gateway, User Database'
                        }
                      >
                        {showAddSystem && (
                          <Option
                            type="add"
                            value={trimmedSystemInput}
                            label={`Add "${trimmedSystemInput}"`}
                          />
                        )}
                        {systemOptions.map((system) => (
                          <Option
                            key={system}
                            value={system}
                            isSelected={selectedSystems.includes(system)}
                            isHidden={
                              trimmedSystemInput.length > 0 &&
                              !system.toLowerCase().includes(trimmedSystemInput.toLowerCase())
                            }
                          />
                        ))}
                      </Combobox>
                    </ComboField>
                  </FormSection>
                </Stepper.Content>
              </Stepper.Step>

              {/* Step 3: Schedule */}
              <Stepper.Step>
                <Stepper.Label>Schedule</Stepper.Label>
                <Stepper.Content>
                  <SectionTitle>Scheduling</SectionTitle>

                  {changeType !== 'emergency' && (
                    <FormSection>
                      <Field>
                        <Label>Recommended slots</Label>
                        <Hint style={{ marginBottom: DEFAULT_THEME.space.xs }}>
                          Pick a suggested window, or set the planned start and end below
                        </Hint>
                        <SchedulingTiles
                          name="scheduling-window"
                          value={schedulingWindow}
                          onChange={(e) => {
                            const value = e.target.value;
                            setSchedulingWindow(value);

                            // Auto-populate dates when selecting a preset window
                            const rec = recommendations.find((r) => r.id === value);
                            if (rec) {
                              setFormData({
                                ...formData,
                                plannedStart: toLocalInput(rec.start),
                                plannedEnd: toLocalInput(rec.end),
                              });
                            }
                          }}
                        >
                          {recommendations.map((rec) => (
                            <Tiles.Tile value={rec.id} key={rec.id}>
                              <Tiles.Label>{rec.label}</Tiles.Label>
                              <Tiles.Description>
                                {formatWindowTime(rec.start, rec.end)}
                              </Tiles.Description>
                              <SlotTags>
                                {rec.recommended && (
                                  <Tag hue="blue" size="small">
                                    <span>Recommended</span>
                                  </Tag>
                                )}
                                {rec.conflict ? (
                                  <Tag hue="yellow" size="small">
                                    <span>Conflict</span>
                                  </Tag>
                                ) : (
                                  <Tag hue="green" size="small">
                                    <span>Available</span>
                                  </Tag>
                                )}
                              </SlotTags>
                            </Tiles.Tile>
                          ))}
                        </SchedulingTiles>
                      </Field>
                    </FormSection>
                  )}

                  <FormSection>
                    <TwoColRow>
                      <DateTimeField
                        label="Planned start"
                        value={formData.plannedStart}
                        minValue={today}
                        onChange={(v) => {
                          // A manual edit means this is no longer a preset window.
                          setSchedulingWindow('');
                          setFormData((prev) => ({ ...prev, plannedStart: v }));
                        }}
                      />
                      <DateTimeField
                        label="Planned end"
                        value={formData.plannedEnd}
                        minValue={today}
                        onChange={(v) => {
                          setSchedulingWindow('');
                          setFormData((prev) => ({ ...prev, plannedEnd: v }));
                        }}
                      />
                    </TwoColRow>
                  </FormSection>

                  {scheduleConflict && (
                    <ConflictBanner role="alert">
                      <AlertWarningIcon />
                      <div>
                        <SM style={{ fontWeight: 700, display: 'block' }}>Scheduling conflict</SM>
                        <SM>
                          This time overlaps with {scheduleConflict.name}. Choose a different slot or adjust the planned start and end.
                        </SM>
                      </div>
                    </ConflictBanner>
                  )}
                </Stepper.Content>
              </Stepper.Step>
            </Stepper>
          </ContentArea>
        </MainColumn>

        {currentStep > 0 && (
          <RightColumn>
            <SidebarTitle>Change overview</SidebarTitle>

            <PlaybookName>{playbookName}</PlaybookName>

            <MetaRow>
              <MetaLabel>Playbook ID</MetaLabel>
              <MetaValue>{selectedPlaybook || '—'}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaLabel>Policy version</MetaLabel>
              <MetaValue>{policyVersion}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaLabel>Risk assessment</MetaLabel>
              {riskMeta ? (
                <Tag hue={riskMeta.hue} size="small">
                  <span>{riskMeta.label}</span>
                </Tag>
              ) : (
                <MetaValue>Not assessed</MetaValue>
              )}
            </MetaRow>

            <Button
              onClick={handleChangePlaybook}
              style={{ marginTop: DEFAULT_THEME.space.sm }}
            >
              Change playbook
            </Button>

            <SidebarDivider />

            <SidebarTitle>Execution steps</SidebarTitle>
            <ExecutionTimeline>
              {lifecycle.map((stage) => (
                <Timeline.Item key={stage.state}>
                  <Timeline.Content>
                    <LifecycleState>{stage.state}</LifecycleState>
                    {stage.detail && <LifecycleApproval>{stage.detail}</LifecycleApproval>}
                  </Timeline.Content>
                </Timeline.Item>
              ))}
            </ExecutionTimeline>
          </RightColumn>
        )}
      </ContentWrapper>

      <StickyFooter>
        <FooterGroup>
          <Button isBasic onClick={onCancel}>
            Cancel
          </Button>
        </FooterGroup>
        <FooterGroup>
          {currentStep > 0 && (
            <Button isBasic onClick={() => setCurrentStep(currentStep - 1)}>
              Back
            </Button>
          )}
          <Button
            isPrimary
            disabled={isGenerating}
            onClick={async () => {
              if (currentStep === 1) {
                // Basics fields are required — surface inline errors instead of blocking Next.
                const nextErrors = {
                  subject: !formData.subject.trim(),
                  description: !formData.description.trim(),
                };
                if (nextErrors.subject || nextErrors.description) {
                  setBasicsErrors(nextErrors);
                  return;
                }
                setBasicsErrors({});
                // Generate the change details when moving from Basics to Change details
                await handleGenerateDetails();
                setCurrentStep(currentStep + 1);
              } else if (isLastStep) {
                handleSubmit();
              } else {
                setCurrentStep(currentStep + 1);
              }
            }}
          >
            {isGenerating ? 'Generating...' : isLastStep ? 'Submit change request' : 'Next'}
          </Button>
        </FooterGroup>
      </StickyFooter>
    </Container>
  );
}
