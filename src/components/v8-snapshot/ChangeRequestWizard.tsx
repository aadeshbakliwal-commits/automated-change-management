import { useState, useEffect, useMemo } from "react";
import styled from "styled-components";
import {
  ThemeProvider,
  Alert,
  Button,
  Field,
  Input,
  MediaInput,
  Textarea,
  Tiles,
  Tag,
  ToggleButton,
  Well,
  MD,
  LG,
  XXL,
  PALETTE,
  getColor,
  DEFAULT_THEME,
  Stepper,
  Combobox,
  ComboboxField as ComboField,
  Option,
  OffsetPagination as Pagination,
} from "@zendesk-ui/react-components";
// No Flora 20px equivalent yet — Garden fallback (per flora-check).
import SearchIcon from "@zendeskgarden/svg-icons/src/16/search-stroke.svg?react";
import NewWindowIcon from "@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react";
import TriangleExclamationFillIcon from "@zendesk-ui/assets/icons/20px/triangle-exclamation-fill.svg?react";
// Reuse the admin-defined Change Playbooks as the wizard's selectable models.
import { defaultPlaybooks as adminPlaybooks } from "./admin/ChangeManagementTemplates";
import DateTimeField, { toLocalInput } from "./DateTimeField";
import DurationField from "./DurationField";
import { FitTagContainer } from "./FitTagContainer";
import RiskPill from "./RiskPill";
import ScheduleWindowTimeline, {
  type ScheduleTimelineTick,
} from "./ScheduleWindowTimeline";
import { AFFECTED_SYSTEMS } from "./affectedSystems";
import { getBlackoutWindows, getScheduleConflict } from "./scheduleConflicts";
import {
  ParallelApprovalEditor,
  type ParallelApprovalEditorDraft,
} from "./ticket/ParallelApprovalEditor";
// Flora exposes forms Label / Hint / Message as compound subcomponents of Field.
const Label = Field.Label;
const Hint = Field.Hint;
const Message = Field.Message;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: ${(p) =>
    getColor({ theme: p.theme, variable: "background.subtle" })};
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
  margin: 0;
`;

// Shared width for the wizard's form steps (basics, details, schedule,
// approvals). The playbook-selection grid keeps the wider ContentArea width.
const StepContent = styled.div`
  max-width: 600px;
`;

const FooterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${(p) => p.theme.space.sm};
`;

const FooterInner = styled.div`
  max-width: 1080px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const StickyFooter = styled.div`
  position: fixed;
  bottom: 0;
  left: 56px;
  right: 0;
  background: ${PALETTE.white};
  border-top: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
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

// Recommended windows shown as toggle chips (date range only). The chosen chip
// fills the custom Start/End fields below; editing a field clears the chip.
const ScheduleChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${(p) => p.theme.space.sm};
  margin-top: ${(p) => p.theme.space.xs};
`;

const ScheduleTimelinePreview = styled.div`
  width: 100%;
  max-width: 600px;
  margin-bottom: ${(p) => p.theme.space.lg};
`;

// Filled Flora warning icon at the end of a conflicting chip.
const ScheduleChipEndIcon = styled.span`
  display: inline-flex;
  margin-left: ${(p) => p.theme.space.xs};
  vertical-align: middle;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.warning" })};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const FormSection = styled.div`
  margin-bottom: ${(p) => p.theme.space.lg};
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${(p) => p.theme.space.md};
  margin-bottom: ${(p) => p.theme.space.lg};

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

const ReadOnlyInfoRow = styled(Well)`
  && {
    display: flex;
    align-items: center;
    gap: ${(p) => p.theme.space.md};
    padding: ${(p) => p.theme.space.md};
    margin-bottom: ${(p) => p.theme.space.lg};
  }
`;

const ReadOnlyInfoLabel = styled.div`
  width: 92px;
  flex-shrink: 0;
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
`;

