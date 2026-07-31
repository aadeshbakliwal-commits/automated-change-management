import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import styled, { css } from "styled-components";
import {
  DEFAULT_THEME,
  IconButton,
  LG,
  MD,
  PALETTE,
  Stepper,
  Tabs,
  Tooltip,
  Well,
} from "@zendesk-ui/react-components";
// No Flora equivalents yet — Garden fallbacks (per flora-check).
import EyeIcon from "@zendeskgarden/svg-icons/src/16/eye-stroke.svg?react";
import CloseIcon from "@zendeskgarden/svg-icons/src/16/x-stroke.svg?react";
import { useVisionMode } from "../VisionModeContext";
import { FieldGlyph } from "./FieldGlyph";
import { copilotLabelProps } from "./CopilotTargetable";
import SectionCopilotAction from "./SectionCopilotAction";
import TabCount, { TabLabel } from "./TabCount";
import {
  RequestFieldControl,
  RequestFieldSetup,
} from "./RequestFieldPreview";
import {
  FieldTypeIcon,
  type RequestFormField,
} from "./requestFormFieldTypes";
import { getRequirement, groupFieldsByStep } from "./requestFormSteps";

export type { RequestFormField } from "./requestFormFieldTypes";

type Grouping = "all" | "required" | "optional" | "steps";

/** Long enough to read as a movement, short enough not to sit in the way. */
const EXPAND_DURATION = 200;

/** Garden's small icon button, which is what the tile's close control is. */
const CLOSE_BUTTON_SIZE = 32;

/** The breathing room around an open tile's body, matched top and bottom. */
const BODY_INSET = `${DEFAULT_THEME.space.base * 4}px`;

const REQUEST_FIELDS: RequestFormField[] = [
  { name: "Title", value: "", type: "Textbox", isRequired: true },
  { name: "Description", value: "", type: "Text area", isRequired: true },
  { name: "Business justification", value: "", type: "Text area" },
  {
    name: "Requester",
    value: "Auto from logged-in user",
    type: "Textbox",
  },
  {
    name: "Request date",
    value: "Auto (submission timestamp)",
    type: "Date picker",
  },
  {
    name: "Change ID",
    value: "Auto-generated (CHG-XXXXXX)",
    type: "Textbox",
  },
  {
    name: "Affected systems",
    value:
      "Production service(s), PagerDuty, Status page, Argo CD / deploy pipeline",
    type: "Multi-select",
    isRequired: true,
  },
  { name: "Severity", value: "High", type: "Dropdown" },
  { name: "Hotfix artifact", value: "", type: "URL" },
  {
    name: "Blast radius",
    value:
      "Affects ~3% of active tenants on the EU-west cluster using the v2 mailer pipeline. Read paths and dashboards remain unaffected. No data loss expected; queued messages will retry automatically. Internal tools (admin console, billing) are not impacted.",
    type: "Text area",
  },
  { name: "Rollback plan", value: "", type: "Text area" },
  {
    name: "Customer comms draft",
    value:
      "We're investigating an issue impacting outbound email delivery for a subset of Gmail and Outlook recipients. A fix is being rolled out and we expect full recovery within the next 15 minutes. No customer action is required. We'll post the next update on status.acme.com within 10 minutes.",
    type: "Text area",
  },
  { name: "Test plan", value: "", type: "Text area" },
  { name: "Lead time", value: "72 hours", type: "Text area" },
  { name: "Planned start date", value: "", type: "Date picker" },
  { name: "Planned end date", value: "", type: "Date picker" },
];

const Variations = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.lg};
`;

const VariationBlock = styled.article`
  min-width: 0;
`;

const VariationTitle = styled(LG).attrs({ tag: "h3" })`
  margin: 0 0 ${DEFAULT_THEME.space.xxs};
  color: ${PALETTE.grey[900]};
`;

const VariationDescription = styled(MD).attrs({ tag: "p" })`
  margin: 0 0 ${DEFAULT_THEME.space.sm};
  color: ${PALETTE.grey[700]};
`;

const PreviewWell = styled(Well)`
  && {
    padding: 0;
    overflow: hidden;
    background: ${PALETTE.white};
    /* The copilot panel narrows this well without narrowing the window, so the
       card grid inside has to answer to the well's width, not the viewport's. */
    container-type: inline-size;
  }
