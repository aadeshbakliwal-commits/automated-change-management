# Pattern: Garden Loading Statuses and Symbols

You are reviewing instances of loading indicators (Spinner, Skeleton, Dots, Inline loaders) in Garden components for accessibility.

## Implementation

When you review loading indicators, you should ensure screen reader users understand when content is loading and when it has finished loading.

**For user-initiated loading states** (form submissions, button actions, filter applications), you should recommend:

- Always announce loading start and completion using `aria-live` regions with `role="status"`
- Place the live region outside the loading element (sibling, not child)
- Update the live region's text content to announce state changes
- See Examples 3-4 for button loading patterns

**For passive loading states** (initial page load, background data fetching), you should recommend:

- Pair `aria-busy="true"` with `aria-hidden="true"` on the container being loaded. `aria-busy` support is inconsistent across assistive technologies, so `aria-hidden` ensures "busy" content is hidden from screen readers.
- When loading completes, change both attributes to `"false"` (`aria-busy="false"` and `aria-hidden="false"`) to make loaded content available
- Optionally provide a live region announcement when loading completes

**For Skeleton loaders** (default choice for predictable content with known layout), you should recommend:

- Show only enough loaders to orient users—avoid mapping every element
- Apply `aria-hidden="true"` to each Skeleton component instance
- Add one visually-hidden loading message after the last Skeleton loader (even if there is only one)

**For Spinner, Dots, and Inline loaders** (Spinner for unpredictable content or full pages; Dots for buttons and small components after user actions; Inline for typing indicators), you should verify:

- Provide context about WHAT is loading via `aria-label` on the loader component
- Avoid generic "Loading" labels — be specific (e.g., "Loading ticket details")

**For plain text status messages:**

- Provide context about WHAT is loading
- Avoid generic "Loading" labels — be specific (e.g., "Loading ticket details")

## Examples

### Accessibility issues

#### Example 1: Spinner without descriptive label

**User**: "Can you review this spinner for accessibility?"

```tsx
import React from "react";
import { Spinner } from "@zendeskgarden/react-loaders";

<Spinner />;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Loading indicator not labeled** (WCAG 2.2 SC 1.1.1 Non-text Content)
   - The spinner has no accessible label. Screen reader users may not understand that the area is in a loading state, or if they do encounter the spinner, they won't know WHAT is loading. This is especially problematic if multiple loaders exist on the same page.

   **Fix**: Provide a descriptive label via `aria-label`:

   ```tsx
   import React from "react";
   import { Spinner } from "@zendeskgarden/react-loaders";
   import { translate as t } from "utils/i18n";

   <Spinner aria-label={t("suggested_assignees.loading")} />;
   ```

   Translation key example:

   ```yml
   - translation:
       key: "suggested_assignees.loading"
       title: "[A11Y] Visually-hidden loading message for suggested assignees"
       value: "Loading suggested assignees details"
   ```

   **Note**: Avoid generic labels like "Loading" — be specific about what content is loading. The same pattern applies to `<Dots>` and `<Inline>` loaders.

"

#### Example 2: Skeleton loader without loading state information

**User**: "Can you review this loading state for accessibility?"

```tsx
import React from "react";
import { MD } from "@zendeskgarden/react-typography";
import { Skeleton } from "@zendeskgarden/react-loaders";