const ReadOnlyInfoValue = styled(MD)`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${(p) => p.theme.space.xs};
  margin: 0;
  color: ${PALETTE.grey[900]};
  line-height: 20px;
`;

/* ---- Playbook selection (step 1) ---- */

const SearchField = styled.div`
  max-width: 360px;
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
  [data-garden-id="forms.tile_description"] {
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

// Change type shown as a light-grey tag with a colored dot + small label
// (dot colors match the admin change-policy matrix).
const TypeBadge = styled(Tag)`
  flex-shrink: 0;
  gap: ${(p) => p.theme.space.xxs};
`;

const TypeDot = styled.span<{ $color: string }>`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${(p) => p.$color};
  flex-shrink: 0;
`;

// Change type + risk level tags shown at the bottom of each playbook tile.
const TileTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${(p) => p.theme.space.xs};
  margin-top: ${(p) => p.theme.space.sm};
`;

const EmptyState = styled.div`
  padding: ${(p) => p.theme.space.base * 6}px 0;
  color: ${PALETTE.grey[600]};
`;

const TwoColRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${(p) => p.theme.space.base * 6}px;
  max-width: 600px;
`;

const DowntimeRow = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.sm};
  align-items: flex-end;
`;

type Playbook = {
  id: string;
  name: string;
  badge: "Standard" | "Normal" | "Emergency";
  description: string;
  risk: string;
  successRate: number | null;
};

// Change models offered when starting a change request. Sourced from the admin
// Change Playbooks (active ones); "Default" is listed first and pre-selected.
const PLAYBOOKS: Playbook[] = [
  {
    id: "default",
    name: "Default",
    badge: "Normal",
    description:
      "General-purpose change model for requests without a specific playbook.",
    risk: "Medium",
    successRate: null,
  },
  ...adminPlaybooks
    .filter((p) => p.status === "active")
    .map((p) => ({
      id: p.id,
      name: p.name,
      badge: p.changeType,
      description: p.shortDescription,
      risk: p.riskLevel,
      successRate: null,
    })),
];

const changeTypeColor = (badge: Playbook["badge"]): string => {
  if (badge === "Emergency") return PALETTE.red[600];
  if (badge === "Normal") return PALETTE.blue[600];
  return PALETTE.green[600];
};

// Number of playbook tiles shown per pagination page.
const ITEMS_PER_PAGE = 12;

// Approver options for the Approvals step, mirroring the ticket approval panel.
const APPROVER_GROUPS = ["Security Team Review", "Infrastructure Team"];

type ChangeType = "standard" | "normal" | "emergency";

interface ChangeRequestWizardProps {
  onCancel: () => void;
  onComplete?: (data: any) => void;
}

export default function ChangeRequestWizard(props: ChangeRequestWizardProps) {
  return (
    <ThemeProvider>
      <ChangeRequestWizardContent {...props} />
    </ThemeProvider>
  );
}