`;

const EmptyValue = styled.span`
  color: ${PALETTE.grey[600]};
`;

const CardGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${DEFAULT_THEME.space.sm};
  margin: 0;
  padding: ${DEFAULT_THEME.space.md};
  list-style: none;

  /* Three cards stop being readable under roughly 200px each, which is where
     a laptop lands once the copilot panel is open. */
  @container (max-width: 700px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @container (max-width: 420px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const FieldCard = styled.li<{
  $isGrouped?: boolean;
  $isSpanning?: boolean;
  $isOpen?: boolean;
}>`
  min-width: 0;
  /* The grouped tile keeps itself short while giving the type icon room either
     side; the released tile keeps the roomier padding it shipped with. */
  padding: ${(p) =>
    p.$isGrouped
      ? `${DEFAULT_THEME.space.sm} ${DEFAULT_THEME.space.base * 4}px`
      : DEFAULT_THEME.space.md};
  /* An open tile takes the grey a selected row does, which leaves the white
     preview surface inside it as the only thing reading as the form. */
  border: 1px solid ${(p) => (p.$isOpen ? PALETTE.grey[600] : PALETTE.grey[300])};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
  background: ${(p) => (p.$isOpen ? PALETTE.grey[100] : PALETTE.white)};
  transition:
    background ${EXPAND_DURATION}ms ease,
    border-color ${EXPAND_DURATION}ms ease;

  /* Closed, the tile is a single row: glyph, name, and the control on the end.
     Open, it splits so the preview can run the full height of the tile beside
     the name rather than starting below it. The row is held through the closing
     transition, so the body has somewhere to collapse into rather than the tile
     snapping back to a third of a row. */
  ${(p) =>
    p.$isSpanning
      ? css`
          display: grid;
          grid-column: 1 / -1;
          grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) auto;
          grid-template-areas:
            "heading preview close"
            "setup   preview .";
          grid-template-rows: auto 1fr;
          column-gap: ${DEFAULT_THEME.space.lg};
          padding-bottom: ${BODY_INSET};

          /* Side by side, the setup and the preview each get too little room to
             read, so once the tile is this narrow they stack and a rule keeps
             the two halves apart. */
          @container (max-width: 700px) {
            grid-template-columns: minmax(0, 1fr) auto;
            grid-template-areas:
              "heading close"
              "setup   setup"
              "preview preview";
            grid-template-rows: auto auto auto;
            row-gap: ${DEFAULT_THEME.space.sm};
          }
        `
      : css`
          display: flex;
          align-items: center;
          gap: ${p.$isGrouped
            ? `${DEFAULT_THEME.space.base * 4}px`
            : DEFAULT_THEME.space.md};
        `}
`;

const CardHeading = styled.div<{ $isGrouped?: boolean }>`
  display: flex;
  grid-area: heading;
  align-items: center;
  gap: ${(p) =>
    p.$isGrouped
      ? `${DEFAULT_THEME.space.base * 4}px`
      : DEFAULT_THEME.space.md};
  min-width: 0;

  ${FieldTypeIcon} {
    margin-top: 0;
  }
`;

const CardCopy = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
`;

const CardFieldName = styled(MD).attrs({ tag: "h4" })`
  min-width: 0;
  margin: 0;
  color: ${PALETTE.grey[900]};
  font-weight: 600;
  line-height: 20px;
`;

const HiddenText = styled.span`
  position: absolute;
  clip-path: inset(50%);
  width: 1px;
  height: 1px;
  overflow: hidden;
  white-space: nowrap;
`;

const CardFieldValue = styled.p`
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 20px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
`;

const CardActions = styled.div`
  display: flex;
  grid-area: close;
  flex: 0 0 auto;
  align-items: center;
  gap: ${DEFAULT_THEME.space.xs};
  margin-left: auto;
`;

/* Lines the rows up under the field name rather than under the type icon. */
const SetupInset = styled.div`
  padding-top: ${BODY_INSET};
  padding-left: calc(
    ${DEFAULT_THEME.iconSizes.md} + ${DEFAULT_THEME.space.base * 4}px
  );
`;

