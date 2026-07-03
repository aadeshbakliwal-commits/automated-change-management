# Pattern: Garden Live Regions

You are reviewing or implementing live regions using Garden components for dynamic content announcements.

## Implementation

When you need to implement live regions for dynamic content announcements, you first should determine if a visible or visually-hidden live region is needed.

For visible live regions, you should use a regular `<Span>` with a role attribute:

- `<Span role="status">` for polite, non-interrupting announcements
- `<Span role="alert">` for assertive, interrupting announcements (use sparingly)

For visually-hidden live regions, you should choose based on Garden version:

- If Garden ^8.74.0 is available: use `<Span hidden role="status">` or `<Span hidden role="alert">`
- If Garden ^8.74.0 is not available: use custom `<VisuallyHidden role="status">` or `<VisuallyHidden role="alert">` component

## Examples

### Accessibility issues

#### Example 1: Dynamic content not announced by screen readers

**User**: "Can you review this filtered results UI?"

```tsx
import React, { useState } from "react";
import { useId } from "@zendeskgarden/react-containers";
import { Button } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { Table } from "@zendeskgarden/react-tables";
import { Drawer } from "@zendeskgarden/react-modals";

const Page = () => {
  const drawerId = useId();
  const [ticketCount, setTicketCount] = useState<number>(382);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const handleApplyFilters = () => {
    setTicketCount(12);
    setIsDrawerOpen(false);
  };

  return (
    <div>
      <Button
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-controls={drawerId}
      >
        Filter
      </Button>
      <Span>{ticketCount} tickets</Span>
      <Table>{/* Tickets table */};</Table>
      <Drawer isOpen={isDrawerOpen} id={drawerId}>
        {/* Filter drawer UI */}
        <Button isPrimary onClick={handleApplyFilters}>
          Apply
        </Button>
      </Drawer>
    </div>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Dynamic content not announced by screen readers** (WCAG 2.2 SC 4.1.3 Status Messages)
   - When the user clicks Apply in the filter drawer, the ticket count updates dynamically, but there's no live region to announce this change. Screen reader users won't know the count has updated or how many tickets match the applied filters. The visible `<Span>` needs `role="status"` to become a live region.

   **Fix**: Add `role="status"` to the visible span:

   ```tsx
   import React, { useState } from "react";
   import { useId } from "@zendeskgarden/react-containers";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { Table } from "@zendeskgarden/react-tables";
   import { Drawer } from "@zendeskgarden/react-modals";

   const Page = () => {
     const drawerId = useId();
     const [ticketCount, setTicketCount] = useState<number>(382);
     const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

     const handleApplyFilters = () => {
       setTicketCount(12);
       setIsDrawerOpen(false);
     };

     return (
       <div>
         <Button
           onClick={() => setIsDrawerOpen(true)}
           aria-expanded={isDrawerOpen}
           aria-haspopup="dialog"
           aria-controls={drawerId}
         >
           Filter
         </Button>
         <Span role="status">{ticketCount} tickets</Span>
         <Table>{/* Tickets table */}</Table>
         <Drawer isOpen={isDrawerOpen} id={drawerId}>
           {/* Filter drawer UI */}
           <Button isPrimary onClick={handleApplyFilters}>
             Apply
           </Button>
         </Drawer>
       </div>
     );
   };
   ```

"

#### Example 2: Using alert for non-urgent updates

**User**: "Can you review this filtered results UI?"

```tsx
import React, { useState } from "react";
import { useId } from "@zendeskgarden/react-containers";
import { Button } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { Table } from "@zendeskgarden/react-tables";
import { Drawer } from "@zendeskgarden/react-modals";

