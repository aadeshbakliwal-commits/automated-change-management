import styled from "styled-components";
import { DEFAULT_THEME, PALETTE, Well } from "@zendesk-ui/react-components";
import FieldGlyph from "./FieldGlyph";
import type { RequestFormField } from "./requestFormFieldTypes";

/* ── Split two-column request form ─────────────────────────────────────────────
   A compact FIELD → EXAMPLE VALUE table where the flat field list is split down
   the middle into two side-by-side sub-tables — first half on the left, second
   half on the right, each keeping its own header. Halves the height so the whole
   form is visible without scrolling. Field order is preserved reading down the
   left column, then continuing down the right. Collapses to a single column on
   narrow screens.

   Self-contained on purpose: it reuses the shared RequestFormField type and
   FieldGlyph but doesn't touch the richer editable card grid in
   RequestFormFieldVariations. */

const PreviewWell = styled(Well)`
  && {
    padding: 0;
    overflow: hidden;
    background: ${PALETTE.white};
  }
`;

const SplitTables = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const SplitTableColumn = styled.div`
  min-width: 0;

  /* Hairline between the two columns; becomes a top border when they stack. */
  &:nth-child(2) {
    border-left: 1px solid ${PALETTE.grey[200]};
  }

  @media (max-width: 760px) {
    &:nth-child(2) {
      border-left: none;
      border-top: 1px solid ${PALETTE.grey[200]};
    }
  }
`;

const FieldTable = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const FieldTableHead = styled.th`
  text-align: left;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: ${PALETTE.grey[600]};
  padding: ${DEFAULT_THEME.space.sm} ${DEFAULT_THEME.space.md};
  border-bottom: 1px solid ${PALETTE.grey[200]};
  white-space: nowrap;
`;

const FieldTableCell = styled.td`
  padding: ${DEFAULT_THEME.space.sm} ${DEFAULT_THEME.space.md};
  border-bottom: 1px solid ${PALETTE.grey[100]};
  vertical-align: top;
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[800]};
`;

const FieldTableValueCell = styled(FieldTableCell)`
  > span {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }
`;

const FieldNameCell = styled.div`
  display: flex;
  align-items: center;
  gap: ${DEFAULT_THEME.space.sm};
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  white-space: nowrap;
`;

const HintValue = styled.span`
  color: ${PALETTE.grey[600]};
  font-style: italic;
`;

// A field with no default value is left for the requester — phrase the hint by
// input type.
function requesterHint(type: RequestFormField["type"]): string {
  if (type === "Date picker") return "Requester selects a date";
  if (type === "URL") return "Requester adds a link";
  return "Requester completes this";
}

function FieldTableValue({ field }: { field: RequestFormField }) {
  if (!field.value) {
    return <HintValue>{requesterHint(field.type)}</HintValue>;
  }
  return <>{field.value}</>;
}

export function RequestFormFieldTableSplit({
  fields,
}: {
  fields: RequestFormField[];
}) {
  const mid = Math.ceil(fields.length / 2);
  const columns = [fields.slice(0, mid), fields.slice(mid)];
  return (
    <PreviewWell>
      <SplitTables>
        {columns.map((column, index) => (
          <SplitTableColumn key={index}>
            <FieldTable aria-label={`Request form fields (column ${index + 1})`}>
              <thead>
                <tr>
                  <FieldTableHead>Field</FieldTableHead>
                  <FieldTableHead>Example value</FieldTableHead>
                </tr>
              </thead>
              <tbody>
                {column.map((field) => (
                  <tr key={field.name}>
                    <FieldTableCell>
                      <FieldNameCell>
                        <FieldGlyph field={field} />
                        {field.name}
                      </FieldNameCell>
                    </FieldTableCell>
                    <FieldTableValueCell>
                      <span>
                        <FieldTableValue field={field} />
                      </span>
                    </FieldTableValueCell>
                  </tr>
                ))}
              </tbody>
            </FieldTable>
          </SplitTableColumn>
        ))}
      </SplitTables>
    </PreviewWell>
  );
}

export default RequestFormFieldTableSplit;
