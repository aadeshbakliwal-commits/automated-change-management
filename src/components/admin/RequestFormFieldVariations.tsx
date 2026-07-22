import { useEffect, useRef, useState } from "react";
import type { ComponentType, SVGProps } from "react";
import styled from "styled-components";
import {
  DEFAULT_THEME,
  LG,
  MD,
  PALETTE,
  Tooltip,
  Well,
} from "@zendesk-ui/react-components";
import CalendarIcon from "@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react";
import CheckBoxDoubleIcon from "@zendeskgarden/svg-icons/src/16/check-box-double-stroke.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import ListIcon from "@zendeskgarden/svg-icons/src/16/list-bullet-stroke.svg?react";
import MultilineIcon from "@zendeskgarden/svg-icons/src/16/multiline-stroke.svg?react";
import TextIcon from "@zendeskgarden/svg-icons/src/16/text-stroke.svg?react";

type RequestFieldType =
  | "Textbox"
  | "Text area"
  | "Date picker"
  | "Multi-select"
  | "Dropdown"
  | "URL";

export interface RequestFormField {
  name: string;
  value: string;
  type: RequestFieldType;
}

type FieldIcon = ComponentType<SVGProps<SVGSVGElement>>;

const REQUEST_FIELDS: RequestFormField[] = [
  { name: "Title", value: "", type: "Textbox" },
  { name: "Description", value: "", type: "Text area" },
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
  { name: "Test Plan", value: "", type: "Text area" },
  { name: "Lead time", value: "72 hours", type: "Text area" },
  { name: "Planned start date", value: "", type: "Date picker" },
  { name: "Planned end date", value: "", type: "Date picker" },
];

const FIELD_ICONS: Record<RequestFieldType, FieldIcon> = {
  Textbox: TextIcon,
  "Text area": MultilineIcon,
  "Date picker": CalendarIcon,
  "Multi-select": CheckBoxDoubleIcon,
  Dropdown: ListIcon,
  URL: LinkIcon,
};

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
  }
`;

const FieldTypeIcon = styled.span<{ $surface?: boolean }>`
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: ${(p) => (p.$surface ? "32px" : "16px")};
  height: ${(p) => (p.$surface ? "32px" : "16px")};
  margin-top: ${(p) => (p.$surface ? "0" : "2px")};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
  background: ${(p) => (p.$surface ? PALETTE.grey[100] : "transparent")};
  color: ${PALETTE.grey[700]};

  > svg {
    width: 16px;
    height: 16px;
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

  @media (max-width: 920px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 620px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const FieldCard = styled.li`
  min-width: 0;
  padding: ${DEFAULT_THEME.space.md};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.md};
  background: ${PALETTE.white};
`;

const CardTitle = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.md};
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

const CardFieldValue = styled.p`
  margin: 0;
  overflow: hidden;
  color: ${PALETTE.grey[900]};
  font-size: 14px;
  line-height: 20px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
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

const TooltipValue = styled.span`
  font-weight: 400;
`;

function FieldGlyph({
  field,
  surface = false,
}: {
  field: RequestFormField;
  surface?: boolean;
}) {
  const Icon = FIELD_ICONS[field.type];

  return (
    <Tooltip content={field.type}>
      <FieldTypeIcon $surface={surface} aria-label={`${field.type} field type`}>
        <Icon aria-hidden="true" />
      </FieldTypeIcon>
    </Tooltip>
  );
}

function FieldValue({ field }: { field: RequestFormField }) {
  return field.value ? (
    <>{field.value}</>
  ) : (
    <EmptyValue>No default value</EmptyValue>
  );
}

function FieldCardTile({ field }: { field: RequestFormField }) {
  const valueRef = useRef<HTMLParagraphElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const element = valueRef.current;
    if (!element) return;

    let frame = 0;

    const measure = () => {
      if (element.clientHeight === 0) {
        frame = requestAnimationFrame(measure);
        return;
      }
      setIsTruncated(element.scrollHeight > element.clientHeight + 1);
    };

    frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(() => {
      if (element.clientHeight > 0) {
        setIsTruncated(element.scrollHeight > element.clientHeight + 1);
      }
    });
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [field.value]);

  const tile = (
    <FieldCard>
      <CardTitle>
        <FieldGlyph field={field} />
        <CardCopy>
          <CardFieldName>{field.name}</CardFieldName>
          <CardFieldValue ref={valueRef}>
            <FieldValue field={field} />
          </CardFieldValue>
        </CardCopy>
      </CardTitle>
    </FieldCard>
  );

  if (!field.value || !isTruncated) return tile;

  return (
    <Tooltip
      size="large"
      content={
        <TooltipContent>
          <TooltipTitle>{field.name}</TooltipTitle>
          <TooltipValue>{field.value}</TooltipValue>
        </TooltipContent>
      }
    >
      {tile}
    </Tooltip>
  );
}

export function RequestFormFieldCards({
  fields = REQUEST_FIELDS,
}: {
  fields?: RequestFormField[];
}) {
  return (
    <PreviewWell>
      <CardGrid aria-label="Request form field cards">
        {fields.map((field) => (
          <FieldCardTile key={field.name} field={field} />
        ))}
      </CardGrid>
    </PreviewWell>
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
      <RequestFormFieldCards />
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