const PreviewButton = styled(IconButton)`
  && {
    flex: 0 0 auto;
    color: ${PALETTE.grey[700]};
  }
`;

/**
 * Animating `grid-template-rows` from `0fr` to `1fr` is what lets a part of the
 * open tile slide out and shut without anyone having to measure its height. The
 * reduced motion fallback shortens the transition instead of dropping it,
 * because the tile waits for `transitionend` before it unmounts the body.
 *
 * Each half of the open tile gets its own, so the preview can sit in a column
 * that starts level with the field name and still collapse away to nothing.
 */
const ExpandingBody = styled.div<{ $isOpen: boolean; $area: string }>`
  display: grid;
  grid-area: ${(p) => p.$area};
  grid-template-rows: ${(p) => (p.$isOpen ? "1fr" : "0fr")};
  min-width: 0;
  opacity: ${(p) => (p.$isOpen ? 1 : 0)};
  transition:
    grid-template-rows ${EXPAND_DURATION}ms ease,
    opacity ${EXPAND_DURATION}ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition-duration: 1ms;
  }
`;

const ExpandingClip = styled.div`
  min-height: 0;
  overflow: hidden;
`;

const TooltipContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${DEFAULT_THEME.space.xxs};
  text-align: left;
`;

const TooltipTitle = styled.span`
  font-weight: 600;
`;

const TooltipFieldType = styled.span`
  font-weight: 400;
`;

const TooltipValue = styled.span`
  font-weight: 400;
`;

const GroupingTabs = styled(Tabs)`
  /* The tab strip sits straight on top of the card, so drop the gap Garden
     leaves below it and the rule that would run across the empty space to the
     left of the first tab. Laying the tabs out as flex items rather than
     inline-blocks keeps them off the text baseline, which would otherwise
     leave a hairline between the strip and the card. The inset starts the
     first tab clear of the card's rounded corner. */
  && [data-garden-id="tabs.tablist"] {
    display: flex;
    margin-bottom: 0;
    border-bottom: none;
    padding-left: ${DEFAULT_THEME.borderRadii.md};
  }
`;

const StepperWrap = styled.div`
  padding: ${DEFAULT_THEME.space.md} ${DEFAULT_THEME.space.md} 0;

  /* The grid already carries the well's inner padding. */
  ${CardGrid} {
    padding: ${DEFAULT_THEME.space.sm} 0 ${DEFAULT_THEME.space.md};
  }
`;

const StepHeading = styled.span`
  display: inline-flex;
  align-items: baseline;
  gap: ${DEFAULT_THEME.space.xs};
`;

/* The step name carries the line, so the flow prefix leading into it stays
   quiet; the field count steps down further. */
const StepText = styled.span`
  color: ${PALETTE.grey[700]};
  font-weight: ${DEFAULT_THEME.fontWeights.regular};
`;

const StepName = styled.span`
  color: ${PALETTE.grey[900]};
  font-weight: ${DEFAULT_THEME.fontWeights.semibold};
`;

const StepSeparator = styled.span`
  color: ${PALETTE.grey[600]};
`;

/**
 * Stands in for `Stepper.Content`, which only renders the active step and marks
 * every other one `inert` — that would leave the preview buttons unclickable in
 * all but one group. The spacing mirrors Garden's own step content so the left
 * border still lines up under the centre of the step number.
 */
const StepBody = styled.div<{ $isLast: boolean }>`
  margin: ${DEFAULT_THEME.space.base * 3}px 0 ${DEFAULT_THEME.space.base * 3}px
    ${DEFAULT_THEME.space.base * 3}px;
  padding: 0 ${DEFAULT_THEME.space.base * 5}px
    ${DEFAULT_THEME.space.base * 6}px ${DEFAULT_THEME.space.base * 6}px;
  border-left: ${(p) => (p.$isLast ? "0" : `1px solid ${PALETTE.grey[300]}`)};
  /* The stepper indents each step, so its grid is narrower again. */
  container-type: inline-size;
`;

const StepCount = styled.span`
  color: ${PALETTE.grey[700]};
  font-size: ${DEFAULT_THEME.fontSizes.sm};
  font-weight: ${DEFAULT_THEME.fontWeights.regular};
