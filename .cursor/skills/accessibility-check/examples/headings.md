# Pattern: Garden Headings

You are reviewing heading structures in web pages for accessibility.

## Implementation

When you encounter heading structures in web pages, you should recommend:

- Garden Type scale components (`XXXL`, `XXL`, `XL`, `LG`, `MD`, `SM`) with
  the `tag` prop to implement semantic heading structures while maintaining
  design-system styling
- Prefer one descriptive h1 for the page title when that convention fits the
  application. HTML permits multiple h1 elements, and WCAG does not require
  exactly one h1.
- Use heading ranks that reflect content relationships. Sequential ranks
  usually make the outline easier to understand, but a skipped rank is not by
  itself a categorical WCAG failure; confirm that the conveyed hierarchy is
  actually misleading before citing SC 1.3.1.
- Visual size (XL, LG, MD, etc.) is independent of semantic level (h1-h6) — choose semantic level based on content hierarchy, then adjust visual size to match design

When implementing visually-hidden headings, you should guide developers to:

- With Garden v8.74+: Use `<Span hidden tag="h2">` (or the appropriate
  heading level).
- With Garden older than v8.74: Use or create a shared `<VisuallyHidden>`
  component with the appropriate heading element.

## Examples

### Accessibility issues

#### Example 1: Missing h1 element on page

**User**: "Can you review this page for accessibility?"

```tsx
import React from "react";
import { LG, MD } from "@zendeskgarden/react-typography";

const TicketPage = () => {
  return (
    <div>
      <LG tag="h2">Ticket Details</LG>
      <MD>Subject: Login issues</MD>
      <MD>Status: Open</MD>
      <LG tag="h2">Customer Information</LG>
      <MD>Name: Jane Doe</MD>
      <MD>Email: jane@example.com</MD>
    </div>
  );
};

export default TicketPage;
```

**Your Response**:

"I've identified a contextual heading-structure improvement:

**Best-practice recommendation (not a categorical WCAG failure):**

1. **Page has no clearly identified h1**
   - WCAG does not require an h1 or exactly one h1. This becomes a conformance
     concern only when the available headings or labels fail to describe the
     content or its relationships. Here, if "Ticket Details" and "Customer
     Information" are sections beneath a ticket page title, adding that title
     as an h1 makes the intended outline clearer for heading navigation.

   **Fix if heading can be visible on screen (preferred)**: Add a descriptive heading inside of a h1 element at the top of the page, using the Garden type scale component that's the next size up from the h2's component:

   ```tsx
   import React from "react";
   import { XL, LG, MD } from "@zendeskgarden/react-typography";

   const TicketPage = () => {
     return (
       <div>
         <XL tag="h1">Ticket #12345: Login issues</XL>
         <LG tag="h2">Ticket Details</LG>
         <MD>Subject: Login issues</MD>
         <MD>Status: Open</MD>
         <LG tag="h2">Customer Information</LG>
         <MD>Name: Jane Doe</MD>
         <MD>Email: jane@example.com</MD>
       </div>
     );
   };

   export default TicketPage;
   ```

   **Fix if heading can't be visible on screen**: Add a descriptive heading inside of a h1 element at the top of the page, using a visually-hidden component like Garden's `<Span hidden>`:

   ```tsx
   import React from "react";
   import { Span, LG, MD } from "@zendeskgarden/react-typography";

   const TicketPage = () => {
     return (
       <div>
         <Span tag="h1" hidden>
           Ticket #12345: Login issues
         </Span>
         <LG tag="h2">Ticket Details</LG>
         <MD>Subject: Login issues</MD>
         <MD>Status: Open</MD>
         <LG tag="h2">Customer Information</LG>
         <MD>Name: Jane Doe</MD>
         <MD>Email: jane@example.com</MD>
       </div>
     );
   };

   export default TicketPage;
   ```

"

#### Example 2: Multiple h1 elements on page

**User**: "Can you review my dashboard page for accessibility?"