function ChangeRequestWizardContent({
  onCancel,
  onComplete,
}: ChangeRequestWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [schedulingWindow, setSchedulingWindow] = useState<string>("off-peak");

  // Calculate specific scheduling windows
  const getSchedulingWindows = () => {
    const now = new Date();
    const tonight = new Date(now);
    tonight.setHours(0, 0, 0, 0);
    tonight.setDate(tonight.getDate() + 1); // Tomorrow at midnight

    const tonightEnd = new Date(tonight);
    tonightEnd.setDate(tonightEnd.getDate() + 1);
    tonightEnd.setHours(4, 0, 0, 0);

    // Next weekend (Saturday)
    const weekend = new Date(now);
    const daysUntilSaturday = (6 - weekend.getDay() + 7) % 7 || 7;
    weekend.setDate(weekend.getDate() + daysUntilSaturday);
    weekend.setHours(8, 0, 0, 0);

    const weekendEnd = new Date(weekend);
    weekendEnd.setDate(weekendEnd.getDate() + 1);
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
    businessEnd.setDate(businessEnd.getDate() + 1);
    businessEnd.setHours(10, 0, 0, 0);

    return { tonight, tonightEnd, weekend, weekendEnd, business, businessEnd };
  };

  const windows = getSchedulingWindows();

  // Start of today — used to disable past dates in the schedule date pickers.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const formatWindowChip = (start: Date, end: Date) => {
    const d = (x: Date) =>
      x.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    const t = (x: Date) =>
      x.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    // Same-day windows show the date once; multi-day windows repeat it.
    return start.toDateString() === end.toDateString()
      ? `${d(start)} · ${t(start)} – ${t(end)}`
      : `${d(start)} ${t(start)} – ${d(end)} ${t(end)}`;
  };

  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    priority: "Medium",
    urgency: "",
    risk: "Medium",
    changeReason: "",
    changeImpact: "",
    plannedStart: "",
    plannedEnd: "",
    expectedDowntime: "",
    expectedDowntimeUnit: "minutes",
    userImpact: "",
    affectedSystems: "API Gateway, Auth Service",
    emergencyReason: "",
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

  // Validation for the required Basics fields, surfaced when Next is clicked empty.
  const [basicsErrors, setBasicsErrors] = useState<{
    subject?: boolean;
    description?: boolean;
  }>({});

  // Step 4 — Approvals. The editor reports the approver list and message fields.
  const [approvalEditorDraft, setApprovalEditorDraft] =
    useState<ParallelApprovalEditorDraft | null>(null);

  // Step 1 — playbook selection. "Default" is pre-selected and can only be
  // switched (radio tiles can't be unselected), so Next is always available.
  const [selectedPlaybook, setSelectedPlaybook] = useState<string>("default");
  const selectedPlaybookData = PLAYBOOKS.find(
    (playbook) => playbook.id === selectedPlaybook,
  );
  const selectedChangeType = selectedPlaybookData?.badge ?? "Normal";
  const changeType = selectedChangeType.toLowerCase() as ChangeType;

  const [currentPage, setCurrentPage] = useState(1);
  const [playbookSearch, setPlaybookSearch] = useState("");

  // Filter playbooks by the search query (name or description).
  const filteredPlaybooks = PLAYBOOKS.filter((p) => {
    const q = playbookSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  // Paginate the playbooks, up to ITEMS_PER_PAGE per page.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPlaybooks.length / ITEMS_PER_PAGE),
  );
  const pageItems = filteredPlaybooks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  // Step 2 — "Affected systems" multiselect combobox. The selection is stored
  // back into formData.affectedSystems as a comma-separated string so the rest
  // of the flow keeps its existing data model. Memoized to keep stable array
  // references for the controlled combobox.
  const [systemInput, setSystemInput] = useState("");
  // Selection is uncontrolled (Garden's combobox double-fires `option:click` when
  // `selectionValue` is controlled, which cancels catalog selections). We sync the
  // selection into formData one-way via onChange.
  const selectedSystems = useMemo(
    () =>
      formData.affectedSystems
        ? formData.affectedSystems
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    [formData.affectedSystems],
  );
  const systemOptions = useMemo(
    () => Array.from(new Set([...AFFECTED_SYSTEMS, ...selectedSystems])),
    [selectedSystems],
  );
  const trimmedSystemInput = systemInput.trim();
  const showAddSystem =
    trimmedSystemInput.length > 0 &&
    !systemOptions.some(
      (o) => o.toLowerCase() === trimmedSystemInput.toLowerCase(),
    );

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
      setFormData((prev) => ({ ...prev, affectedSystems: next.join(", ") }));
      setSystemInput("");
    } else if (changes.inputValue !== undefined) {
      setSystemInput(changes.inputValue);
    }
  };

  const handleSubmit = () => {
    // Only carry an approval draft forward if the requester actually added
    // approvers — otherwise the draft view shows approvals as "not added".
    const approvalSteps = approvalEditorDraft?.steps.map((step) => ({
      id: step.id,
      approvers: step.approvers.map((name) => ({
        name,
        isGroup: APPROVER_GROUPS.includes(name),
      })),
    }));
    const hasApprovers = approvalSteps?.some(
      (step) => step.approvers.length > 0,
    );
    const approvalDraft =
      approvalEditorDraft && approvalSteps && hasApprovers
        ? {
            // Keep both fields for compatibility with existing approval views.
            approvers: approvalSteps[0]?.approvers ?? [],
            steps: approvalSteps,
            subject: approvalEditorDraft.subject,
            description: approvalEditorDraft.description,
          }
        : null;

    // The playbook always carries a risk level, so pre-select it on the draft.
    const playbookRisk =
      PLAYBOOKS.find((p) => p.id === selectedPlaybook)?.risk ?? "Medium";

    onComplete?.({
      playbook: selectedPlaybook,
      changeType,
      ...formData,
      approvalDraft,
      riskLevel: formData.risk || playbookRisk,
    });
  };

  // ----- Schedule conflict detection -----
  const blackoutWindows = getBlackoutWindows();
  const scheduleConflict = getScheduleConflict(
    formData.plannedStart,
    formData.plannedEnd,
    blackoutWindows,
  );
  const scheduleTimelineTicks = useMemo<
    ScheduleTimelineTick[] | undefined
  >(() => {
    const start = new Date(formData.plannedStart);
    const end = new Date(formData.plannedEnd);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return undefined;
    }

    const startDay = new Date(start);
    startDay.setHours(0, 0, 0, 0);

    const previousDay = new Date(startDay);
    previousDay.setDate(previousDay.getDate() - 1);

    const endDay = new Date(end);
    endDay.setHours(0, 0, 0, 0);
    if (endDay.getTime() === startDay.getTime()) {
      endDay.setDate(endDay.getDate() + 1);
    }

    const formatDay = (date: Date) =>
      date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });

    return [
      { at: 0.2, label: formatDay(previousDay) },
      { at: 0.5, label: formatDay(startDay) },
      { at: 0.8, label: formatDay(endDay) },
    ];
  }, [formData.plannedEnd, formData.plannedStart]);

  // Recommended scheduling windows. This list is data-driven, so any number of
  // slots can be offered; each is checked against blackout windows so conflicts
  // surface directly on the tile.
  const recommendations = [
    {
      id: "off-peak",
      label: "Off-peak hours",
      start: windows.tonight,
      end: windows.tonightEnd,
      recommended: true,
    },
    {
      id: "weekend",
      label: "Weekend",
      start: windows.weekend,
      end: windows.weekendEnd,
      recommended: false,
    },
    {
      id: "business",
      label: "Business hours",
      start: windows.business,
      end: windows.businessEnd,
      recommended: false,
    },
  ].map((slot, index, slots) => ({
    ...slot,
    conflict:
      index === slots.length - 1
        ? getScheduleConflict(
            slot.start.toISOString(),
            slot.end.toISOString(),
            blackoutWindows,
          )
        : null,
  }));
  const visibleScheduleConflict = schedulingWindow
    ? (recommendations.find((slot) => slot.id === schedulingWindow)?.conflict ??
      null)
    : scheduleConflict;

  const isLastStep = currentStep === 3;

  return (
    <Container>
      <ContentWrapper>
        <MainColumn>
          <ContentArea>
            <XXL style={{ marginBottom: DEFAULT_THEME.space.xs }}>
              Create change request
            </XXL>
            <MD
              style={{
                color: PALETTE.grey[600],
                marginBottom: DEFAULT_THEME.space.lg,
              }}
            >
              Provide details about your change request. Every change is
              reviewed according to your organization's change management
              policy.
            </MD>

            <Stepper activeIndex={currentStep}>
              <Stepper.Step>
                <Stepper.Label>Select playbook</Stepper.Label>
                <Stepper.Content>
                  {currentStep === 0 && (
                    <>
                      <Hint
                        style={{
                          display: "block",
                          marginBottom: DEFAULT_THEME.space.base * 4,
                        }}
                      >
                        Select a change model to base this request on.
                      </Hint>

                      <SearchField>
                        <MediaInput
                          start={<SearchIcon />}
                          placeholder="Search playbooks"
                          aria-label="Search playbooks"
                          value={playbookSearch}
                          onChange={(e) => {
                            setPlaybookSearch(e.target.value);
                            setCurrentPage(1);
                          }}
                        />
                      </SearchField>

                      {pageItems.length === 0 ? (
                        <EmptyState>No playbooks available.</EmptyState>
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
                              </TileHeader>
                              <Tiles.Description>
                                {playbook.description}
                              </Tiles.Description>
                              <TileTags>
                                <TypeBadge size="small">
                                  <TypeDot
                                    $color={changeTypeColor(playbook.badge)}
                                  />
                                  <span>{playbook.badge}</span>
                                </TypeBadge>
                                <RiskPill level={playbook.risk} size="small">
                                  {playbook.risk} risk
                                </RiskPill>
                              </TileTags>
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
                    </>
                  )}
                </Stepper.Content>
              </Stepper.Step>
              <Stepper.Step>
                <Stepper.Label>The basics</Stepper.Label>
                <Stepper.Content>
                  {currentStep === 1 && (
                    <StepContent>
                      <FormSection>
                        <Field>
                          <Label>Title</Label>
                          <Input
                            required
                            value={formData.subject}
                            onChange={(e) => {
                              setFormData({
                                ...formData,
                                subject: e.target.value,
                              });
                              if (basicsErrors.subject)
                                setBasicsErrors((p) => ({
                                  ...p,
                                  subject: false,
                                }));
                            }}
                            aria-required="true"
                            validation={
                              basicsErrors.subject ? "error" : undefined
                            }
                          />
                          {basicsErrors.subject && (
                            <Message validation="error">Enter a title</Message>
                          )}
                        </Field>
                      </FormSection>

                      <FormSection>
                        <Field>
                          <Label>Description</Label>
                          <Hint>Share what is changing and why.</Hint>
                          <Textarea
                            required
                            value={formData.description}
                            onChange={(e) => {
                              setFormData({
                                ...formData,
                                description: e.target.value,
                              });
                              if (basicsErrors.description)
                                setBasicsErrors((p) => ({
                                  ...p,
                                  description: false,
                                }));
                            }}
                            rows={6}
                            aria-required="true"
                            validation={
                              basicsErrors.description ? "error" : undefined
                            }
                          />
                          {basicsErrors.description && (
                            <Message validation="error">
                              Enter a description
                            </Message>
                          )}
                        </Field>
                      </FormSection>

                      <ReadOnlyInfoRow>
                        <ReadOnlyInfoLabel>Change type</ReadOnlyInfoLabel>
                        <ReadOnlyInfoValue>
                          <TypeDot
                            $color={changeTypeColor(selectedChangeType)}
                          />
                          {selectedChangeType}
                        </ReadOnlyInfoValue>
                        <Button
                          isBasic
                          size="small"
                          aria-label="Edit change type by selecting a different playbook"
                          onClick={() => {
                            setBasicsErrors({});
                            setCurrentStep(0);
                          }}
                        >
                          Edit
                        </Button>
                      </ReadOnlyInfoRow>

                      <FormRow>
                        <ComboField>
                          <ComboField.Label>Priority</ComboField.Label>
                          <Combobox
                            isEditable={false}
                            selectionValue={formData.priority}
                            inputValue={formData.priority}
                            onChange={(changes) => {
                              if (
                                changes.selectionValue != null &&
                                typeof changes.selectionValue === "string"
                              ) {
                                setFormData({
                                  ...formData,
                                  priority: changes.selectionValue,
                                });
                              }
                            }}
                          >
                            <Option value="Low" label="Low">
                              Low
                            </Option>
                            <Option value="Medium" label="Medium">
                              Medium
                              <Option.Meta>Recommended</Option.Meta>
                            </Option>
                            <Option value="High" label="High">
                              High
                            </Option>
                          </Combobox>
                        </ComboField>

                        <ComboField>
                          <ComboField.Label>Risk level</ComboField.Label>
                          <Combobox
                            isEditable={false}
                            selectionValue={formData.risk}
                            inputValue={formData.risk}
                            aria-required="true"
                            onChange={(changes) => {
                              if (
                                changes.selectionValue != null &&
                                typeof changes.selectionValue === "string"
                              ) {
                                setFormData({
                                  ...formData,
                                  risk: changes.selectionValue,
                                });
                              }
                            }}
                          >
                            <Option value="Low" label="Low">
                              Low
                            </Option>
                            <Option value="Medium" label="Medium">
                              Medium
                              <Option.Meta>Recommended</Option.Meta>
                            </Option>
                            <Option value="High" label="High">
                              High
                            </Option>
                          </Combobox>
                        </ComboField>
                      </FormRow>

                      <FormSection>
                        <ComboField>
                          <ComboField.Label>Impacted assets</ComboField.Label>
                          <ComboField.Hint>
                            List the assets impacted by the change request.
                          </ComboField.Hint>
                          <FitTagContainer labels={selectedSystems}>
                            {(maxTags) => (
                              <Combobox
                                isAutocomplete
                                isEditable
                                isMultiselectable
                                aria-required="true"
                                maxTags={maxTags}
                                inputValue={systemInput}
                                onChange={handleSystemsChange}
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
                                    isSelected={selectedSystems.includes(
                                      system,
                                    )}
                                    isHidden={
                                      trimmedSystemInput.length > 0 &&
                                      !system
                                        .toLowerCase()
                                        .includes(
                                          trimmedSystemInput.toLowerCase(),
                                        )
                                    }
                                  />
                                ))}
                              </Combobox>
                            )}
                          </FitTagContainer>
                        </ComboField>
                      </FormSection>
                    </StepContent>
                  )}
                </Stepper.Content>
              </Stepper.Step>
              <Stepper.Step>
                <Stepper.Label>Schedule</Stepper.Label>
                <Stepper.Content>
                  {currentStep === 2 && (
                    <>
                      <Hint
                        style={{
                          display: "block",
                          marginBottom: DEFAULT_THEME.space.base * 4,
                        }}
                      >
                        Select a suggested time, or set a custom start and end
                        time
                      </Hint>
                      <FormSection style={{ marginBottom: 16 }}>
                        <div style={{ maxWidth: 280 }}>
                          <DurationField
                            start={formData.plannedStart}
                            onChange={(end) => {
                              // Resizing the window is a manual edit, so it no
                              // longer matches a recommended slot.
                              setSchedulingWindow("");
                              setFormData((prev) => ({
                                ...prev,
                                plannedEnd: end,
                              }));
                            }}
                          />
                        </div>
                      </FormSection>
                      {changeType !== "emergency" && (
                        <FormSection
                          style={{ marginBottom: DEFAULT_THEME.space.lg }}
                        >
                          <Field
                            style={{ marginBottom: DEFAULT_THEME.space.xs }}
                          >
                            <Label>Recommended</Label>
                          </Field>
                          <ScheduleChipRow>
                            {recommendations.map((rec) => (
                              <ToggleButton
                                key={rec.id}
                                size="medium"
                                isPressed={schedulingWindow === rec.id}
                                onClick={() => {
                                  setSchedulingWindow(rec.id);
                                  setFormData((prev) => ({
                                    ...prev,
                                    plannedStart: toLocalInput(rec.start),
                                    plannedEnd: toLocalInput(rec.end),
                                  }));
                                }}
                              >
                                {formatWindowChip(rec.start, rec.end)}
                                {rec.conflict && (
                                  <ScheduleChipEndIcon>
                                    <TriangleExclamationFillIcon />
                                  </ScheduleChipEndIcon>
                                )}
                              </ToggleButton>
                            ))}
                          </ScheduleChipRow>
                        </FormSection>
                      )}

                      <FormSection
                        style={{ marginBottom: DEFAULT_THEME.space.lg }}
                      >
                        <TwoColRow>
                          <DateTimeField
                            label="Start"
                            value={formData.plannedStart}
                            minValue={today}
                            onChange={(v) => {
                              // A manual edit means this is no longer a preset window.
                              setSchedulingWindow("");
                              setFormData((prev) => ({
                                ...prev,
                                plannedStart: v,
                              }));
                            }}
                          />
                          <DateTimeField
                            label="End"
                            value={formData.plannedEnd}
                            minValue={today}
                            onChange={(v) => {
                              setSchedulingWindow("");
                              setFormData((prev) => ({
                                ...prev,
                                plannedEnd: v,
                              }));
                            }}
                          />
                        </TwoColRow>
                      </FormSection>

                      <ScheduleTimelinePreview>
                        <ScheduleWindowTimeline
                          variant={
                            visibleScheduleConflict ? "conflict" : "others"
                          }
                          ticks={scheduleTimelineTicks}
                          showHeadline={false}
                          showConflictAlert={false}
                          changeLabel="This change"
                          showChangeStatus={false}
                        />
                      </ScheduleTimelinePreview>

                      {visibleScheduleConflict && (
                        <Alert
                          type="warning"
                          style={{
                            width: "100%",
                            maxWidth: 600,
                            marginBottom: DEFAULT_THEME.space.lg,
                          }}
                        >
                          <Alert.Title>Scheduling conflict</Alert.Title>
                          The selected time conflicts with another scheduled
                          change or window. Select a different time or adjust
                          the planned start and end.
                          <div
                            style={{ marginTop: DEFAULT_THEME.space.base * 3 }}
                          >
                            <Button
                              isLink
                              aria-label="View calendar (opens in a new tab)"
                              onClick={() =>
                                window.open(
                                  `${window.location.pathname}?view=calendar`,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                              }
                            >
                              View calendar
                              <Button.EndIcon
                                style={{
                                  width: DEFAULT_THEME.iconSizes.md,
                                  height: DEFAULT_THEME.iconSizes.md,
                                }}
                              >
                                <NewWindowIcon />
                              </Button.EndIcon>
                            </Button>
                          </div>
                        </Alert>
                      )}

                    </>
                  )}
                </Stepper.Content>
              </Stepper.Step>
              <Stepper.Step>
                <Stepper.Label>Approvals</Stepper.Label>
                <Stepper.Content>
                  {currentStep === 3 && (
                    <StepContent>
                      <Hint
                        style={{
                          display: "block",
                          marginBottom: DEFAULT_THEME.space.base * 4,
                        }}
                      >
                        Request the approvals this change needs. You can update
                        them later.
                      </Hint>

                      <ParallelApprovalEditor
                        onChange={setApprovalEditorDraft}
                      />
                    </StepContent>
                  )}
                </Stepper.Content>
              </Stepper.Step>
            </Stepper>
          </ContentArea>
        </MainColumn>
      </ContentWrapper>

      <StickyFooter>
        <FooterInner>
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
              onClick={() => {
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
                  setCurrentStep(currentStep + 1);
                } else if (isLastStep) {
                  handleSubmit();
                } else {
                  setCurrentStep(currentStep + 1);
                }
              }}
            >
              {isLastStep ? "Create draft" : "Next"}
            </Button>
          </FooterGroup>
        </FooterInner>
      </StickyFooter>
    </Container>
  );
}
