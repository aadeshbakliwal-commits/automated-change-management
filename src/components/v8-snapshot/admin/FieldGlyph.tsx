import {
  FIELD_ICONS,
  FieldTypeIcon,
  type RequestFormField,
} from "./requestFormFieldTypes";

export function FieldGlyph({
  field,
  surface = false,
}: {
  field: RequestFormField;
  surface?: boolean;
}) {
  const Icon = FIELD_ICONS[field.type];

  return (
    <FieldTypeIcon $surface={surface} aria-hidden="true">
      <Icon />
    </FieldTypeIcon>
  );
}

export default FieldGlyph;