```tsx
import React from "react";
import { useId } from "@zendeskgarden/container-utilities";
import { XL, LG, MD } from "@zendeskgarden/react-typography";

const DashboardPage = () => {
  const recentHeadingId = useId();
  const openTicketsHeadingId = useId();
  const closedTicketsHeadingId = useId();
  const performanceHeadingId = useId();

  return (
    <div>
      <XL tag="h1">Dashboard</XL>
      <section role="region" aria-labelledby={recentHeadingId}>
        <XL tag="h1" id={recentHeadingId}>
          Recent Tickets
        </XL>
        <section role="region" aria-labelledby={openTicketsHeadingId}>
          <LG tag="h2" id={openTicketsHeadingId}>
            Open Tickets
          </LG>
          <p>You have 5 open tickets</p>
        </section>
        <section role="region" aria-labelledby={closedTicketsHeadingId}>
          <LG tag="h2" id={closedTicketsHeadingId}>
            Closed Tickets
          </LG>
          <p>You have resolved 23 tickets this month</p>
        </section>
      </section>
      <section role="region" aria-labelledby={performanceHeadingId}>
        <XL tag="h1" id={performanceHeadingId}>
          Team Performance
        </XL>
        <p>Your team has resolved 150 tickets this week</p>
      </section>
    </div>
  );
};

export default DashboardPage;
```

**Your Response**:

"I've identified a contextual heading-structure improvement:

**Best-practice recommendation (not a categorical WCAG failure):**

1. **Multiple h1 elements obscure the intended outline**
   - Multiple h1 elements are valid HTML and are not automatically a WCAG
     failure. In this example, "Recent Tickets" and "Team Performance" are
     visibly subordinate to "Dashboard," so h2 communicates that relationship
     more consistently. If the product deliberately treats multiple regions as
     independent top-level documents, preserve that model instead of applying
     this recommendation mechanically.

   **Fix**: Keep only one h1 for the main page title, and use h2 for major sections:

   ```tsx
   import React from "react";
   import { useId } from "@zendeskgarden/container-utilities";
   import { XL, LG, MD } from "@zendeskgarden/react-typography";

   const DashboardPage = () => {
     const recentHeadingId = useId();
     const openTicketsHeadingId = useId();
     const closedTicketsHeadingId = useId();
     const performanceHeadingId = useId();

     return (
       <div>
         <XL tag="h1">Dashboard</XL>
         <section role="region" aria-labelledby={recentHeadingId}>
           <LG tag="h2" id={recentHeadingId}>
             Recent Tickets
           </LG>
           <section role="region" aria-labelledby={openTicketsHeadingId}>
             <MD tag="h3" id={openTicketsHeadingId} isBold>
               Open Tickets
             </MD>
             <p>You have 5 open tickets</p>
           </section>
           <section role="region" aria-labelledby={closedTicketsHeadingId}>
             <MD tag="h3" id={closedTicketsHeadingId} isBold>
               Closed Tickets
             </MD>
             <p>You have resolved 23 tickets this month</p>
           </section>
         </section>
         <section role="region" aria-labelledby={performanceHeadingId}>
           <LG tag="h2" id={performanceHeadingId}>
             Team Performance
           </LG>
           <p>Your team has resolved 150 tickets this week</p>
         </section>
       </div>
     );
   };

   export default DashboardPage;
   ```

   **Important**: Notice that "Open Tickets" and "Closed Tickets" became h3 elements because they are subsections within "Recent Tickets" (h2). The heading hierarchy should reflect the content structure: h1 (page) → h2 (major sections) → h3 (subsections).

"

#### Example 3: Empty heading element

**User**: "Can you review this component for accessibility?"

```tsx
import React from "react";
import { LG, MD } from "@zendeskgarden/react-typography";

const ArticleList = ({ articles }) => {
  return (
    <div>
      <LG tag="h2">Knowledge Base Articles</LG>
      {articles.map((article) => (
        <div key={article.id}>
          <LG tag="h3">{article.title || ""}</LG>
          <MD>{article.summary}</MD>
        </div>
      ))}
    </div>
  );
};

export default ArticleList;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Empty heading element** (WCAG 2.2 SC 2.4.6 Headings and Labels)
   - When `article.title` is null or undefined, the h3 element will be empty. Empty headings are confusing for screen reader users because they are announced as headings but have no content, creating navigational dead ends.

   **Fix**: Provide a fallback title or conditionally render the heading:

   ```tsx
   import React from "react";
   import { LG, MD } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const ArticleList = ({ articles }) => {
     return (
       <div>
         <LG tag="h2">Knowledge Base Articles</LG>
         {articles.map((article) => (
           <div key={article.id}>
             <LG tag="h3">{article.title || t("txt.article.untitled")}</LG>
             <MD>{article.summary}</MD>
           </div>
         ))}
       </div>
     );
   };

   export default ArticleList;
   ```

   Translation key example:

   ```yml
   - translation:
       key: "txt.article.untitled"
       title: "Fallback title for articles without a title"
       value: "Untitled Article"
   ```

   **Important**: Always ensure headings have meaningful, non-empty content. The fallback should be descriptive enough that users understand what they're navigating to. Alternatively, if an element truly has no title, consider whether it should be displayed at all. Alternatively, use a different semantic structure that doesn't require a heading.

"

#### Example 4: Skipping heading levels

**User**: "Can you review this page structure for accessibility?"

```tsx
import React from "react";
import { useId } from "@zendeskgarden/container-utilities";
import { XL, LG, MD } from "@zendeskgarden/react-typography";