const Page = () => {
  const drawerId = useId();
  const [ticketCount, setTicketCount] = useState<number>(382);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const handleApplyFilters = () => {
    setTicketCount(12);
    setIsDrawerOpen(false);
  };

  return (
    <div>
      <Button
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-controls={drawerId}
      >
        Filter
      </Button>
      <Span role="alert">{ticketCount} tickets</Span>
      <Table>{/* Tickets table */}</Table>
      <Drawer isOpen={isDrawerOpen} id={drawerId}>
        {/* Filter drawer UI */}
        <Button isPrimary onClick={handleApplyFilters}>
          Apply
        </Button>
      </Drawer>
    </div>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Using assertive announcements for non-urgent updates** (WCAG 2.2 SC 4.1.3 Status Messages)
   - The ticket count uses `role="alert"` (which has implicit `aria-live="assertive"`), causing it to immediately interrupt whatever the screen reader user is currently doing. This is too disruptive for filter results, which are informational but not urgent. Assertive notifications should be reserved for critical situations like form errors, session timeouts, or security alerts—things that require immediate action. Using alert for routine updates may disorient users or cause them to lose their place in the interface.

   **Fix**: Use `role="status"` for polite, non-interrupting announcements:

   ```tsx
   import React, { useState } from "react";
   import { useId } from "@zendeskgarden/react-containers";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { Table } from "@zendeskgarden/react-tables";
   import { Drawer } from "@zendeskgarden/react-modals";

   const Page = () => {
     const drawerId = useId();
     const [ticketCount, setTicketCount] = useState<number>(382);
     const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

     const handleApplyFilters = () => {
       setTicketCount(12);
       setIsDrawerOpen(false);
     };

     return (
       <div>
         <Button
           onClick={() => setIsDrawerOpen(true)}
           aria-expanded={isDrawerOpen}
           aria-haspopup="dialog"
           aria-controls={drawerId}
         >
           Filter
         </Button>
         <Span role="status">{ticketCount} tickets</Span>
         <Table>{/* Tickets table */}</Table>
         <Drawer isOpen={isDrawerOpen} id={drawerId}>
           {/* Filter drawer UI */}
           <Button isPrimary onClick={handleApplyFilters}>
             Apply
           </Button>
         </Drawer>
       </div>
     );
   };
   ```

   **Reference**:

   **Accessible Notifications with ARIA Live Regions (Part 1), by Sara Soueidan**: <https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-1/>

"

#### Example 3: Conditionally rendered live region

**User**: "Can you review this filtered results announcement?"

```tsx
import React, { useState } from "react";
import { useId } from "@zendeskgarden/react-containers";
import { Button } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { Table } from "@zendeskgarden/react-tables";
import { Drawer } from "@zendeskgarden/react-modals";

const Page = () => {
  const drawerId = useId();
  const [ticketCount, setTicketCount] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const handleApplyFilters = () => {
    setTicketCount(12);
    setIsDrawerOpen(false);
  };

  return (
    <div>
      <XXL>Tickets</XXL>
      <Button
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-controls={drawerId}
      >
        Filter
      </Button>
      {ticketCount && <Span role="status">{ticketCount} results found</Span>}
      <Table>{/* Tickets table */}</Table>
      <Drawer isOpen={isDrawerOpen} id={drawerId}>
        {/* Filter drawer UI */}
        <Button isPrimary onClick={handleApplyFilters}>
          Apply
        </Button>
      </Drawer>
    </div>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Conditionally rendered live region** (WCAG 2.2 SC 4.1.3 Status Messages)
   - The live region is created and filled with content at the same time. Screen readers require the live region element to exist in the DOM before content changes. Creating both simultaneously prevents the announcement from working.

   **Fix**: Render the `<Span>` unconditionally and update content via state:

   ```tsx
   import React, { useState } from "react";
   import { useId } from "@zendeskgarden/react-containers";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { Table } from "@zendeskgarden/react-tables";
   import { Drawer } from "@zendeskgarden/react-modals";

   const Page = () => {
     const drawerId = useId();
     const [status, setStatus] = useState<string>("382 results found");
     const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

     const handleApplyFilters = () => {
       setStatus("12 results found");
       setIsDrawerOpen(false);
     };

     return (
       <div>
         <XXL>Tickets</XXL>
         <Button
           onClick={() => setIsDrawerOpen(true)}
           aria-expanded={isDrawerOpen}
           aria-haspopup="dialog"
           aria-controls={drawerId}
         >
           Filter
         </Button>
         <Span role="status">{status}</Span>
         <Table>{/* Tickets table */}</Table>
         <Drawer isOpen={isDrawerOpen} id={drawerId}>
           {/* Filter drawer UI */}
           <Button isPrimary onClick={handleApplyFilters}>
             Apply
           </Button>
         </Drawer>
       </div>
     );
   };
   ```

   **Reference**:

   **Accessible Notifications with ARIA Live Regions (Part 2), by Sara Soueidan**: <https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/>

"

#### Example 4: Replacing element instead of updating content

**User**: "Can you review this filtered results announcement?"

```tsx
import React, { useState } from "react";
import { useId } from "@zendeskgarden/react-containers";
import { Button } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { Table } from "@zendeskgarden/react-tables";
import { Drawer } from "@zendeskgarden/react-modals";

const Page = () => {
  const drawerId = useId();
  const [statusElement, setStatusElement] = useState<React.Element | null>(
    null,
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const handleApplyFilters = () => {
    const newStatus = <Span role="status">12 results found</Span>;
    setStatusElement(newStatus);
    setIsDrawerOpen(false);
  };

  return (
    <div>
      <XXL>Tickets</XXL>
      <Button
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-controls={drawerId}
      >
        Filter
      </Button>
      {statusElement}
      <Table>{/* Tickets table */}</Table>
      <Drawer isOpen={isDrawerOpen} id={drawerId}>
        {/* Filter drawer UI */}
        <Button isPrimary onClick={handleApplyFilters}>
          Apply
        </Button>
      </Drawer>
    </div>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Element replacement instead of content update** (WCAG 2.2 SC 4.1.3 Status Messages)
   - Replacing the entire element breaks live region announcements. Screen readers detect text content changes within an existing live region, not element replacement.

   **Fix**: Update text content only, don't replace the element:

   ```tsx
   import React, { useState } from "react";
   import { useId } from "@zendeskgarden/react-containers";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { Table } from "@zendeskgarden/react-tables";
   import { Drawer } from "@zendeskgarden/react-modals";

   const Page = () => {
     const drawerId = useId();
     const [status, setStatus] = useState<string>("382 results found");
     const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

     const handleApplyFilters = () => {
       setStatus("12 results found");
       setIsDrawerOpen(false);
     };

     return (
       <div>
         <XXL>Tickets</XXL>
         <Button
           onClick={() => setIsDrawerOpen(true)}
           aria-expanded={isDrawerOpen}
           aria-haspopup="dialog"
           aria-controls={drawerId}
         >
           Filter
         </Button>
         <Span role="status">{status}</Span>
         <Table>{/* Tickets table */}</Table>
         <Drawer isOpen={isDrawerOpen} id={drawerId}>
           {/* Filter drawer UI */}
           <Button isPrimary onClick={handleApplyFilters}>
             Apply
           </Button>
         </Drawer>
       </div>
     );
   };
   ```

   **Reference**:

   **Accessible Notifications with ARIA Live Regions (Part 2), by Sara Soueidan**: <https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/>

"

#### Example 5: Live region scope includes unintended content

**User**: "Can you review this filter results component? I want to announce the result count when filters change, but the screen reader is announcing everything."

```tsx
import React, { useState } from "react";
import { useId } from "@zendeskgarden/react-containers";
import { Button } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { Table } from "@zendeskgarden/react-tables";
import { Drawer } from "@zendeskgarden/react-modals";

const Page = () => {
  const drawerId = useId();
  const [ticketCount, setTicketCount] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const handleApplyFilters = () => {
    setTicketCount(12);
    setIsDrawerOpen(false);
  };

  return (
    <div role="status">
      <XXL>Tickets</XXL>
      <Button
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-controls={drawerId}
      >
        Filter
      </Button>
      <Span>{ticketCount} results found</Span>
      <Table>{/* Tickets table */}</Table>
      <Drawer isOpen={isDrawerOpen} id={drawerId}>
        {/* Filter drawer UI */}
        <Button isPrimary onClick={handleApplyFilters}>
          Apply
        </Button>
      </Drawer>
    </div>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Live region scope includes unintended content** (WCAG 2.2 SC 4.1.3 Status Messages)
   - The `role="status"` is applied to the parent container that includes the heading, button, result count, and drawer. Both `role="alert"` and `role="status"` come with implicit `aria-atomic="true"`, which means screen readers announce the entire region content when it updates. This causes the screen reader to announce "Tickets Filter 12 results found" plus the drawer content, instead of just the result count.

   **Fix**: Scope the live region to only the result count:

   ```tsx
   import React, { useState } from "react";
   import { useId } from "@zendeskgarden/react-containers";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { Table } from "@zendeskgarden/react-tables";
   import { Drawer } from "@zendeskgarden/react-modals";

   const Page = () => {
     const drawerId = useId();
     const [status, setStatus] = useState<string>("382 results found");
     const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

     const handleApplyFilters = () => {
       setStatus("12 results found");
       setIsDrawerOpen(false);
     };

     return (
       <div>
         <XXL>Tickets</XXL>
         <Button
           onClick={() => setIsDrawerOpen(true)}
           aria-expanded={isDrawerOpen}
           aria-haspopup="dialog"
           aria-controls={drawerId}
         >
           Filter
         </Button>
         <Span role="status">{status}</Span>
         <Table>{/* Tickets table */}</Table>
         <Drawer isOpen={isDrawerOpen} id={drawerId}>
           {/* Filter drawer UI */}
           <Button isPrimary onClick={handleApplyFilters}>
             Apply
           </Button>
         </Drawer>
       </div>
     );
   };
   ```

   **Reference**:

   **Accessible Notifications with ARIA Live Regions (Part 1), by Sara Soueidan**: <https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-1/>

"

#### Example 6: Repeated announcements not heard by screen reader users

**User**: "Can you review this search UI for accessibility?"

```tsx
import React, { useState } from "react";
import {
  Field,
  InputGroup,
  Label,
  MediaInput,
} from "@zendeskgarden/react-forms";
import { Button } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

const TicketSearch = () => {
  const [query, setQuery] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Different search queries can return the same count
    const results = search(query);
    setStatus(`${results.length} results found`);
  };

  return (
    <form role="search" onSubmit={handleSearch} noValidate>
      <Field>
        <Label hidden>Search tickets</Label>
        <InputGroup>
          <MediaInput
            start={<SearchIcon />}
            placeholder="Search tickets"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" focusInset isNeutral>
            Search
          </Button>
        </InputGroup>
      </Field>
      <Span role="status">{status}</Span>
      <div>{/* Results display */}</div>
    </form>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Repeated announcements not heard** (WCAG 2.2 SC 4.1.3 Status Messages)
   - When the same result count occurs consecutively (e.g., searching "urgent tickets" returns "3 results found", then searching "high priority" also returns "3 results found"), screen readers don't announce the second update because the text content is identical. Users are left unaware that their second search completed. To fix this, track the previous announcement and append a non-breaking space character when the new message matches the previous one—screen readers will detect the text change and announce the update without producing audible output for the space.

   **Fix**: Store the previous status and append `\u00A0` when messages match:

   ```tsx
   import React, { useState } from "react";
   import {
     Field,
     InputGroup,
     Label,
     MediaInput,
   } from "@zendeskgarden/react-forms";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const TicketSearch = () => {
     const [query, setQuery] = useState<string>("");
     const [status, setStatus] = useState<string>("");
     const [previousStatus, setPreviousStatus] = useState<string>("");

     const handleSearch = (e: React.FormEvent) => {
       e.preventDefault();
       // Different search queries can return the same count
       const results = search(query);

       let announcement = `${results.length} results found`;
       // If the announcement is identical to the previous one, append a non-breaking space
       if (announcement === previousStatus) {
         announcement += "\u00A0";
       }

       setPreviousStatus(announcement);
       setStatus(announcement);
     };

     return (
       <form role="search" onSubmit={handleSearch} noValidate>
         <Field>
           <Label hidden>Search tickets</Label>
           <InputGroup>
             <MediaInput
               start={<SearchIcon />}
               placeholder="Search tickets"
               value={query}
               onChange={(e) => setQuery(e.target.value)}
             />
             <Button type="submit" focusInset isNeutral>
               Search
             </Button>
           </InputGroup>
         </Field>
         <Span role="status">{status}</Span>
         <div>{/* Results display */}</div>
       </form>
     );
   };
   ```

   **Reference**:

   **Screen reader feedback, Creating an accessible search experience with the QueryBuilder component, GitHub Engineering**: <https://github.blog/engineering/creating-an-accessible-search-experience-with-the-querybuilder-component/#screen-reader-feedback>

"

#### Example 7: Multiple notification regions without accessible names

**User**: "Can you review this filter results component? I want to make sure it's screen reader accessible."

```tsx
import React, { useCallback, useState } from "react";
import { useId } from "@zendeskgarden/react-containers";
import { Button } from "@zendeskgarden/react-buttons";
import { Span, XXL } from "@zendeskgarden/react-typography";
import { Table } from "@zendeskgarden/react-tables";
import { Drawer } from "@zendeskgarden/react-modals";

interface IRowData {
  id: string;
  subject: string;
  priority: string;
}

type Direction = "asc" | "desc" | undefined;

const rowData: IRowData[] = Array.from(Array(10)).map((row, index) => ({
  id: `row-${index}`,
  subject: `Custom ticket view ${index + 1}`,
  priority: index % 2 === 0 ? "High" : "Low",
}));

const sortData = (tableData: IRowData[], prioritySort: Direction) => {
  if (!prioritySort) {
    return tableData;
  }

  let field = "priority";
  let sortValue = prioritySort;

  return tableData.sort((a, b) => {
    const aValue = a[field];
    const bValue = b[field];

    if (aValue > bValue) {
      return sortValue === "asc" ? 1 : -1;
    } else if (aValue < bValue) {
      return sortValue === "asc" ? -1 : 1;
    }

    return 0;
  });
};

const Page = () => {
  const [data, setData] = useState(rowData);
  const [prioritySort, setPrioritySort] = useState<Direction>(undefined);
  const [sortStatus, setSortStatus] = useState<string>("");
  const [ticketStatus, setTicketStatus] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const drawerId = useId();

  const handleApplyFilters = useCallback(() => {
    setTicketStatus("12 tickets");
    setFilterStatus("3 filters applied");
    setIsDrawerOpen(false);
  }, []);

  const handleSortByPriority = useCallback(() => {
    if (prioritySort === "asc") {
      setPrioritySort("desc");
      setSortStatus("Sorted by priority, descending");
    } else if (prioritySort === "desc") {
      setPrioritySort(undefined);
      setSortStatus("Not sorted");
    } else {
      setPrioritySort("asc");
      setSortStatus("Sorted by priority, ascending");
    }
    setData(data);
  }, [prioritySort, data]);

  return (
    <div>
      <XXL>Tickets</XXL>
      <Button
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-controls={drawerId}
      >
        Filter
      </Button>
      <Span role="status">{ticketStatus}</Span>
      <Span role="status" hidden>
        {filterStatus}
      </Span>
      <Span role="status" hidden>
        {sortStatus}
      </Span>
      <Table>
        <Table.Head>
          <Table.HeaderRow>
            <Table.HeaderCell>Subject</Table.HeaderCell>
            <Table.SortableCell
              onClick={handleSortByPriority}
              sort={prioritySort}
            >
              Priority
            </Table.SortableCell>
          </Table.HeaderRow>
        </Table.Head>
        <Table.Body>{/* Tickets table body */}</Table.Body>
      </Table>
      <Drawer isOpen={isDrawerOpen} id={drawerId}>
        {/* Filter drawer UI */}
        <Button isPrimary onClick={handleApplyFilters}>
          Apply
        </Button>
      </Drawer>
    </div>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Multiple unlabeled live regions** (WCAG 2.2 SC 2.4.6 Headings and Labels; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - When multiple notification regions exist on the same page, screen reader users can't distinguish which region updated. Screen readers will announce "12 tickets", "3 filters applied", "Sorted by priority, ascending" in sequence, but without context about which aspect of the UI each announcement refers to. Since these regions are visually hidden, include a descriptive prefix directly in the announcement text to provide context. Avoid using `aria-labelledby` on static text elements as this is an anti-pattern that can cause accessibility issues.

   **Fix**: Add descriptive prefixes to each announcement:

   ```tsx
   import React, { useCallback, useState } from "react";
   import { useId } from "@zendeskgarden/react-containers";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span, XXL } from "@zendeskgarden/react-typography";
   import { Table } from "@zendeskgarden/react-tables";
   import { Drawer } from "@zendeskgarden/react-modals";

   interface IRowData {
     id: string;
     subject: string;
     priority: string;
   }

   type Direction = "asc" | "desc" | undefined;

   const rowData: IRowData[] = Array.from(Array(10)).map((row, index) => ({
     id: `row-${index}`,
     subject: `Custom ticket view ${index + 1}`,
     priority: index % 2 === 0 ? "High" : "Low",
   }));

   const sortData = (tableData: IRowData[], prioritySort: Direction) => {
     if (!prioritySort) {
       return tableData;
     }

     let field = "priority";
     let sortValue = prioritySort;

     return tableData.sort((a, b) => {
       const aValue = a[field];
       const bValue = b[field];

       if (aValue > bValue) {
         return sortValue === "asc" ? 1 : -1;
       } else if (aValue < bValue) {
         return sortValue === "asc" ? -1 : 1;
       }

       return 0;
     });
   };

   const Page = () => {
     const [data, setData] = useState(rowData);
     const [prioritySort, setPrioritySort] = useState<Direction>(undefined);
     const [sortStatus, setSortStatus] = useState<string>("");
     const [ticketStatus, setTicketStatus] = useState<string>("");
     const [filterStatus, setFilterStatus] = useState<string>("");
     const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
     const drawerId = useId();

     const handleApplyFilters = useCallback(() => {
       setTicketStatus("Results: 12 tickets");
       setFilterStatus("Filters: 3 filters applied");
       setIsDrawerOpen(false);
     }, []);

     const handleSortByPriority = useCallback(() => {
       if (prioritySort === "asc") {
         setPrioritySort("desc");
         setSortStatus("Sort order: Sorted by priority, descending");
       } else if (prioritySort === "desc") {
         setPrioritySort(undefined);
         setSortStatus("Sort order: Not sorted");
       } else {
         setPrioritySort("asc");
         setSortStatus("Sort order: Sorted by priority, ascending");
       }
       setData(data);
     }, [prioritySort, data]);

     return (
       <div>
         <XXL>Tickets</XXL>
         <Button
           onClick={() => setIsDrawerOpen(true)}
           aria-expanded={isDrawerOpen}
           aria-haspopup="dialog"
           aria-controls={drawerId}
         >
           Filter
         </Button>
         <Span role="status">{ticketStatus}</Span>
         <Span role="status" hidden>
           {filterStatus}
         </Span>
         <Span role="status" hidden>
           {sortStatus}
         </Span>
         <Table>
           <Table.Head>
             <Table.HeaderRow>
               <Table.HeaderCell>Subject</Table.HeaderCell>
               <Table.SortableCell
                 onClick={handleSortByPriority}
                 sort={prioritySort}
               >
                 Priority
               </Table.SortableCell>
             </Table.HeaderRow>
           </Table.Head>
           <Table.Body>{/* Tickets table body */}</Table.Body>
         </Table>
         <Drawer isOpen={isDrawerOpen} id={drawerId}>
           {/* Filter drawer UI */}
           <Button isPrimary onClick={handleApplyFilters}>
             Apply
           </Button>
         </Drawer>
       </div>
     );
   };
   ```

   Screen readers will now announce: "Results: 12 tickets", "Filters: 3 filters applied", "Sort order: Sorted by priority, ascending", making it clear which aspect of the UI each announcement refers to.

   **References**:
   - **Accessible Notifications with ARIA Live Regions (Part 1)**, Sara Soueidan: <https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-1/>
   - **Accessible Notifications with ARIA Live Regions (Part 2)**, Sara Soueidan: <https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/>

"

#### Example 8: Interactive elements in live region

**User**: "Can you review this filtered results UI?"

```tsx
import React, { useState } from "react";
import { useId } from "@zendeskgarden/react-containers";
import { Button } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { Table } from "@zendeskgarden/react-tables";
import { Drawer } from "@zendeskgarden/react-modals";

const Page = () => {
  const drawerId = useId();
  const [ticketCount, setTicketCount] = useState<number>(382);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const handleApplyFilters = () => {
    setTicketCount(12);
    setIsDrawerOpen(false);
  };

  const handleClearFilters = () => {
    setTicketCount(382);
  };

  return (
    <div>
      <Button
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-controls={drawerId}
      >
        Filter
      </Button>
      <Span role="status">
        {ticketCount} tickets
        <Button size="small" onClick={handleClearFilters}>
          Clear filters
        </Button>
      </Span>
      <Table>{/* Tickets table */}</Table>
      <Drawer isOpen={isDrawerOpen} id={drawerId}>
        {/* Filter drawer UI */}
        <Button isPrimary onClick={handleApplyFilters}>
          Apply
        </Button>
      </Drawer>
    </div>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Interactive elements in live region** (WCAG 2.2 SC 2.1.1 Keyboard; 4.1.3 Status Messages)
   - The "Clear filters" button is nested within the live region. Live regions are designed for background announcements, not interactive content. Screen reader users hear the announcement but won't know the button exists or how to reach it without manually exploring. If users need to interact with content, move interactive elements outside the live region.

   **Fix**: Move the button outside the live region scope:

   ```tsx
   import React, { useState } from "react";
   import { useId } from "@zendeskgarden/react-containers";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { Table } from "@zendeskgarden/react-tables";
   import { Drawer } from "@zendeskgarden/react-modals";

   const Page = () => {
     const drawerId = useId();
     const [ticketCount, setTicketCount] = useState<number>(382);
     const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

     const handleApplyFilters = () => {
       setTicketCount(12);
       setIsDrawerOpen(false);
     };

     const handleClearFilters = () => {
       setTicketCount(382);
     };

     return (
       <div>
         <Button
           onClick={() => setIsDrawerOpen(true)}
           aria-expanded={isDrawerOpen}
           aria-haspopup="dialog"
           aria-controls={drawerId}
         >
           Filter
         </Button>
         <Span role="status">{ticketCount} tickets</Span>
         <Button size="small" onClick={handleClearFilters}>
           Clear filters
         </Button>
         <Table>{/* Tickets table */}</Table>
         <Drawer isOpen={isDrawerOpen} id={drawerId}>
           {/* Filter drawer UI */}
           <Button isPrimary onClick={handleApplyFilters}>
             Apply
           </Button>
         </Drawer>
       </div>
     );
   };
   ```

   **References**:
   - **Accessible Notifications with ARIA Live Regions (Part 2)**, Sara Soueidan: <https://www.sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-2/>

"

## Related patterns

**Visually-hidden content**: Live regions are often visually-hidden to avoid visual clutter while still announcing to screen readers. Read [visually-hidden-text.md](./visually-hidden-text.md) now for detailed guidance on implementing `<Span hidden>` and the visually-hidden pattern. Combine that guidance with the live region attributes (`role`) shown in this file.