const TicketList = ({ isLoading, tickets }) => {
  if (isLoading) {
    return (
      <MD>
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </MD>
    );
  }

  return (
    <ul role="list">
      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} />
      ))}
    </ul>
  );
};
```

**Your Response**:

"I've identified accessibility issues with this code:

**Critical issue:**

1. **Loading state not communicated to screen reader users** (WCAG 2.2 SC 4.1.3 Status Messages)
   - The skeleton loader provides a visual indication that content is loading, but does not explicitly communicate the loading state to screen reader users. Screen reader users may not know that the page is in a loading state, or when content has finished loading.

   **Fix**: Provide a visually-hidden loading message along with the `<Skeleton/>` indicators, apply `aria-busy="true"` and `aria-hidden="true"` to the element containing the content that's loading, and then change `aria-busy` and `aria-hidden` to `"false"` when loading is done:

   ```tsx
   import React from "react";
   import { MD, Span } from "@zendeskgarden/react-typography";
   import { Skeleton } from "@zendeskgarden/react-loaders";
   import { translate as t } from "utils/i18n";

   const TicketList = ({ isLoading, tickets }) => {
     return (
       <>
         {isLoading && (
           <MD>
             <Skeleton aria-hidden="true" />
             <Skeleton aria-hidden="true" />
             <Skeleton aria-hidden="true" />
             <Span hidden>{t("tickets.loading")}</Span>
           </MD>
         )}
         <div aria-busy={isLoading} aria-hidden={isLoading}>
           <ul role="list">
             {!isLoading && (
               <>
                 {tickets.map((ticket) => (
                   <TicketCard key={ticket.id} ticket={ticket} />
                 ))}
               </>
             )}
           </ul>
         </div>
       </>
     );
   };
   ```

   Translation key examples:

   ```yml
   - translation:
       key: "tickets.loading"
       title: "[A11Y] Visually-hidden loading message for ticket list"
       value: "Loading tickets"
   ```

   **Note**: This example uses `aria-hidden` on the wrapper containing the list because lists are not structural landmarks for navigation. If your loading container includes a heading (H1-H6), you must keep the heading outside the `aria-hidden` wrapper to preserve page structure during loading. See Example 4 for handling sections with headings.

   **Reference**:

   **More Accessible Skeletons, by Adrian Roselli**: <https://adrianroselli.com/2020/11/more-accessible-skeletons.html>

"

#### Example 3: Button with loading state transition but without screen reader announcement

**User**: "Can you review this submit button with loading and success states for accessibility?"

```tsx
import React, { useReducer } from "react";
import { Button } from "@zendeskgarden/react-buttons";
import { Dots } from "@zendeskgarden/react-loaders";
import { translate as t } from "utils/i18n";

const reducer = (state, action) => {
  switch (action.type) {
    case "loading": {
      return {
        buttonContent: <Dots />,
      };
    }
    case "success": {
      return { buttonContent: t("actions.submit") };
    }
  }
};