const AdminCenterHome = () => {
  const bannerHeadingId = useId();
  const insightsHeadingId = useId();

  return (
    <main>
      <section role="region" aria-labelledby={bannerHeadingId}>
        <XL id={bannerHeadingId} tag="h1">
          Admin Copilot
        </XL>
        <LG>Get help from admin copilot</LG>
      </section>
      <section role="region" aria-labelledby={insightsHeadingId}>
        <LG id={insightsHeadingId} tag="h2">
          Latest insights
        </LG>
        <MD>Sep 20-Sep 28, 2025</MD>
        <MD tag="h5" isBold>
          Full resolution time steady
        </MD>
        <MD tag="h5" isBold>
          Ticket volume increase
        </MD>
        <MD tag="h5" isBold>
          First reply time increase
        </MD>
      </section>
    </main>
  );
};

export default AdminCenterHome;
```

**Your Response**:

"I've identified a contextual heading-hierarchy improvement:

**Best-practice recommendation (not a categorical WCAG failure):**

1. **Heading ranks do not clearly express the apparent relationship**
   - WCAG does not require every heading rank to be sequential, so an h2-to-h5
     jump alone is not enough to claim an SC 1.3.1 failure. Here, "Test intents"
     appears to be a direct subsection of "Latest insights"; h3 would express
     that relationship more predictably. Confirm the surrounding page hierarchy
     before reporting this as more than a best-practice improvement.

   **Fix**: Use consecutive heading levels, incrementing or decrementing by one at a time:

   ```tsx
   import React from "react";
   import { useId } from "@zendeskgarden/container-utilities";
   import { XL, LG, MD } from "@zendeskgarden/react-typography";

   const AdminCenterHome = () => {
     const bannerHeadingId = useId();
     const insightsHeadingId = useId();

     return (
       <main>
         <section role="region" aria-labelledby={bannerHeadingId}>
           <XL id={bannerHeadingId} tag="h1">
             Admin Copilot
           </XL>
           <LG>Get help from admin copilot</LG>
         </section>
         <section role="region" aria-labelledby={insightsHeadingId}>
           <LG id={insightsHeadingId} tag="h2">
             Latest insights
           </LG>
           <MD>Sep 20-Sep 28, 2025</MD>
           <MD tag="h3" isBold>
             Full resolution time steady
           </MD>
           <MD tag="h3" isBold>
             First reply time increase
           </MD>
           <MD tag="h3" isBold>
             Ticket volume increase
           </MD>
         </section>
       </main>
     );
   };

   export default AdminCenterHome;
   ```

   **Important**: The visual size of the heading (controlled by `XXXL`, `XXL`,
   `XL`, `LG`, `MD`, and `SM` in Garden) is independent of the semantic level
   (h1-h6). You can use `<SM tag="h3">` if you want a small visual size with h3
   semantic meaning. Always choose the semantic level based on the content
   hierarchy, then adjust the visual size to match your design.

"

#### Example 5: Using heading elements for styling instead of semantic structure

**User**: "Can you review this ticket summary card for accessibility?"

```tsx
import React from "react";
import { LG, MD } from "@zendeskgarden/react-typography";

const TicketCard = ({ ticket }) => {
  return (
    <div>
      <LG tag="h3">{ticket.subject}</LG>
      <div>
        <MD tag="h4">Status:</MD>
        <MD>{ticket.status}</MD>
      </div>
      <div>
        <MD tag="h4">Priority:</MD>
        <MD>{ticket.priority}</MD>
      </div>
      <div>
        <MD tag="h4">Assignee:</MD>
        <MD>{ticket.assignee}</MD>
      </div>
    </div>
  );
};

