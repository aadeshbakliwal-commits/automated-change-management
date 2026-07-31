import type { ComponentType, SVGProps } from "react";
import styled from "styled-components";
import { DEFAULT_THEME, PALETTE } from "@zendesk-ui/react-components";
// No Flora equivalents yet — Garden fallbacks (per flora-check).
import CalendarIcon from "@zendeskgarden/svg-icons/src/16/calendar-stroke.svg?react";
import CheckBoxDoubleIcon from "@zendeskgarden/svg-icons/src/16/check-box-double-stroke.svg?react";
import LinkIcon from "@zendeskgarden/svg-icons/src/16/link-stroke.svg?react";
import ListIcon from "@zendeskgarden/svg-icons/src/16/list-bullet-stroke.svg?react";
import MultilineIcon from "@zendeskgarden/svg-icons/src/16/multiline-stroke.svg?react";
import TextIcon from "@zendeskgarden/svg-icons/src/16/text-stroke.svg?react";

export type RequestFieldType =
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
  /** Matches the fields the draft creation wizard refuses to submit without. */
  isRequired?: boolean;
  /**
   * Set when a field has been moved out of the step its name would place it
   * in, which is how the copilot reorders the wizard.
   */
  step?: "basics" | "schedule" | "auto";
  /**
   * The name the template shipped with. A renamed field still has to be
   * recognisable as the same field, so edits key off this rather than `name`.
   */
  originalName?: string;
}

type FieldIcon = ComponentType<SVGProps<SVGSVGElement>>;

export const FIELD_ICONS: Record<RequestFieldType, FieldIcon> = {
  Textbox: TextIcon,
  "Text area": MultilineIcon,
  "Date picker": CalendarIcon,
  "Multi-select": CheckBoxDoubleIcon,
  Dropdown: ListIcon,
  URL: LinkIcon,
};

export const FieldTypeIcon = styled.span<{ $surface?: boolean }>`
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
