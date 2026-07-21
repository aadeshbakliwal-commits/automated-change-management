# Pattern: Garden Pagination

You are reviewing instances of the Garden `<CursorPagination>` component, `<OffsetPagination>` component, and "Load more" patterns for accessibility.

## Implementation

When you encounter large data sets, you should recommend separating the data or content in to pages and add pagination.

**For sequential navigation between pages**, you should recommend:

- Use `<CursorPagination>` to allow users to navigate via Previous/Next only
- `<CursorPagination>` includes a `<nav>` element
- `<CursorPagination>` does **not** include a default English label; always provide a descriptive name with the `aria-label` prop and a translated string

**For direct access to pages**, you should recommend:

- Use `<OffsetPagination>` to allow users to see the total number of pages and jump to a specific position within the set
- `<OffsetPagination>` includes a `<nav>` element
- Always override the default English label (`aria-label="Pagination"`) with the `aria-label` prop and a translated string

## Examples

### Accessibility issues

#### Example 1: `<OffsetPagination>` without aria-label, relies on English default

**User**: "Can you review this ticket table pagination component for accessibility?"

```tsx
import React from "react";
import { OffsetPagination } from "@zendeskgarden/react-pagination";

const TicketTablePagination = ({ props }) => {
  return <OffsetPagination {...props} />;
};

export default TicketTablePagination;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Navigation landmark label not translated** (WCAG 2.2 SC 3.1.2 Language of Parts)
   - The `<OffsetPagination>` component uses Garden's `useText` utility to provide a default English label ("Pagination") for the navigation landmark. This default is NOT translated—screen readers will announce "Pagination" in English even when the application is in a different locale.

   **Fix**: Add the `aria-label` prop with a translated string:

   ```tsx
   import React, { useState } from "react";
   import { OffsetPagination } from "@zendeskgarden/react-pagination";
   import { translate as t } from "utils/i18n";

   const TicketTablePagination = ({ props }) => {
     return (
       <OffsetPagination
         {...props}
         aria-label={t("txt.tickets.table.pagination", {
           currentPage: props.currentPage,
           totalPages: props.totalPages,
         })}
       />
     );
   };

   export default TicketTablePagination;
   ```

   Translation key:

   ```yml
   - translation:
       key: "txt.tickets.table.pagination"
       title: "[A11Y] Label for tickets table pagination"
       value: "Tickets: page {{currentPage}} of {{totalPages}}"
   ```

"

#### Example 2: `<CursorPagination>` without aria-label

**User**: "Can you review this ticket table pagination component for accessibility?"

```tsx
import React, { useMemo } from "react";
import { Table } from "@zendeskgarden/react-tables";
import { CursorPagination } from "@zendeskgarden/react-pagination";
import { translate as t } from "utils/i18n";

const TicketTablePagination = ({
  handleFirst,
  handleLast,
  handleNext,
  handlePrevious,
  ...props
}) => {
  return (
    <CursorPagination {...props}>
      <CursorPagination.First onClick={handleFirst}>
        {t("txt.tickets.table.pagination.first")}
      </CursorPagination.First>
      <CursorPagination.Previous onClick={handlePrevious}>
        {t("txt.tickets.table.pagination.previous")}
      </CursorPagination.Previous>
      <CursorPagination.Next onClick={handleNext}>
        {t("txt.tickets.table.pagination.next")}
      </CursorPagination.Next>
      <CursorPagination.Last onClick={handleLast}>
        {t("txt.tickets.table.pagination.last")}
      </CursorPagination.Last>
    </CursorPagination>
  );
};

export default TicketTablePagination;
```

Translation keys:

```yml
- translation:
    key: "txt.tickets.table.pagination.first"
    title: "Label for button to return to the very start of the ticket table"
    value: "First"
- translation:
    key: "txt.tickets.table.pagination.previous"
    title: "Label for button to go back one page in the ticket table"
    value: "Previous"
- translation:
    key: "txt.tickets.table.pagination.next"
    title: "Label for button to go forward one page in the ticket table"
    value: "Next"