export default TicketCard;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Misusing headings for visual styling** (WCAG 2.2 SC 1.3.1 Info and Relationships)
   - Headings should only be used to create a hierarchical document structure that reflects the content's organization.
   - The h4 elements are being used to make "Status:", "Priority:", and "Assignee:" appear bold or visually distinct, not to create a meaningful document structure. This creates a confusing hierarchy for screen reader users who will hear these as subsection headings under the ticket subject, when they're actually just labels for data fields.

**Fix**: Use the `isBold` prop instead of heading elements for visual styling:

```tsx
import React from "react";
import { LG, MD } from "@zendeskgarden/react-typography";

const TicketCard = ({ ticket }) => {
  return (
    <div>
      <LG tag="h3">{ticket.subject}</LG>
      <div>
        <MD isBold>Status:</MD>
        <MD>{ticket.status}</MD>
      </div>
      <div>
        <MD isBold>Priority:</MD>
        <MD>{ticket.priority}</MD>
      </div>
      <div>
        <MD isBold>Assignee:</MD>
        <MD>{ticket.assignee}</MD>
      </div>
    </div>
  );
};

export default TicketCard;
```

"

#### Example 6: Duplicate HTML IDs on multiple headings

**User**: "Can you review this dashboard page for accessibility?"

```tsx
import React from "react";
import { XL, LG, MD } from "@zendeskgarden/react-typography";

const DashboardPage = () => {
  return (
    <div>
      <XL tag="h1">Dashboard</XL>
      <section role="region" aria-labelledby="section-heading">
        <LG tag="h2" id="section-heading">
          Recent Tickets
        </LG>
        <section role="region" aria-labelledby="subsection-heading">
          <MD tag="h3" id="subsection-heading" isBold>
            Open Tickets
          </MD>
          <p>You have 5 open tickets</p>
        </section>
        <section role="region" aria-labelledby="subsection-heading">
          <MD tag="h3" id="subsection-heading" isBold>
            Closed Tickets
          </MD>
          <p>You have resolved 23 tickets this month</p>
        </section>
      </section>
      <section role="region" aria-labelledby="section-heading">
        <LG tag="h2" id="section-heading">
          Team Performance
        </LG>
        <p>Your team has resolved 150 tickets this week</p>
      </section>
    </div>
  );
};

export default DashboardPage;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Duplicate HTML IDs** (WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - Multiple headings share the same IDs (`id="section-heading"` is used twice, `id="subsection-heading"` is used twice), which violates HTML validity rules. Duplicate IDs confuse assistive technologies and break the `aria-labelledby` associations since screen readers can't determine which heading labels each section. This also breaks browser find-on-page and JavaScript selectors.

   **Fix**: Use Garden's `useId` hook to generate unique IDs for each heading:

   ```tsx
   import React from "react";
   import { useId } from "@zendeskgarden/container-utilities";
   import { XL, LG, MD } from "@zendeskgarden/react-typography";

   const DashboardPage = () => {
     const recentHeadingId = useId();
     const openTicketsHeadingId = useId();
     const closedTicketsHeadingId = useId();
     const performanceHeadingId = useId();

     return (
       <div>
         <XL tag="h1">Dashboard</XL>
         <section role="region" aria-labelledby={recentHeadingId}>
           <LG tag="h2" id={recentHeadingId}>
             Recent Tickets
           </LG>
           <section role="region" aria-labelledby={openTicketsHeadingId}>
             <MD tag="h3" id={openTicketsHeadingId} isBold>
               Open Tickets
             </MD>
             <p>You have 5 open tickets</p>
           </section>
           <section role="region" aria-labelledby={closedTicketsHeadingId}>
             <MD tag="h3" id={closedTicketsHeadingId} isBold>
               Closed Tickets
             </MD>
             <p>You have resolved 23 tickets this month</p>
           </section>
         </section>
         <section role="region" aria-labelledby={performanceHeadingId}>
           <LG tag="h2" id={performanceHeadingId}>
             Team Performance
           </LG>
           <p>Your team has resolved 150 tickets this week</p>
         </section>
       </div>
     );
   };

   export default DashboardPage;
   ```

   **Important**: Garden's `useId` hook generates unique IDs that are consistent across server and client renders (important for SSR). Each call to `useId()` returns a different ID, so you need one call per heading that needs an ID. Never reuse the same ID value for multiple elements.

"

#### Example 7: Heading with unnecessary tabindex="0"

**User**: "Can you review this component for accessibility?"

```tsx
import React from "react";
import { LG, MD } from "@zendeskgarden/react-typography";