const Form = () => {
  const [state, dispatch] = useReducer(reducer, {
    buttonContent: t("actions.submit"),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    dispatch({ type: "loading" });
    submitTicket(formData).then(() => {
      dispatch({ type: "success" });
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Button aria-label={t("actions.submit")} type="submit" isPrimary>
        {state.buttonContent}
      </Button>
    </form>
  );
};
```

**Your Response**:

"I've identified accessibility issues with this code:

**Critical issues:**

1. **State changes not announced to screen readers** (WCAG 2.2 SC 4.1.3 Status Messages)
   - The button content transitions through visual states (Submit → Dots → Submit), but screen reader users receive no announcement of these state changes. They don't know when the form is processing or when it succeeds.

2. **Button label doesn't match visual state** (WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The button has `aria-label={t("actions.submit")}` directly on the `<Button>` element, which means screen readers will always announce "Submit" regardless of the button's content. When the button visually shows `<Dots>` during loading, screen readers still announce "Submit", creating a mismatch between what users see on screen (a loader) and what screen reader users hear (the original label).

   **Fix**: Add a live region that announces each state change, and provide `role="img"` with `aria-label` on the Dots component:

   ```tsx
   import React, { useReducer } from "react";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Dots } from "@zendeskgarden/react-loaders";
   import { Span } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const Labels = {
     SUBMIT: t("actions.submit"),
     LOADING: t("actions.processing"),
     SUCCESS: t("actions.success"),
   };

   const reducer = (state, action) => {
     switch (action.type) {
       case "loading": {
         return {
           buttonContent: (
             <Dots aria-label={Labels.LOADING} role="img" aria-hidden="false" />
           ),
           announcement: Labels.LOADING,
         };
       }
       case "success": {
         return {
           buttonContent: Labels.SUBMIT,
           announcement: Labels.SUCCESS,
         };
       }
     }
     throw Error(`Unknown action: ${action.type}`);
   };

   const Form = () => {
     const [state, dispatch] = useReducer(reducer, {
       buttonContent: Labels.SUBMIT,
       announcement: "",
     });

     const handleSubmit = (event) => {
       event.preventDefault();
       dispatch({ type: "loading" });
       submitTicket(formData).then(() => {
         dispatch({ type: "success" });
       });
     };

     return (
       <form onSubmit={handleSubmit} noValidate>
         <Button type="submit" isPrimary>
           {state.buttonContent}
         </Button>
         <Span role="status" hidden>
           {state.announcement}
         </Span>
       </form>
     );
   };
   ```

   Translation key examples:

   ```yml
   - translation:
       key: "actions.submit"
       title: "Submit button label"
       value: "Clear selection"
   - translation:
       key: "actions.processing"
       title: "[A11y] Visually-hidden processing state announcement for screen reader users"
       value: "Processing"
   - translation:
       key: "actions.success"
       title: "[A11y] Visually-hidden success state announement for screen reader users"
       value: "Selection cleared"
   ```

   **Key accessibility requirements:**
   - **Live region placed outside the button**: The `<Span role="status" hidden>` is a sibling to the button, not a child. Live regions inside buttons may not be announced reliably by all screen readers.
   - **Icon component labeled with role="img" and aria-label**: When the button shows only `<Dots>`, provide `role="img"` and `aria-label` on the icon component so the button has an accessible name derived from its content.
   - **Announcements match state transitions**: The live region announces "Processing" when loading starts and "Success" when the button returns to its original label. The announcement is empty initially to avoid announcing on page load.

   **You must test this with a real screen reader yourself:**
   I cannot test screen reader announcements for you. After implementing this fix, you need to test it yourself with actual screen readers (NVDA, JAWS, or VoiceOver). Verify that the "Processing" and "Success" announcements are made at the correct times. Live region behavior varies across screen readers and browsers, so manual testing is the only way to confirm this works.

   **Note**: This pattern is for buttons where the content is fully replaced during loading. If your button shows a loader alongside visible text (e.g., `<Dots size="small" /> Saving changes`), the text keeps the button labeled and you only need to announce the state change via the live region — the loader icon itself doesn't need `role="img"` or `aria-label` because the button already has an accessible name from the visible text.

"

#### Example 4: Button disabled during loading state

**User**: "Can you review this submit button that disables during loading?"

```tsx
import React, { useState } from "react";
import { Button } from "@zendeskgarden/react-buttons";
import { Dots } from "@zendeskgarden/react-loaders";
import { Span } from "@zendeskgarden/react-typography";
import { translate as t } from "utils/i18n";

const Labels = {
  SUBMIT: t("actions.submit"),
  PROCESSING: t("actions.processing"),
  SUCCESS: t("actions.success"),
};

const Form = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setIsLoading(true);
    setAnnouncement(Labels.PROCESSING);
    submitTicket(formData).then(() => {
      setIsLoading(false);
      setAnnouncement(Labels.SUCCESS);
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Button disabled={isLoading} type="submit" isPrimary>
        {isLoading ? (
          <Dots aria-label={Labels.PROCESSING} role="img" aria-hidden="false" />
        ) : (
          Labels.SUBMIT
        )}
      </Button>
      <Span role="status" hidden>
        {announcement}
      </Span>
    </form>
  );
};
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Button disabled during loading prevents interaction** (WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The button uses `disabled={isLoading}` to prevent duplicate submissions. While this prevents multiple clicks, it creates accessibility problems:
     - **Keyboard navigation broken**: Disabled buttons are removed from the tab order. Screen reader users navigating by tab will skip past the button entirely during loading, making it impossible to discover what's happening or verify the button's current state.
     - **Button name changes not discoverable**: When the button content changes to `<Dots aria-label="Processing">`, users navigating by keyboard won't encounter the button to hear "Processing" because it's been removed from the tab order.
     - **Unclear button state**: The disabled attribute doesn't inherently communicate "loading" — users may think the button is permanently unavailable rather than temporarily processing.

   **Fix**: Keep the button enabled and use a conditional event handler to prevent duplicate submissions:

   ```tsx
   import React, { useState } from "react";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Dots } from "@zendeskgarden/react-loaders";
   import { Span } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const Labels = {
     SUBMIT: t("actions.submit"),
     PROCESSING: t("actions.processing"),
     SUCCESS: t("actions.success"),
   };

   const Form = () => {
     const [isLoading, setIsLoading] = useState(false);
     const [announcement, setAnnouncement] = useState("");

     const handleSubmit = (event) => {
       event.preventDefault();

       // Prevent duplicate submissions while loading
       if (isLoading) {
         return;
       }

       setIsLoading(true);
       setAnnouncement(Labels.PROCESSING);

       submitTicket(formData).then(() => {
         setIsLoading(false);
         setAnnouncement(Labels.SUCCESS);
       });
     };

     return (
       <form onSubmit={handleSubmit} noValidate>
         <Button type="submit" isPrimary>
           {isLoading ? (
             <Dots
               aria-label={Labels.PROCESSING}
               role="img"
               aria-hidden="false"
             />
           ) : (
             Labels.SUBMIT
           )}
         </Button>
         <Span role="status" hidden>
           {announcement}
         </Span>
       </form>
     );
   };
   ```

   Translation key examples:

   ```yml
   - translation:
       key: "actions.submit"
       title: "Submit button label"
       value: "Submit ticket"
   - translation:
       key: "actions.processing"
       title: "[A11y] Visually-hidden processing state announcement for screen reader users"
       value: "Processing"
   - translation:
       key: "actions.success"
       title: "[A11y] Visually-hidden success state announcement for screen reader users"
       value: "Ticket submitted successfully"
   ```

   **You must test this with a real screen reader yourself:**
   I cannot test screen reader announcements for you. After implementing this fix, you need to test it yourself with actual screen readers (NVDA, JAWS, or VoiceOver). Verify that the "Processing" and "Success" announcements are made at the correct times. Live region behavior varies across screen readers and browsers, so manual testing is the only way to confirm this works.

   **References**:
   - **"Hidden vs. Disabled: In UI Design," by Vitaly Friedman (Smashing Magazine)**: <https://www.smashingmagazine.com/2024/05/hidden-vs-disabled-ux/>
   - **"Disabled buttons suck," by Axess Lab**: <https://axesslab.com/disabled-buttons-suck/>

"

#### Example 5: Headings hidden during loading (React Suspense pattern)

**User**: "I'm using React Suspense to load dashboard data. Can you review this for accessibility?"

```tsx
import React from "react";
import { useId } from "@zendeskgarden/react-containers";

const DashboardTile = ({ title, children, ...props }) => {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} role="region" {...props}>
      <h2 id={headingId}>{title}</h2>
      {children}
    </section>
  );
};

export default DashboardTile;
```

```tsx
import React, { Suspense, lazy } from "react";
import { translate as t } from "utils/i18n";
import { Skeleton } from "@zendeskgarden/react-loaders";
import { Span } from "@zendeskgarden/react-typography";
import DashboardTile from "../components/DashboardTile";

const MyTicketsData = lazy(() => import("./MyTicketsData"));
const UnassignedTicketsData = lazy(() => import("./UnassignedTicketsData"));

const DashboardLayout = () => {
  return (
    <main>
      <Suspense
        fallback={
          <DashboardTile aria-busy="true" aria-hidden="true" title="My Tickets">
            <Skeleton aria-hidden="true" height="100px" />
            <Span hidden>{t("dashboard.sales_loading")}</Span>
          </DashboardTile>
        }
      >
        <DashboardTile title="My Tickets">
          <MyTicketsData />
        </DashboardTile>
      </Suspense>
      <Suspense
        fallback={
          <DashboardTile
            aria-busy="true"
            aria-hidden="true"
            title="Unassigned Tickets"
          >
            <Skeleton aria-hidden="true" height="100px" />
            <Span hidden>{t("dashboard.sales_loading")}</Span>
          </DashboardTile>
        }
      >
        <DashboardTile title="Unassigned Tickets">
          <UnassignedTicketsData />
        </DashboardTile>
      </Suspense>
    </main>
  );
};
```

**Your Response**:

"I've identified a critical accessibility issue with this code:

**Critical issue:**

1. **Headings hidden during loading breaks screen reader navigation** (WCAG 2.2 SC 2.4.1 Bypass Blocks)
   - The `fallback` prop wraps entire sections including headings with `aria-hidden="true"`. This removes headings from the accessibility tree during loading, creating a significant navigation barrier:
     - **Screen reader users navigate by headings**: Headings (H1, H2, H3, etc.) are the primary way screen reader users understand page structure and jump between sections. When a heading is hidden, users can't discover that section exists.
     - **Page structure becomes invisible**: During loading, users navigating by headings won't find "My Tickets" or "Unassigned Tickets." They won't know what content is coming or how the page is organized.

   **Fix:** Keep section headings outside Suspense boundaries so that they are stable:

   ```tsx
   import React, { Suspense, lazy } from "react";
   import { translate as t } from "utils/i18n";
   import { Skeleton } from "@zendeskgarden/react-loaders";
   import { Span } from "@zendeskgarden/react-typography";
   import DashboardTile from "../components/DashboardTile";

   const MyTicketsData = lazy(() => import("./MyTicketsData"));
   const UnassignedTicketsData = lazy(() => import("./UnassignedTicketsData"));

   const DashboardLayout = () => {
     return (
       <main>
         <DashboardTile title="My Tickets">
           <Suspense
             fallback={
               <>
                 <Skeleton height="100px" aria-hidden="true" />
                 <Span hidden>{t("dashboard.my_tickets_loading")}</Span>
               </>
             }
           >
             <MyTicketsData />
           </Suspense>
         </DashboardTile>
         <DashboardTile title="Unassigned Tickets">
           <Suspense
             fallback={
               <>
                 <Skeleton height="100px" aria-hidden="true" />
                 <Span hidden>{t("dashboard.unassigned_tickets_loading")}</Span>
               </>
             }
           >
             <UnassignedTicketsData />
           </Suspense>
         </DashboardTile>
       </main>
     );
   };
   ```

   Translation key examples:

   ```yml
   - translation:
       key: "dashboard.my_tickets_loading"
       title: "[A11Y] Visually-hidden loading message for My Tickets tile"
       value: "Loading My Tickets data"
   - translation:
       key: "dashboard.unassigned_tickets_loading"
       title: "[A11Y] Visually-hidden loading message for Unassigned Tickets tile"
       value: "Loading Unassigned Tickets data"
   ```

   **Key accessibility requirements:**
   - **Headings must never be hidden**: Never apply `aria-hidden` to a parent element containing a heading. Headings are structural landmarks that must remain discoverable at all times, regardless of loading state.
   - **Place Suspense boundary below headings**: When headings are stable across loading and loaded states, move the `<Suspense>` boundary to wrap only the dynamic content, keeping headings outside the boundary.
   - **Keep headings outside aria-hidden wrappers**: If you must include layout structure in the fallback, ensure headings are siblings to the `aria-hidden` wrapper, not children.
   - **Optionally add completion announcements**: Consider a live region at the layout level to announce when all sections have loaded (e.g., "Dashboard loaded"). This provides proactive feedback to screen reader users.

   **References**:
   - **More Accessible Skeletons, by Adrian Roselli**: <https://adrianroselli.com/2020/11/more-accessible-skeletons.html>
   - **React 18 Suspense Documentation**: <https://18.react.dev/reference/react/Suspense>

"

## Related patterns

**Dynamic announcements**: Loading state changes often need screen reader announcements for both start and completion. Read [live-regions.md](./live-regions.md) now for detailed guidance on `role="status"`, `role="alert"`, and timing considerations for announcing loading progress.

**Visually-hidden text**: Loading indicators require visually-hidden loading messages (e.g., `<Span hidden>`) to communicate loading state to screen reader users. Read [visually-hidden-text.md](./visually-hidden-text.md) now for guidance on when to use `<Span hidden>` vs CSS `display: none`, and best practices for visually-hidden content.