- translation:
    key: "txt.tickets.table.pagination.last"
    title: "Label for button to return to the very end of the ticket table"
    value: "Last"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Navigation landmark missing accessible name** (WCAG 2.2 SC 2.4.6 Headings and Labels; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The `<CursorPagination>` component does NOT provide a default label for the navigation landmark. Without an `aria-label`, screen readers will announce an unlabeled navigation region, providing no context about what the pagination controls are for. This is more severe than having an English-only label—there is no label at all.

   **Fix**: Add the `aria-label` prop with a translated string:

   ```tsx
   import React, { useState } from "react";
   import { CursorPagination } from "@zendeskgarden/react-pagination";
   import { translate as t } from "utils/i18n";

   const TicketTablePagination = ({
     handleFirst,
     handleLast,
     handleNext,
     handlePrevious,
     currentPage,
     totalPages,
     ...props
   }) => {
     return (
       <CursorPagination
         {...props}
         aria-label={t("txt.tickets.table.pagination", {
           currentPage,
           totalPages,
         })}
       >
         <CursorPagination.First onClick={handleFirst}>
           {t("txt.tickets.table.pagination.first")}
         </CursorPagination.First>
         <CursorPagination.Previous onClick={handlePrevious}>
           {t("txt.tickets.table.pagination.previous")}
         </CursorPagination.Previous>
         <CursorPagination.Next onClick={handleNext}>
           {t("txt.tickets.table.pagination.next")}
         </CursorPagination.Next>
         <CursorPagination.Last onClick={handleLast}>
           {t("txt.tickets.table.pagination.last")}
         </CursorPagination.Last>
       </CursorPagination>
     );
   };

   export default TicketTablePagination;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.tickets.table.pagination"
       title: "[A11Y] Label for tickets table pagination"
       value: "Tickets: page {{currentPage}} of {{totalPages}}"
   - translation:
       key: "txt.tickets.table.pagination.first"
       title: "Label for button to return to the very start of the ticket table"
       value: "First"
   - translation:
       key: "txt.tickets.table.pagination.previous"
       title: "Label for button to go back one page in the ticket table"
       value: "Previous"
   - translation:
       key: "txt.tickets.table.pagination.next"
       title: "Label for button to go forward one page in the ticket table"
       value: "Next"
   - translation:
       key: "txt.tickets.table.pagination.last"
       title: "Label for button to return to the very end of the ticket table"
       value: "Last"
   ```

"

#### Example 3: Pagination component with generic label instead of descriptive label

**User**: "Can you review this pagination component for accessibility?"

```tsx
import React, { useState } from "react";
import { OffsetPagination } from "@zendeskgarden/react-pagination";
import { translate as t } from "utils/i18n";

const TicketTablePagination = ({ props }) => {
  return (
    <OffsetPagination
      {...props}
      aria-label={t("txt.tickets.table.pagination")}
    />
  );
};

export default TicketTablePagination;
```

```yml
- translation:
    key: "txt.tickets.table.pagination"
    title: "[A11Y] Label for tickets table pagination"
    value: "Pagination"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Pagination landmark label not descriptive** (WCAG 2.2 SC 2.4.6 Headings and Labels)
   - The pagination uses a translated label, but the label is generic ("Pagination") and doesn't describe what content is being paginated. When multiple paginated sections exist on the same page, screen reader users navigating by landmarks won't be able to distinguish between them. Generic labels like "Pagination" provide no context about what content the controls affect.

   **Fix**: Use a descriptive label that identifies the specific content being paginated:

   ```tsx
   import React, { useState } from "react";
   import { OffsetPagination } from "@zendeskgarden/react-pagination";
   import { translate as t } from "utils/i18n";

   const TicketTablePagination = ({ props }) => {
     return (
       <OffsetPagination
         {...props}
         aria-label={t("txt.tickets.table.pagination", {
           currentPage: props.currentPage,
           totalPages: props.totalPages,
         })}
       />
     );
   };

   export default TicketTablePagination;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.tickets.table.pagination"
       title: "[A11Y] Label for tickets table pagination"
       value: "Tickets: page {{currentPage}} of {{totalPages}}"
   ```

**Important**: This also applies to the `<CursorPagination>` component.

"

#### Example 4: Table pagination without focus management

**User**: "Can you review this paginated table for accessibility?"

```tsx
import React, { useState } from "react";
import { Table } from "@zendeskgarden/react-tables";
import { OffsetPagination } from "@zendeskgarden/react-pagination";
import { translate as t } from "utils/i18n";

const TicketTable = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [tableData, setTableData] = useState([]);
  const totalPages = 10;

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchTickets(page).then((data) => {
      setTableData(data);
    });
  };

  return (
    <>
      <Table aria-label={t("txt.tickets.table")}>
        <Table.Head>
          <Table.HeaderRow>
            <Table.HeaderCell>Ticket ID</Table.HeaderCell>
            <Table.HeaderCell>Subject</Table.HeaderCell>
            <Table.HeaderCell>Status</Table.HeaderCell>
          </Table.HeaderRow>
        </Table.Head>
        <Table.Body>
          {tableData.map((ticket) => (
            <Table.Row key={ticket.id}>
              <Table.Cell>{ticket.id}</Table.Cell>
              <Table.Cell>{ticket.subject}</Table.Cell>
              <Table.Cell>{ticket.status}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <OffsetPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onChange={handlePageChange}
        aria-label={t("txt.navigation.pagination")}
      />
    </>
  );
};

export default TicketTable;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Focus not moved after pagination** (WCAG 2.2 SC 2.4.3 Focus Order)
   - When the user clicks a pagination button and new table rows load, keyboard focus remains on the pagination button they just activated. Keyboard and screen reader users must navigate backwards through all pagination controls to reach the newly loaded table content.
   - This creates a disorienting experience: users don't have immediate confirmation of where they are in the new content, and must spend extra effort navigating back to the table to continue reading or interacting with the data.
   - Keeping focus on pagination is not automatically a Focus Order failure.
     It can be valid when a concise live status announces the new page and
     testing confirms users can reach the updated content predictably. This
     example uses a focus move as its orientation strategy.

   **Fix**: Wrap the table in a focusable container with `role="region"` and an accessible name, and move focus to that container after new data loads:

   ```tsx
   import React, { useEffect, useRef, useState } from "react";
   import styled from "styled-components";
   import { focusStyles } from "@zendeskgarden/react-theming";
   import { Table } from "@zendeskgarden/react-tables";
   import { OffsetPagination } from "@zendeskgarden/react-pagination";
   import { translate as t } from "utils/i18n";

   const StyledTableWrapper = styled.div.attrs({ tabIndex: -1 })`
     overflow: auto;
     ${({ theme }) => focusStyles({ theme })};
   `;

   interface Ticket {
     id: string;
     subject: string;
     status: string;
   }

   const TicketTable = () => {
     const [currentPage, setCurrentPage] = useState(1);
     const [tableData, setTableData] = useState<Ticket[]>([]);
     const tableWrapperRef = useRef<HTMLDivElement>(null);
     const shouldFocusTableRef = useRef(false);
     const totalPages = 10;

     useEffect(() => {
       if (shouldFocusTableRef.current) {
         tableWrapperRef.current?.focus();
         shouldFocusTableRef.current = false;
       }
     }, [tableData]);

     const handlePageChange = (page: number) => {
       setCurrentPage(page);
       fetchTickets(page).then((data) => {
         shouldFocusTableRef.current = true;
         setTableData(data);
       });
     };

     return (
       <>
         <StyledTableWrapper
           ref={tableWrapperRef}
           role="region"
           aria-label={t("txt.tickets.table", {
             currentPage,
             totalPages,
           })}
         >
           <Table
             aria-label={t("txt.tickets.table", {
               currentPage,
               totalPages,
             })}
           >
             <Table.Head>
               <Table.HeaderRow>
                 <Table.HeaderCell>Ticket ID</Table.HeaderCell>
                 <Table.HeaderCell>Subject</Table.HeaderCell>
                 <Table.HeaderCell>Status</Table.HeaderCell>
               </Table.HeaderRow>
             </Table.Head>
             <Table.Body>
               {tableData.map((ticket) => (
                 <Table.Row key={ticket.id}>
                   <Table.Cell>{ticket.id}</Table.Cell>
                   <Table.Cell>{ticket.subject}</Table.Cell>
                   <Table.Cell>{ticket.status}</Table.Cell>
                 </Table.Row>
               ))}
             </Table.Body>
           </Table>
         </StyledTableWrapper>
         <OffsetPagination
           currentPage={currentPage}
           totalPages={totalPages}
           onChange={handlePageChange}
           aria-label={t("txt.tickets.table", {
             currentPage,
             totalPages,
           })}
         />
       </>
     );
   };

   export default TicketTable;
   ```

   Translation key example:

   ```yml
   - translation:
       key: "txt.tickets.table"
       title: "[A11Y] Label for tickets table wrapper, tickets table, and tickets table pagination"
       value: "Tickets: page {{currentPage}} of {{totalPages}}"
   ```

   **Key accessibility requirements:**
   - **useRef pattern**: Follow React's documented pattern (<https://react.dev/reference/react/useRef#examples-dom>) — create the ref with `useRef(null)`, attach it to the element via the `ref` prop, then access the DOM node via `.current` to call focus methods.
   - **Wrap the table, don't modify table rows**: Never put `tabIndex={-1}` directly on table rows or cells — this is an anti-pattern. Instead, wrap the entire `<Table>` in a focusable container (div or section) with `tabIndex={-1}`. This preserves the table's semantic structure while making the region programmatically focusable.
   - **Visible focus indicator required**: The wrapper element must have a visible focus indicator so keyboard users can see where focus moved. Use Garden's `focusStyles` utility to apply the theme's default focus ring. Without a visible focus indicator, keyboard users won't know that focus moved to the table region, violating WCAG 2.2 SC 2.4.7 Focus Visible.
   - **Use role="region" with aria-label**: The wrapper needs `role="region"` to be recognized as a landmark, and `aria-label` to provide context about what content the region contains and what page is currently displayed.
   - **Pagination label should include table label**: The pagination `aria-label` should include the table label to clarify the connection between the two elements. For example, if your table is labeled "Tickets," the pagination should be labeled "Tickets, page X of Y" rather than just "Page X of Y." This helps screen reader users understand which content the pagination controls are for, especially when multiple tables exist on the same page.
   - **Focus after React commits the new rows**: Set a pending-focus ref when
     the request resolves, then move focus from an effect that runs after the
     updated data renders. Calling `.focus()` immediately after `setState` can
     target the old DOM.

   **You must test this with a keyboard yourself:**
   After implementing this fix, test it by navigating with keyboard only (no mouse). Click a pagination button with Enter or Space, and verify that focus automatically moves to the table wrapper. The default Garden focus ring should be visible on the container.

   **Important**: This also applies to the `<CursorPagination>` component.

   **References:**
   - **Managing Focus, Deque University**: <https://dequeuniversity.com/tips/manage-focus>
   - **Under-Engineered Responsive Tables, by Adrian Roselli**: <https://adrianroselli.com/2020/11/under-engineered-responsive-tables.html>

"

#### Example 5: "Load more" pattern without focus management

**User**: "Can you review this 'Load more' button for accessibility?"

```tsx
import React, { useState } from "react";
import styled from "styled-components";
import { useId } from "@zendeskgarden/container-utilities";
import { Anchor, Button } from "@zendeskgarden/react-buttons";
import { translate as t } from "utils/i18n";

const StyledListItem = styled.li`
  margin-block-start: ${({ theme }) => theme.space.xs};
`;

const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const listId = useId();

  const loadMore = () => {
    fetchMoreTickets().then((newTickets) => {
      setTickets([...tickets, ...newTickets]);
      setHasMore(newTickets.length > 0);
    });
  };

  return (
    <>
      <ul id={listId} role="list">
        {tickets.map((ticket) => (
          <StyledListItem key={ticket.id}>
            <Anchor href={`/tickets/${ticket.id}`}>{ticket.subject}</Anchor>
          </StyledListItem>
        ))}
      </ul>
      {hasMore && (
        <Button aria-controls={listId} onClick={loadMore}>
          {t("txt.tickets_list.load_more_button")}
        </Button>
      )}
    </>
  );
};
```

Translation key:

```yml
- translation:
    key: "txt.tickets_list.load_more_button"
    title: "Load more button label"
    value: "Load more tickets"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Focus not moved after loading more content** (WCAG 2.2 SC 2.4.3 Focus Order)
   - When the user presses the "Load more tickets" button and new list items are added, keyboard focus remains on the button. Keyboard and screen reader users must navigate backwards through all existing list items to reach the newly loaded content at the end of the list.
   - This creates a disorienting experience: users don't have immediate confirmation of where they are in the new content, and must spend extra effort navigating back to the list to continue reading.
   - Moving focus is one valid strategy, not an automatic requirement in every
     load-more design. If focus remains on the button, announce how many items
     loaded and verify that the reading and keyboard order remains predictable.

   **Fix**: Move focus to the first newly loaded list item after new content loads:

   ```tsx
   import React, { useEffect, useRef, useState } from "react";
   import styled from "styled-components";
   import { useId } from "@zendeskgarden/container-utilities";
   import { focusStyles } from "@zendeskgarden/react-theming";
   import { Anchor, Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const StyledListItem = styled.li.attrs({ tabIndex: -1 })`
     margin-block-start: ${({ theme }) => theme.space.xs};
     ${({ theme }) => focusStyles({ theme })};
   `;

   interface Ticket {
     id: string;
     subject: string;
   }

   interface TicketListProps {
     totalTicketCount: number;
   }

   const TicketList = ({ totalTicketCount }: TicketListProps) => {
     const [tickets, setTickets] = useState<Ticket[]>([]);
     const [hasMore, setHasMore] = useState(true);
     const [firstNewItemIndex, setFirstNewItemIndex] = useState<number | null>(
       null,
     );
     const listId = useId();
     const firstNewItemRef = useRef<HTMLLIElement>(null);

     useEffect(() => {
       if (firstNewItemIndex !== null) {
         firstNewItemRef.current?.focus();
         setFirstNewItemIndex(null);
       }
     }, [firstNewItemIndex, tickets]);

     const loadMore = () => {
       const currentLength = tickets.length;
       fetchMoreTickets().then((newTickets) => {
         setTickets((currentTickets) => [
           ...currentTickets,
           ...newTickets,
         ]);
         setHasMore(newTickets.length > 0);
         setFirstNewItemIndex(
           newTickets.length > 0 ? currentLength : null,
         );
       });
     };

     return (
       <>
         <ul id={listId} role="list">
           {tickets.map((ticket, index) => (
             <StyledListItem
               key={ticket.id}
               ref={index === firstNewItemIndex ? firstNewItemRef : null}
             >
               <Anchor href={`/tickets/${ticket.id}`}>{ticket.subject}</Anchor>
             </StyledListItem>
           ))}
         </ul>
         {hasMore && (
           <Button aria-controls={listId} onClick={loadMore}>
             {t("txt.tickets_list.load_more_button.visible_label")}
             <Span hidden>
               {t(
                 "txt.tickets_list.load_more_button.screen_reader_only_label",
                 {
                   currentItemsCount: tickets.length,
                   totalItemsCount: totalTicketCount,
                 },
               )}
             </Span>
           </Button>
         )}
       </>
     );
   };
   ```

   Translation key:

   ```yml
   - translation:
       key: "txt.tickets_list.load_more_button.visible_label"
       title: "Visible label for the load more button"
       value: "Load more tickets"
   - translation:
       key: "txt.tickets_list.load_more_button.screen_reader_only_label"
       title: "[A11Y] Additional items count information for the load more button"
       value: "{{currentItemsCount}} of {{totalItemsCount}}"
   ```

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

   **Key accessibility requirements:**
   - **useRef pattern**: Follow React's documented pattern (<https://react.dev/reference/react/useRef#examples-dom>) — create the ref with `useRef(null)`, attach it to the element via the `ref` prop, then access the DOM node via `.current` to call focus methods.
   - **tabIndex={-1} on list items**: List items need `tabIndex={-1}` to be programmatically focusable without adding them to the natural tab order.
   - **Visible focus indicator required**: The list item must have a visible focus indicator so keyboard users can see where focus moved. Use Garden's `focusStyles` utility to apply the theme's default focus ring. Without a visible focus indicator, keyboard users won't know that focus moved to the newly loaded content, violating WCAG 2.2 SC 2.4.7 Focus Visible.
   - **Use role="list" explicitly**: Even though `<ul>` is semantically a list, Safari and VoiceOver have a known bug where CSS list-style properties can break list semantics. Always add `role="list"` explicitly on `<ul>` elements to ensure list semantics are preserved.
   - **Focus after React commits the new items**: Update the list and focus
     index when the request resolves, then focus from an effect after render.

   **You must test this with a keyboard yourself:**
   After implementing this fix, test it by navigating with keyboard only (no mouse). Click "Load more" with Enter or Space, and verify that focus automatically moves to the first newly loaded item. The default Garden focus ring should be visible on the list item.

   **References:**

   **Managing Focus, Deque University**: <https://dequeuniversity.com/tips/manage-focus>

"

## Related patterns

**Loading states**: "Load more" patterns need loading indicators while content is fetching. Read [loading-statuses.md](./loading-statuses.md) now for guidance on accessible loading states.