const HelpCenterArticle = ({ article }) => {
  return (
    <article>
      <LG tag="h2" tabIndex={0}>
        {article.title}
      </LG>
      <MD>{article.content}</MD>
    </article>
  );
};

export default HelpCenterArticle;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Unnecessary tabindex on heading** (WCAG 2.2 SC 2.1.1 Keyboard; WCAG 2.2 SC 2.4.3 Focus Order)
   - Headings are already fully accessible to screen readers without any tabindex attribute. Screen reader users navigate headings using dedicated keyboard shortcuts, not the Tab key:
     - **JAWS**: Press H to go to next heading, Shift+H for previous heading, or 1-6 to jump to specific heading levels
     - **NVDA**: Press H to go to next heading, Shift+H for previous heading, or 1-6 to jump to specific heading levels
     - **VoiceOver**: Press Control+Option+U to open the rotor, then use arrow keys to navigate to "Headings" list
   - Adding `tabIndex={0}` incorrectly places the heading in the sequential tab order, forcing keyboard users to tab through every heading on the page, which creates a frustrating and inefficient navigation experience.

   **Fix**: Remove the tabindex attribute entirely:

   ```tsx
   import React from "react";
   import { LG, MD } from "@zendeskgarden/react-typography";

   const HelpCenterArticle = ({ article }) => {
     return (
       <article>
         <LG tag="h2">{article.title}</LG>
         <MD>{article.content}</MD>
       </article>
     );
   };

   export default HelpCenterArticle;
   ```

   **Important**: This is a common misconception: developers sometimes believe that content must be focusable (via tabindex) to be accessible to screen readers. This is false. Screen readers can access all semantic HTML elements (headings, paragraphs, lists, etc.) without tabindex. Adding unnecessary tabindex values interferes with the way screen reader users navigate websites and violates the principle that the tab key should only move between interactive elements (links, buttons, form controls).

   **Reference**:

   **Common misconceptions about screen readers, by TetraLogical**: <https://tetralogical.com/blog/2025/10/14/common-misconceptions-about-screen-readers/> (see Misconception 7)

"

#### Example 8: Using tabindex="0" instead of tabindex="-1" on programmatically focused heading

**User**: "Can you review this multi-screen modal? When the user clicks 'Next', it switches to a different screen."

```tsx
import React, { forwardRef, useCallback, useMemo, useState } from "react";
import styled from "styled-components";
import { useId } from "@zendeskgarden/container-utilities";
import { focusStyles } from "@zendeskgarden/react-theming";
import { LG, MD, Span } from "@zendeskgarden/react-typography";
import { Modal } from "@zendeskgarden/react-modals";
import { Button } from "@zendeskgarden/react-buttons";
import { Progress } from "@zendeskgarden/react-loaders";

const FocusableHeading = styled(LG)`
  ${({ theme }) => focusStyles({ theme })}