`;

function FieldValue({ field }: { field: RequestFormField }) {
  return field.value ? (
    <>{field.value}</>
  ) : (
    <EmptyValue>No default value</EmptyValue>
  );
}

function FieldCardTile({
  field,
  isGrouped,
  showRequiredLegend = false,
  isExpanded,
  onToggle,
  onEditField,
  isEditable = false,
}: {
  field: RequestFormField;
  isGrouped: boolean;
  /** The first required tile in a list spells out what the asterisk means. */
  showRequiredLegend?: boolean;
  isExpanded: boolean;
  onToggle: (field: RequestFormField) => void;
  onEditField?: (field: RequestFormField) => void;
  /** False while the copilot is unreachable, which greys the Edit button. */
  isEditable?: boolean;
}) {
  const valueLabel =
    field.type === "Dropdown" || field.type === "Multi-select"
      ? "Selected"
      : "Prefilled";
  const requirement = getRequirement(field);
  // Spread rather than wrapped, because the tooltip below clones the tile too.
  // The id follows the original name so a rename does not detach the field
  // from the edits already made to it.
  const copilotTargetProps = copilotLabelProps({
    id: `field-${field.originalName ?? field.name}`,
    label: `${field.name} field`,
  });

  // The body outlives the closing transition so the collapse is visible, and it
  // mounts shut before it opens so there are two heights to travel between.
  const bodyRef = useRef<HTMLDivElement>(null);
  const [isBodyMounted, setIsBodyMounted] = useState(isExpanded);
  const [isBodyOpen, setIsBodyOpen] = useState(isExpanded);

  useEffect(() => {
    if (isExpanded) {
      setIsBodyMounted(true);
      return undefined;
    }

    setIsBodyOpen(false);

    // Every tab panel stays mounted, so the same field is open in the panels
    // the tabs are hiding. A hidden panel never runs its transition, so waiting
    // on `transitionend` alone would leave those tiles stranded across the full
    // width of their grid. The timer closes them whether or not they animated.
    const timer = window.setTimeout(
      () => setIsBodyMounted(false),
      EXPAND_DURATION,
    );

    return () => window.clearTimeout(timer);
  }, [isExpanded]);

  useLayoutEffect(() => {
    if (!isExpanded || !isBodyMounted || isBodyOpen) return;

    // Reading layout recomputes the style of the body that was just mounted,
    // which is what gives the transition its closed starting value. Without it
    // the browser only ever resolves the open height and the tile snaps.
    bodyRef.current?.getBoundingClientRect();
    setIsBodyOpen(true);
  }, [isExpanded, isBodyMounted, isBodyOpen]);

  const tile = (
    <FieldCard
      {...copilotTargetProps}
      $isGrouped={isGrouped}
      $isSpanning={isBodyMounted}
      $isOpen={isBodyOpen}
    >
      <CardHeading $isGrouped={isGrouped}>
        <FieldGlyph field={field} />
        <CardCopy>
          <CardFieldName>
            {field.name}
            {/* The marker carries the field name's own weight and colour, so
                it reads as part of the name rather than a footnote. */}
            {isGrouped && requirement === "required" && (
              <>
                {" "}
                <span aria-hidden="true">*</span>
                {showRequiredLegend || isExpanded ? (
                  <span> (required)</span>
                ) : (
                  <HiddenText> (required)</HiddenText>
                )}
              </>
            )}
          </CardFieldName>
          {/* The open tile shows the value in the preview control instead, so
              the heading does not state it a second time. Held until the body
              unmounts so the line returns as the tile snaps back to the grid,
              rather than partway through the collapse. */}
          {!isBodyMounted && (
            <CardFieldValue>
              <FieldValue field={field} />
            </CardFieldValue>
          )}
        </CardCopy>
      </CardHeading>
      {isGrouped && (
        <CardActions>
          {/* Only offered on the open tile, where it is clear which field the
              copilot would be handed. */}
          {isExpanded && onEditField && (
            <SectionCopilotAction
              isCompact
              label={`Edit the ${field.name} field with admin copilot`}
              disabled={!isEditable}
              onClick={() => onEditField(field)}
            />
          )}
          <PreviewButton
            isBasic
            size="small"
            aria-expanded={isExpanded}
            aria-label={
              isExpanded
                ? `Close ${field.name} preview`
                : `Preview ${field.name} field`
            }
            onClick={(event: MouseEvent<HTMLButtonElement>) => {
              event.stopPropagation();
              onToggle(field);
            }}
          >
            {isExpanded ? <CloseIcon /> : <EyeIcon />}
          </PreviewButton>
        </CardActions>
      )}
      {isBodyMounted && (
        <>
          <ExpandingBody
            ref={bodyRef}
            $area="setup"
            $isOpen={isBodyOpen}
            onTransitionEnd={(event) => {
              if (
                !isExpanded &&
                event.target === event.currentTarget &&
                event.propertyName === "opacity"
              ) {
                setIsBodyMounted(false);
              }
            }}
          >
            <ExpandingClip>
              <SetupInset>
                <RequestFieldSetup field={field} />
              </SetupInset>
            </ExpandingClip>
          </ExpandingBody>
          <ExpandingBody $area="preview" $isOpen={isBodyOpen}>
            <ExpandingClip>
              <RequestFieldControl field={field} />
            </ExpandingClip>
          </ExpandingBody>
        </>
      )}
    </FieldCard>
  );

  // An open tile already shows everything the tooltip would repeat, and a
  // closing one should not have it flash back under the cursor.
  if (isExpanded || isBodyMounted) {
    return tile;
  }

  return (
    <Tooltip
      size="large"
      content={
        <TooltipContent>
          <TooltipTitle>{field.name}</TooltipTitle>
          <TooltipFieldType>
            {field.type}
            {isGrouped &&
              requirement !== "auto" &&
              ` · ${requirement === "required" ? "Required" : "Optional"}`}
          </TooltipFieldType>
          <TooltipValue>
            {field.value ? `${valueLabel}: ${field.value}` : "No default value"}
          </TooltipValue>
        </TooltipContent>
      }
    >
      {tile}
    </Tooltip>
  );
}

function FieldGrid({
  fields,
  label,
  isGrouped,
  expandedField,
  onToggle,
  onEditField,
  isEditable,
}: {
  fields: RequestFormField[];
  label: string;
  isGrouped: boolean;
  expandedField: RequestFormField | null;
  onToggle: (field: RequestFormField) => void;
  onEditField?: (field: RequestFormField) => void;
  isEditable?: boolean;
}) {
  const firstRequired = fields.find(
    (field) => getRequirement(field) === "required",
  );

  return (
    <CardGrid aria-label={label}>
      {fields.map((field) => (
        <FieldCardTile
          key={field.name}
          field={field}
          isGrouped={isGrouped}
          showRequiredLegend={field === firstRequired}
          isExpanded={field === expandedField}
          onToggle={onToggle}
          onEditField={onEditField}
          isEditable={isEditable}
        />
      ))}
    </CardGrid>
  );
}

export function RequestFormFieldCards({
  fields = REQUEST_FIELDS,
  isGrouped,
  onEditField,
  isEditable,
}: {
  fields?: RequestFormField[];
  /** Hands a single field to the admin copilot from the open tile. */
  onEditField?: (field: RequestFormField) => void;
  isEditable?: boolean;
  /**
   * Grouping tabs, required markers, and the field preview are Vision work.
   * Released versions keep the plain grid they shipped with, so this defaults
   * to whether the page is being viewed in Vision.
   */
  isGrouped?: boolean;
}) {
  const isVisionMode = useVisionMode();
  const showGrouping = isGrouped ?? isVisionMode;
  const [grouping, setGrouping] = useState<Grouping>("all");
  const [expandedField, setExpandedField] = useState<RequestFormField | null>(
    null,
  );

  // Opening a tile closes whichever one was open, so a list never has two
  // full-width rows fighting for attention.
  const toggleField = (field: RequestFormField) =>
    setExpandedField((current) => (current === field ? null : field));

  const steps = useMemo(() => groupFieldsByStep(fields), [fields]);
  const requiredFields = useMemo(
    () => fields.filter((field) => getRequirement(field) === "required"),
    [fields],
  );
  const optionalFields = useMemo(
    () => fields.filter((field) => getRequirement(field) === "optional"),
    [fields],
  );

  if (!showGrouping) {
    return (
      <PreviewWell>
        <FieldGrid
          fields={fields}
          label="Request form field cards"
          isGrouped={false}
          expandedField={null}
          onToggle={toggleField}
        />
      </PreviewWell>
    );
  }

  return (
    <>
      <GroupingTabs
        selectedItem={grouping}
        onChange={(item) => setGrouping(item as Grouping)}
      >
        <Tabs.TabList>
          <Tabs.Tab item="all">
            <TabLabel>
              All
              <TabCount count={fields.length} active={grouping === "all"} />
            </TabLabel>
          </Tabs.Tab>
          <Tabs.Tab item="required">
            <TabLabel>
              Required
              <TabCount
                count={requiredFields.length}
                active={grouping === "required"}
              />
            </TabLabel>
          </Tabs.Tab>
          <Tabs.Tab item="optional">
            <TabLabel>
              Optional
              <TabCount
                count={optionalFields.length}
                active={grouping === "optional"}
              />
            </TabLabel>
          </Tabs.Tab>
          <Tabs.Tab item="steps">
            <TabLabel>
              By steps
              {/* Every field is listed here, just gathered into its step. */}
              <TabCount count={fields.length} active={grouping === "steps"} />
            </TabLabel>
          </Tabs.Tab>
        </Tabs.TabList>
        <Tabs.TabPanel item="all">
          <PreviewWell>
            <FieldGrid
              fields={fields}
              label="Request form field cards"
              isGrouped
              expandedField={expandedField}
              onToggle={toggleField}
              onEditField={onEditField}
              isEditable={isEditable}
            />
          </PreviewWell>
        </Tabs.TabPanel>
        <Tabs.TabPanel item="required">
          <PreviewWell>
            <FieldGrid
              fields={requiredFields}
              label="Required request form field cards"
              isGrouped
              expandedField={expandedField}
              onToggle={toggleField}
              onEditField={onEditField}
              isEditable={isEditable}
            />
          </PreviewWell>
        </Tabs.TabPanel>
        <Tabs.TabPanel item="optional">
          <PreviewWell>
            <FieldGrid
              fields={optionalFields}
              label="Optional request form field cards"
              isGrouped
              expandedField={expandedField}
              onToggle={toggleField}
              onEditField={onEditField}
              isEditable={isEditable}
            />
          </PreviewWell>
        </Tabs.TabPanel>
        <Tabs.TabPanel item="steps">
          <PreviewWell>
            <StepperWrap>
              {/* -1 keeps every step neutral: none is active, so no number goes
                  dark and no earlier step turns into a checkmark. */}
              <Stepper activeIndex={-1}>
                {steps.map((group, index) => (
                  <Stepper.Step key={group.step.id}>
                    <Stepper.Label>
                      <StepHeading>
                        {group.step.flow && (
                          <StepText>
                            {group.step.flow}
                            <span aria-hidden="true"> ›</span>
                          </StepText>
                        )}
                        <StepName>{group.step.label}</StepName>
                        <StepSeparator aria-hidden="true">·</StepSeparator>
                        <StepCount>
                          {group.fields.length}{" "}
                          {group.fields.length === 1 ? "field" : "fields"}
                        </StepCount>
                      </StepHeading>
                    </Stepper.Label>
                    <StepBody $isLast={index === steps.length - 1}>
                      <FieldGrid
                        fields={group.fields}
                        label={`${group.step.label} fields`}
                        isGrouped
                        expandedField={expandedField}
                        onToggle={toggleField}
                        onEditField={onEditField}
                        isEditable={isEditable}
                      />
                    </StepBody>
                  </Stepper.Step>
                ))}
              </Stepper>
            </StepperWrap>
          </PreviewWell>
        </Tabs.TabPanel>
      </GroupingTabs>
    </>
  );
}

function FieldCardsVariation() {
  return (
    <VariationBlock>
      <VariationTitle>Field cards</VariationTitle>
      <VariationDescription>
        Gives each field its own tile with the type icon, name, and example
        value.
      </VariationDescription>
      <RequestFormFieldCards isGrouped />
    </VariationBlock>
  );
}

export default function RequestFormFieldVariations() {
  return (
    <Variations>
      <FieldCardsVariation />
    </Variations>
  );
}