`;

const Screen1 = forwardRef((props, ref) => {
  return (
    <div>
      <FocusableHeading tag="h3" tabIndex={0} ref={ref}>
        Make it look like you
      </FocusableHeading>
      <MD>Customize styling so it aligns with your brand</MD>
    </div>
  );
});

const Screen2 = forwardRef((props, ref) => {
  return (
    <div>
      <FocusableHeading tag="h3" tabIndex={0} ref={ref}>
        Start with a greeting
      </FocusableHeading>
      <MD>This is the first thing the customer will see</MD>
    </div>
  );
});

const Screen3 = forwardRef((props, ref) => {
  return (
    <div>
      <FocusableHeading tag="h3" tabIndex={0} ref={ref}>
        Let them know you're on it
      </FocusableHeading>
      <MD>
        This is the message they'll see while they wait for someone on your team
        to get back to them
      </MD>
    </div>
  );
});

const MultiScreenModal = () => {
  const [activeScreenIndex, setActiveScreenIndex] = useState<number>(0);
  const screens = [Screen1, Screen2, Screen3];
  const ActiveScreen = screens[activeScreenIndex];
  const progressId = useId();

  const screenProgress = useMemo(() => {
    return ((activeScreenIndex + 1) / screens.length) * 100;
  }, [activeScreenIndex]);

  const handleNext = () => {
    setActiveScreenIndex(activeScreenIndex + 1);
  };

  const headingRef = useCallback((node) => {
    node?.focus();
  }, []);

  return (
    <Modal>
      <Modal.Header>
        <Span tag="h2" hidden>
          Set up web widget
        </Span>
        <div>
          <MD id={progressId}>Customize</MD>
          <Progress aria-labelledby={progressId} value={screenProgress} />
        </div>
      </Modal.Header>
      <Modal.Body>
        <ActiveScreen ref={headingRef} />
      </Modal.Body>
      <Modal.Footer>
        {activeScreenIndex < screens.length - 1 && (
          <Button onClick={handleNext}>Next</Button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default MultiScreenModal;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Incorrect tabindex value on heading** (WCAG 2.2 SC 2.1.1 Keyboard; WCAG 2.2 SC 2.4.3 Focus Order)
   - This code is programmatically focusing the heading when screen content changes (via `headingRef`), which is great for screen reader users. However, the headings use `tabIndex={0}`, which is incorrect. When you need to programmatically focus a heading (via JavaScript's `.focus()` method), you should use `tabIndex={-1}` instead. The value `-1` makes the element focusable via JavaScript without adding it to the sequential tab order. Using `tabIndex={0}` incorrectly adds the heading to the tab order, meaning keyboard users will tab through it during normal navigation, which is not appropriate for headings.

   **Fix**: Change `tabIndex={0}` to `tabIndex={-1}`:

   ```tsx
   import React, { forwardRef, useCallback, useMemo, useState } from "react";
   import styled from "styled-components";
   import { useId } from "@zendeskgarden/container-utilities";
   import { focusStyles } from "@zendeskgarden/react-theming";
   import { LG, MD, Span } from "@zendeskgarden/react-typography";
   import { Modal } from "@zendeskgarden/react-modals";
   import { Button } from "@zendeskgarden/react-buttons";
   import { Progress } from "@zendeskgarden/react-loaders";

   const FocusableHeading = styled(LG)`
     ${({ theme }) => focusStyles({ theme })}
   `;

   const Screen1 = forwardRef((props, ref) => {
     return (
       <div>
         <FocusableHeading tag="h3" tabIndex={-1} ref={ref}>
           Make it look like you
         </FocusableHeading>
         <MD>Customize styling so it aligns with your brand</MD>
       </div>
     );
   });

   const Screen2 = forwardRef((props, ref) => {
     return (
       <div>
         <FocusableHeading tag="h3" tabIndex={-1} ref={ref}>
           Start with a greeting
         </FocusableHeading>
         <MD>This is the first thing the customer will see</MD>
       </div>
     );
   });

   const Screen3 = forwardRef((props, ref) => {
     return (
       <div>
         <FocusableHeading tag="h3" tabIndex={-1} ref={ref}>
           Let them know you're on it
         </FocusableHeading>
         <MD>
           This is the message they'll see while they wait for someone on your team
           to get back to them
         </MD>
       </div>
     );
   });

   const MultiScreenModal = () => {
     const [activeScreenIndex, setActiveScreenIndex] = useState<number>(0);
     const screens = [Screen1, Screen2, Screen3];
     const ActiveScreen = screens[activeScreenIndex];
     const progressId = useId();

     const screenProgress = useMemo(() => {
       return ((activeScreenIndex + 1) / screens.length) * 100;
     }, [activeScreenIndex]);

     const handleNext = () => {
       setActiveScreenIndex(activeScreenIndex + 1);
     };

     const headingRef = useCallback((node) => {
       node?.focus();
     }, []);

     return (
       <Modal>
         <Modal.Header>
           <Span tag="h2" hidden>
             Set up web widget
           </Span>
           <div>
             <MD id={progressId}>Customize</MD>
             <Progress aria-labelledby={progressId} value={screenProgress} />
           </div>
         </Modal.Header>
         <Modal.Body>
           <ActiveScreen ref={headingRef} />
         </Modal.Body>
         <Modal.Footer>
           {activeScreenIndex < screens.length - 1 && (
             <Button onClick={handleNext}>Next</Button>
           )}
         </Modal.Footer>
       </Modal>
     );
   };

   export default MultiScreenModal;
   ```

   **Important**: The distinction between `tabIndex={0}` and `tabIndex={-1}` is critical:
   - `tabIndex={-1}` = programmatically focusable only (via `.focus()`), not in tab order ✓
   - `tabIndex={0}` = programmatically focusable AND in sequential tab order ✗

   For focus management patterns (multi-screen modals, skip links, deep linking, scroll-to-section), you want to move focus programmatically without changing the normal tab order. This is why `tabIndex={-1}` is the correct choice for headings that need to receive focus. Additionally, use Garden's `focusStyles()` utility to ensure a visible focus indicator appears when the heading receives focus, which helps sighted keyboard users understand where focus moved.

   **Reference**:

   **Focusable UI Elements, by Eric Eggert**: <https://yatil.net/blog/focusable-ui-elements>

"

### Garden adoption opportunities

#### Example 9: Using native HTML headings instead of Garden typography components

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { useId } from "@zendeskgarden/container-utilities";
import { XL, LG } from "@zendeskgarden/react-typography";

const StyledH1 = styled.h1`
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: 400;
`;

const StyledH2 = styled.h2`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: 400;
`;

const StyledH3 = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: 700;
`;

const DashboardPage = () => {
  const recentHeadingId = useId();
  const openTicketsHeadingId = useId();
  const closedTicketsHeadingId = useId();
  const performanceHeadingId = useId();

  return (
    <div>
      <StyledH1>Dashboard</StyledH1>
      <section role="region" aria-labelledby={recentHeadingId}>
        <StyledH2 id={recentHeadingId}>Recent Tickets</StyledH2>
        <section role="region" aria-labelledby={openTicketsHeadingId}>
          <StyledH3 id={openTicketsHeadingId}>Open Tickets</StyledH3>
          <p>You have 5 open tickets</p>
        </section>
        <section role="region" aria-labelledby={closedTicketsHeadingId}>
          <StyledH3 id={closedTicketsHeadingId}>Closed Tickets</StyledH3>
          <p>You have resolved 23 tickets this month</p>
        </section>
      </section>
      <section role="region" aria-labelledby={performanceHeadingId}>
        <StyledH2 id={performanceHeadingId}>Team Performance</StyledH2>
        <p>Your team has resolved 150 tickets this week</p>
      </section>
    </div>
  );
};

export default DashboardPage;
```

**Your Response**:

"I've identified an opportunity to improve this code:

**Minor issue:**

1. **Not using Garden components**
   - The heading structure is semantically correct and accessible, but it uses native HTML elements instead of Garden typography components. Using Garden ensures visual consistency with the design system and makes it easier to maintain styling across the application.

   **Fix**: Replace HTML headings and styled-components with Garden Type scale components:

   ```tsx
   import React from "react";
   import { useId } from "@zendeskgarden/container-utilities";
   import { XL, LG, MD } from "@zendeskgarden/react-typography";

   const DashboardPage = () => {
     const recentHeadingId = useId();
     const openTicketsHeadingId = useId();
     const closedTicketsHeadingId = useId();
     const performanceHeadingId = useId();

     return (
       <div>
         <XL tag="h1">Dashboard</XL>
         <section role="region" aria-labelledby={recentHeadingId}>
           <LG tag="h2" id={recentHeadingId}>
             Recent Tickets
           </LG>
           <section role="region" aria-labelledby={openTicketsHeadingId}>
             <MD tag="h3" id={openTicketsHeadingId} isBold>
               Open Tickets
             </MD>
             <p>You have 5 open tickets</p>
           </section>
           <section role="region" aria-labelledby={closedTicketsHeadingId}>
             <MD tag="h3" id={closedTicketsHeadingId} isBold>
               Closed Tickets
             </MD>
             <p>You have resolved 23 tickets this month</p>
           </section>
         </section>
         <section role="region" aria-labelledby={performanceHeadingId}>
           <LG tag="h2" id={performanceHeadingId}>
             Team Performance
           </LG>
           <p>Your team has resolved 150 tickets this week</p>
         </section>
       </div>
     );
   };

   export default DashboardPage;
   ```

   **Important**: Using Garden typography components with the `tag` prop gives you the flexibility to decouple visual design from semantic meaning. For example, if your design calls for a smaller visual size for h3 elements, you can use `<SM tag="h3">` instead of `<MD tag="h3">`, while maintaining the correct semantic hierarchy.

"

## Related patterns

**Visually-hidden text**: Sections often need headings for screen reader navigation when the visual design doesn't show one. Read [visually-hidden-text.md](./visually-hidden-text.md) now for guidance on using `<Span hidden tag="h2">` (Garden v8.74+) or creating a custom `<VisuallyHidden>` component.
