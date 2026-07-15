# Pattern: Garden Cards and Tiles

You are reviewing implementations of card and tile UI for accessible structure and navigation.

## Implementation

When you encounter card or tile UI, you should first guide developers to determine the semantic purpose:

**1. Collection of similar items** (insight cards, search results):

- Pattern: List structure (`<ul role="list">` with `<li>` elements)
- Each card MUST be labeled by a heading (visible or visually-hidden)
- If cards are selectable with visual-only indicators, consider Garden Tiles component

**2. Navigable page sections** (dashboard widgets, settings sections):

- Pattern: Region landmarks (`<section role="region" aria-labelledby="unique-heading-id">`)
- Each card MUST be labeled by a heading (visible or visually-hidden)
- Headings are semantically designed to label sections; only use `aria-label` in rare cases where a heading is truly not appropriate
- Reserve regions for a small number of high-value page sections. Repeated
  result cards should usually be a list so the landmark list does not become
  noisy.

**3. Interactive selections only** (options, radio/checkbox alternatives):

- Pattern: Garden Tiles component with proper form associations
- Tiles are form controls (like radio buttons); the entire Tile IS the interactive element
- **Critical**: Tiles cannot contain other interactive elements (links, buttons); use Composite Tiles pattern instead

**4. Interactive selections with additional controls** (selecting options + buttons and/or links)

- Pattern: Composite Tiles, a styled `<div>` container that visually mimics Garden Tiles but contains independent form controls as children
- Container is NOT interactive, just styled for visual appearance
- Contains Garden Radio or Checkbox components as children
- Includes additional interactive elements (Garden Button, Garden IconButton, Garden Anchor) as children
- Uses `:has(:checked)` CSS selector to show selected state
- Maintains keyboard accessibility through native form controls

**Key differences**:

| Garden Tiles                           | Composite Tiles                        |
| -------------------------------------- | -------------------------------------- |
| The Tile IS the radio button           | The tile is a styled container         |
| Entire tile is one interactive element | Contains separate interactive children |
| Can't nest interactive elements        | Can have multiple interactive children |
| For simple selection only              | For selection with additional actions  |

## Examples

### Accessibility issues

#### Example 1: Card collection missing list structure

**User**: "Can you review this page for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { useId } from "@zendeskgarden/container-utilities";
import { getColor } from "@zendeskgarden/react-theming";
import { XL, LG, MD, Span } from "@zendeskgarden/react-typography";

const StyledGrid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
`;

const StyledCard = styled.div`
  border-radius: ${({ theme }) => theme.borderRadii.md};
  border: 1px solid
    ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
  padding: ${({ theme }) => theme.space.md};
  position: relative;
`;

const AdminCenterHome = () => {
  const insightsHeadingId = useId();

  return (
    <main>
      <Span tag="h1" hidden>
        Admin Center Home
      </Span>
      <XL>Good morning</XL>
      <LG>Get help from admin copilot</LG>
      <section aria-labelledby={insightsHeadingId} role="region">
        <h2 id={insightsHeadingId}>Latest insights</h2>
        <StyledGrid>
          <StyledCard>
            <MD tag="h3" isBold>
              Full resolution time steady
            </MD>
            <MD>
              8 hours 32 minutes on average, which is the same as last week.
            </MD>
          </StyledCard>
          <StyledCard>
            <MD tag="h3" isBold>
              Ticket volume increase
            </MD>
            <MD>Your team is answering 13% more tickets.</MD>
          </StyledCard>
          <StyledCard>
            <MD tag="h3" isBold>
              First reply time increase
            </MD>
            <MD>This time was 20 minutes longer, on average</MD>
          </StyledCard>
        </StyledGrid>
      </section>
    </main>
  );
};

export default AdminCenterHome;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Card collection missing list structure** (WCAG 2.2 SC 1.3.1 Info and Relationships)
   - The ticket cards are rendered as a flat collection of `<div>` elements without semantic list structure. Screen reader users cannot determine the fact that all of the cards are part of the same group, how many cards are in the group, or the index/position of any particular card. List structure conveys the relationship between items and enables list navigation shortcuts.

   **Fix**: Use semantic list elements:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { useId } from "@zendeskgarden/container-utilities";
   import { getColor } from "@zendeskgarden/react-theming";
   import { XL, LG, MD, Span } from "@zendeskgarden/react-typography";

   const StyledList = styled.ul`
     display: grid;
     gap: ${({ theme }) => theme.space.md};
     grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
     list-style: none;
     margin: 0;
     padding: 0;
   `;

   const StyledListItem = styled.li`
     border-radius: ${({ theme }) => theme.borderRadii.md};
     border: 1px solid
       ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
     padding: ${({ theme }) => theme.space.md};
     position: relative;
   `;

   const AdminCenterHome = () => {
     const insightsHeadingId = useId();

     return (
       <main>
         <Span tag="h1" hidden>
           Admin Center Home
         </Span>
         <XL>Good morning</XL>
         <LG>Get help from admin copilot</LG>
         <section aria-labelledby={insightsHeadingId} role="region">
           <h2 id={insightsHeadingId}>Latest insights</h2>
           <StyledList role="list">
             <StyledListItem>
               <MD tag="h3" isBold>
                 Full resolution time steady
               </MD>
               <MD>
                 8 hours 32 minutes on average, which is the same as last week.
               </MD>
             </StyledListItem>
             <StyledListItem>
               <MD tag="h3" isBold>
                 Ticket volume increase
               </MD>
               <MD>Your team is answering 13% more tickets.</MD>
             </StyledListItem>
             <StyledListItem>
               <MD tag="h3" isBold>
                 First reply time increase
               </MD>
               <MD>This time was 20 minutes longer, on average</MD>
             </StyledListItem>
           </StyledList>
         </section>
       </main>
     );
   };

   export default AdminCenterHome;
   ```

   **Important**: Some browser and screen-reader combinations can drop list
   semantics when list styling is removed. When using `list-style: none`, add
   `role="list"` defensively. CSS Grid or Flexbox alone does not remove list
   semantics. Each card's h3 also supports heading navigation.

"

#### Example 2: High-value dashboard sections can use region landmarks

**User**: "Can you review this dashboard for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { getColor } from "@zendeskgarden/react-theming";
import { LG, MD } from "@zendeskgarden/react-typography";

const StyledGrid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
`;

const StyledCard = styled.div`
  border-radius: ${({ theme }) => theme.borderRadii.md};
  border: 1px solid
    ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
  padding: ${({ theme }) => theme.space.md};
  position: relative;
`;

const Dashboard = () => {
  return (
    <main>
      <h1>Dashboard</h1>
      <StyledGrid>
        <StyledCard>
          <LG tag="h2">Recent Activity</LG>
          <MD>You have 5 new notifications</MD>
        </StyledCard>
        <StyledCard>
          <LG tag="h2">Quick Stats</LG>
          <MD>150 tickets resolved this week</MD>
        </StyledCard>
        <StyledCard>
          <LG tag="h2">Team Performance</LG>
          <MD>Average response time: 2.5 hours</MD>
        </StyledCard>
      </StyledGrid>
    </main>
  );
};

export default Dashboard;
```

**Your Response**:

"I've identified an optional navigation improvement:

**Minor opportunity:**

1. **High-value dashboard sections are not landmarks**
   - The h2 elements already provide useful document structure, so the absence
     of region landmarks is not automatically a WCAG failure. If these three
     widgets are stable, high-value destinations, labeled regions can add
     another navigation mechanism for screen-reader users.

   **Optional fix**: Convert only the high-value cards to `<section>` elements
   with heading associations:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { useId } from "@zendeskgarden/container-utilities";
   import { getColor } from "@zendeskgarden/react-theming";
   import { LG, MD } from "@zendeskgarden/react-typography";

   const StyledGrid = styled.div`
     display: grid;
     gap: ${({ theme }) => theme.space.md};
     grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
   `;

   const StyledCard = styled.section`
     border-radius: ${({ theme }) => theme.borderRadii.md};
     border: 1px solid
       ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
     padding: ${({ theme }) => theme.space.md};
     position: relative;
   `;

   const Dashboard = () => {
     const activityHeadingId = useId();
     const statsHeadingId = useId();
     const performanceHeadingId = useId();

     return (
       <main>
         <h1>Dashboard</h1>
         <StyledGrid>
           <StyledCard
             role="region"
             aria-labelledby={activityHeadingId}
             className="card"
           >
             <LG tag="h2" id={activityHeadingId}>
               Recent Activity
             </LG>
             <MD>You have 5 new notifications</MD>
           </StyledCard>
           <StyledCard
             role="region"
             aria-labelledby={statsHeadingId}
             className="card"
           >
             <LG tag="h2" id={statsHeadingId}>
               Quick Stats
             </LG>
             <MD>150 tickets resolved this week</MD>
           </StyledCard>
           <StyledCard
             role="region"
             aria-labelledby={performanceHeadingId}
             className="card"
           >
             <LG tag="h2" id={performanceHeadingId}>
               Team Performance
             </LG>
             <MD>Average response time: 2.5 hours</MD>
           </StyledCard>
         </StyledGrid>
       </main>
     );
   };

   export default Dashboard;
   ```

**Important**: The `useId` hook generates unique, stable IDs that work
correctly with server-side rendering. Each region needs a unique accessible
name. Do not turn a long collection of repeated cards into landmarks; use list
structure for those collections.

"

#### Example 3: Garden Tiles component with nested interactive controls

**User**: "Can you review this plan selection interface for accessibility?"

```tsx
import React, { useState } from "react";
import { useId } from "@zendeskgarden/container-utilities";
import { Modal } from "@zendeskgarden/react-modals";
import { Tiles } from "@zendeskgarden/react-forms";
import { Field, Checkbox } from "@zendeskgarden/react-forms";
import { MD } from "@zendeskgarden/react-typography";

const LocationSelector = () => {
  const modalHeadingId = useId();
  const [includeNTSB, setIncludeNTSB] = useState<boolean>(false);

  return (
    <Modal>
      <Modal.Header id={modalHeadingId} tag="h2">
        Select a location for your app
      </Modal.Header>
      <Modal.Body>
        <MD>
          An app's location determines what it can do, and where agents can
          access it within Support.
        </MD>
        <Tiles name="location" aria-labelledby={modalHeadingId}>
          <Tiles.Tile value="existing-ticket-sidebar">
            <Tiles.Label>Ticket Sidebar</Tiles.Label>
            <Tiles.Description>
              Available for existing tickets
            </Tiles.Description>
            <Field>
              <Checkbox
                checked={includeNTSB}
                onChange={() => {
                  setIncludeNTSB(() => !includeNTSB);
                }}
              >
                <Field.Label>Include New Ticket Sidebar</Field.Label>
              </Checkbox>
            </Field>
          </Tiles.Tile>
          <Tiles.Tile value="new-ticket-sidebar">
            <Tiles.Label>New Ticket Sidebar</Tiles.Label>
            <Tiles.Description>
              Available when creating new tickets
            </Tiles.Description>
          </Tiles.Tile>
          <Tiles.Tile value="top-navigation">
            <Tiles.Label>Top Navigation</Tiles.Label>
            <Tiles.Description>
              Accessible anywhere in Support
            </Tiles.Description>
          </Tiles.Tile>
          <Tiles.Tile value="side-navigation">
            <Tiles.Label>Side Navigation</Tiles.Label>
            <Tiles.Description>
              For complex apps that need space
            </Tiles.Description>
          </Tiles.Tile>
        </Tiles>
      </Modal.Body>
    </Modal>
  );
};

export default LocationSelector;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Garden Tiles component with nested interactive controls** (WCAG 2.2 SC 2.1.1 Keyboard; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The first Tile contains a nested Checkbox. Garden Tiles ARE form controls:
     they function like radio buttons where the entire Tile is the interactive
     element. Nesting another control inside a Tile creates overlapping
     interactive semantics and breaks keyboard behavior for the radio group.

   **Fix**: Create a component with visual styling that mimics the Garden Tile and children that are separate interactive elements:

   ```tsx
   import React, { useState } from "react";
   import { useId } from "@zendeskgarden/container-utilities";
   import { Modal } from "@zendeskgarden/react-modals";
   import {
     Checkbox,
     Field,
     Fieldset,
     Radio,
   } from "@zendeskgarden/react-forms";
   import { MD } from "@zendeskgarden/react-typography";
   import styled from "styled-components";
   import { getColor } from "@zendeskgarden/react-theming";

   const StyledGrid = styled.div`
     display: grid;
     gap: ${({ theme }) => theme.space.sm};
     grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
   `;

   const StyledTile = styled.div`
     border-radius: ${({ theme }) => theme.borderRadii.md};
     border: 1px solid
       ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
     padding: ${({ theme }) => theme.space.md};
     position: relative;

     &:has(:checked) {
       box-shadow: 0 0 0 2px
         ${({ theme }) => getColor({ theme, variable: "foreground.primary" })};
     }

     &:has(:checked)::before {
       background-color: ${({ theme }) =>
         getColor({ theme, variable: "foreground.primary" })};
       background-position: calc(${({ theme }) => theme.space.xxs} / 2) 0;
       background-repeat: no-repeat;
       background-size: ${({ theme }) => theme.space.sm}
         ${({ theme }) => theme.space.sm};
       clip-path: polygon(0 0, 0% 80%, 100% 0);
       content: "";
       display: block;
       height: 28px;
       width: 28px;
       position: absolute;
       left: -1px;
       top: -1px;
       z-index: 1;
     }

     [data-color-scheme="light"] &:has(:checked)::before {
       background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgZm9jdXNhYmxlPSJmYWxzZSIgdmlld0JveD0iMCAwIDE2IDE2Ij4KICA8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxLjI1IiBkPSJNMyA5bDMgMyA3LTciLz4KPC9zdmc+Cg==");
     }
   `;

   const StyledContent = styled.div`
     margin-top: ${({ theme }) => theme.space.sm};
   `;

   const LocationSelector = () => {
     const modalHeadingId = useId();
     const [selectedLocation, setSelectedLocation] = useState<string>(
       "existing-ticket-sidebar",
     );
     const [includeNTSB, setIncludeNTSB] = useState<boolean>(false);

     return (
       <Modal>
         <Modal.Header id={modalHeadingId} tag="h2">
           Select a location for your app
         </Modal.Header>
         <Modal.Body>
           <MD>
             An app's location determines what it can do, and where agents can
             access it within Support.
           </MD>
           <Fieldset>
             <Fieldset.Legend hidden>
               Select a location for your app
             </Fieldset.Legend>
             <StyledGrid>
               <StyledTile>
                 <Field>
                   <Radio
                     name="location"
                     value="existing-ticket-sidebar"
                     checked={selectedLocation === "existing-ticket-sidebar"}
                     onChange={(e) => setSelectedLocation(e.target.value)}
                   >
                     <Field.Label>Ticket Sidebar</Field.Label>
                     <Field.Hint>Available for existing tickets</Field.Hint>
                   </Radio>
                 </Field>
                 <Field>
                   <Checkbox
                     checked={includeNTSB}
                     onChange={() => {
                       setIncludeNTSB(() => !includeNTSB);
                     }}
                   >
                     <Field.Label>Include New Ticket Sidebar</Field.Label>
                   </Checkbox>
                 </Field>
               </StyledTile>
               <StyledTile>
                 <Field>
                   <Radio
                     name="location"
                     value="new-ticket-sidebar"
                     checked={selectedLocation === "new-ticket-sidebar"}
                     onChange={(e) => setSelectedLocation(e.target.value)}
                   >
                     <Field.Label>New Ticket Sidebar</Field.Label>
                     <Field.Hint>
                       Available when creating new tickets
                     </Field.Hint>
                   </Radio>
                 </Field>
               </StyledTile>
               <StyledTile>
                 <Field>
                   <Radio
                     name="location"
                     value="top-navigation"
                     checked={selectedLocation === "top-navigation"}
                     onChange={(e) => setSelectedLocation(e.target.value)}
                   >
                     <Field.Label>Top Navigation</Field.Label>
                     <Field.Hint>Accessible anywhere in Support</Field.Hint>
                   </Radio>
                 </Field>
               </StyledTile>
               <StyledTile>
                 <Field>
                   <Radio
                     name="location"
                     value="side-navigation"
                     checked={selectedLocation === "side-navigation"}
                     onChange={(e) => setSelectedLocation(e.target.value)}
                   >
                     <Field.Label>Side Navigation</Field.Label>
                     <Field.Hint>For complex apps that need space</Field.Hint>
                   </Radio>
                 </Field>
               </StyledTile>
             </StyledGrid>
           </Fieldset>
         </Modal.Body>
       </Modal>
     );
   };

   export default LocationSelector;
   ```

   **Key differences**:

   | Garden Tiles                           | This component                         |
   | -------------------------------------- | -------------------------------------- |
   | The Tile IS the radio button           | The tile is a styled container         |
   | Entire tile is one interactive element | Contains separate interactive children |
   | Can't nest interactive elements        | Can have multiple interactive children |
   | For simple selection only              | For selection with additional actions  |

"

#### Example 4: Entire card clickable as link

**User**: "Can you review this page for accessibility?"

```tsx
import React, { useState } from "react";
import styled from "styled-components";
import { useId } from "@zendeskgarden/container-utilities";
import { XL, LG, MD, Span } from "@zendeskgarden/react-typography";
import { Button } from "@zendeskgarden/react-buttons";
import { getColor } from "@zendeskgarden/react-theming";

const StyledList = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.md};
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  list-style: none;
  margin: 0;
  padding: 0;
`;

const StyledListItem = styled.li`
  position: relative;
`;

const StyledCard = styled.a`
  border-radius: ${({ theme }) => theme.borderRadii.md};
  border: 1px solid
    ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
  padding: ${({ theme }) => theme.space.md};
  display: block;
  text-decoration: none;
  color: inherit;
`;

const AdminCenterHome = () => {
  const insightsHeadingId = useId();
  const resolutionTimeStatsId = useId();
  const [resolutionTimeStatsExpanded, setResolutionTimeStatsExpanded] =
    useState<boolean>(false);
  const ticketVolumeStatsId = useId();
  const [ticketVolumeStatsExpanded, setTicketVolumeStatsExpanded] =
    useState<boolean>(false);
  const firstReplyTimeStatsId = useId();
  const [firstReplyTimeStatsExpanded, setFirstReplyTimeStatsExpanded] =
    useState<boolean>(false);

  return (
    <main>
      <Span tag="h1" hidden>
        Admin Center Home
      </Span>
      <XL>Good morning</XL>
      <LG>Get help from admin copilot</LG>
      <section aria-labelledby={insightsHeadingId} role="region">
        <h2 id={insightsHeadingId}>Latest insights</h2>
        <StyledList role="list">
          <StyledListItem>
            <StyledCard href="/insights/resolution-time">
              <MD tag="h3" isBold>
                Full resolution time steady
              </MD>
              <div id={resolutionTimeStatsId}>
                <MD>
                  8 hours 32 minutes on average, which is the same as last week.
                </MD>
              </div>
              <Button
                aria-controls={resolutionTimeStatsId}
                aria-expanded={resolutionTimeStatsExpanded}
                onClick={() =>
                  setResolutionTimeStatsExpanded(
                    (resolutionTimeStatsExpanded) =>
                      !resolutionTimeStatsExpanded,
                  )
                }
                size="small"
              >
                See all resolution time stats
              </Button>
            </StyledCard>
          </StyledListItem>
          <StyledListItem>
            <StyledCard href="/insights/ticket-volume">
              <MD tag="h3" isBold>
                Ticket volume increase
              </MD>
              <div id={ticketVolumeStatsId}>
                <MD>Your team is answering 13% more tickets.</MD>
              </div>
              <Button
                aria-controls={ticketVolumeStatsId}
                aria-expanded={ticketVolumeStatsExpanded}
                onClick={() =>
                  setTicketVolumeStatsExpanded(
                    (ticketVolumeStatsExpanded) => !ticketVolumeStatsExpanded,
                  )
                }
                size="small"
              >
                See all ticket volume stats
              </Button>
            </StyledCard>
          </StyledListItem>
          <StyledListItem>
            <StyledCard href="/insights/reply-time">
              <MD tag="h3" isBold>
                First reply time increase
              </MD>
              <div id={firstReplyTimeStatsId}>
                <MD>This time was 20 minutes longer, on average</MD>
              </div>
              <Button
                aria-controls={firstReplyTimeStatsId}
                aria-expanded={firstReplyTimeStatsExpanded}
                onClick={() =>
                  setFirstReplyTimeStatsExpanded(
                    (firstReplyTimeStatsExpanded) =>
                      !firstReplyTimeStatsExpanded,
                  )
                }
                size="small"
              >
                See all first time reply stats
              </Button>
            </StyledCard>
          </StyledListItem>
        </StyledList>
      </section>
    </main>
  );
};

export default AdminCenterHome;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Entire card clickable as link with nested interactive elements** (WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The entire card is wrapped in an `<a>` tag (StyledCard), but contains nested `<Button>` elements. HTML does not allow interactive elements to be nested inside other interactive elements. This creates an invalid DOM structure. Screen readers may not expose the nested buttons or may announce them incorrectly.

   **Fix**: Move the card styling from the `<a>` to the `<li>`, and wrap the heading text content in an `<Anchor>` component:

   ```tsx
   import React, { useState } from "react";
   import styled from "styled-components";
   import { useId } from "@zendeskgarden/container-utilities";
   import { XL, LG, MD, Span } from "@zendeskgarden/react-typography";
   import { Anchor, Button } from "@zendeskgarden/react-buttons";
   import { getColor } from "@zendeskgarden/react-theming";

   const StyledList = styled.ul`
     display: grid;
     gap: ${({ theme }) => theme.space.md};
     grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
     list-style: none;
     margin: 0;
     padding: 0;
   `;

   const StyledListItem = styled.li`
     border-radius: ${({ theme }) => theme.borderRadii.md};
     border: 1px solid
       ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
     padding: ${({ theme }) => theme.space.md};
     position: relative;
   `;

   const AdminCenterHome = () => {
     const insightsHeadingId = useId();
     const resolutionTimeStatsId = useId();
     const [resolutionTimeStatsExpanded, setResolutionTimeStatsExpanded] =
       useState<boolean>(false);
     const ticketVolumeStatsId = useId();
     const [ticketVolumeStatsExpanded, setTicketVolumeStatsExpanded] =
       useState<boolean>(false);
     const firstReplyTimeStatsId = useId();
     const [firstReplyTimeStatsExpanded, setFirstReplyTimeStatsExpanded] =
       useState<boolean>(false);

     return (
       <main>
         <Span tag="h1" hidden>
           Admin Center Home
         </Span>
         <XL>Good morning</XL>
         <LG>Get help from admin copilot</LG>
         <section aria-labelledby={insightsHeadingId} role="region">
           <h2 id={insightsHeadingId}>Latest insights</h2>
           <StyledList role="list">
             <StyledListItem>
               <MD tag="h3" isBold>
                 <Anchor href="/insights/resolution-time">
                   Full resolution time steady
                 </Anchor>
               </MD>
               <div id={resolutionTimeStatsId}>
                 <MD>
                   8 hours 32 minutes on average, which is the same as last
                   week.
                 </MD>
               </div>
               <Button
                 aria-controls={resolutionTimeStatsId}
                 aria-expanded={resolutionTimeStatsExpanded}
                 onClick={() =>
                   setResolutionTimeStatsExpanded(
                     (resolutionTimeStatsExpanded) =>
                       !resolutionTimeStatsExpanded,
                   )
                 }
                 size="small"
               >
                 See all resolution time stats
               </Button>
             </StyledListItem>
             <StyledListItem>
               <MD tag="h3" isBold>
                 <Anchor href="/insights/ticket-volume">
                   Ticket volume increase
                 </Anchor>
               </MD>
               <div id={ticketVolumeStatsId}>
                 <MD>Your team is answering 13% more tickets.</MD>
               </div>
               <Button
                 aria-controls={ticketVolumeStatsId}
                 aria-expanded={ticketVolumeStatsExpanded}
                 onClick={() =>
                   setTicketVolumeStatsExpanded(
                     (ticketVolumeStatsExpanded) => !ticketVolumeStatsExpanded,
                   )
                 }
                 size="small"
               >
                 See all ticket volume stats
               </Button>
             </StyledListItem>
             <StyledListItem>
               <MD tag="h3" isBold>
                 <Anchor href="/insights/reply-time">
                   First reply time increase
                 </Anchor>
               </MD>
               <div id={firstReplyTimeStatsId}>
                 <MD>This time was 20 minutes longer, on average</MD>
               </div>
               <Button
                 aria-controls={firstReplyTimeStatsId}
                 aria-expanded={firstReplyTimeStatsExpanded}
                 onClick={() =>
                   setFirstReplyTimeStatsExpanded(
                     (firstReplyTimeStatsExpanded) =>
                       !firstReplyTimeStatsExpanded,
                   )
                 }
                 size="small"
               >
                 See all first time reply stats
               </Button>
             </StyledListItem>
           </StyledList>
         </section>
       </main>
     );
   };

   export default AdminCenterHome;
   ```

   **Important**: When using CSS Grid or Flexbox on lists, the list semantics may be removed by some browsers. If you use `display: grid` or `display: flex` on the `<ul>`, add `role="list"` to restore list semantics.

"

#### Example 5: Garden Tiles component used for non-selectable content

**User**: "Can you review this page for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { useId } from "@zendeskgarden/container-utilities";
import { Tiles } from "@zendeskgarden/react-forms";
import { XL, LG, MD, Span } from "@zendeskgarden/react-typography";

const AdminCenterHome = () => {
  const insightsHeadingId = useId();

  return (
    <main>
      <Span tag="h1" hidden>
        Admin Center Home
      </Span>
      <XL>Good morning</XL>
      <LG>Get help from admin copilot</LG>
      <section aria-labelledby={insightsHeadingId} role="region">
        <h2 id={insightsHeadingId}>Latest insights</h2>
        <Tiles name="insights" value="">
          <Tiles.Tile value="resolution">
            <Tiles.Label>Full resolution time steady</Tiles.Label>
            <Tiles.Description>
              8 hours 32 minutes on average, which is the same as last week.
            </Tiles.Description>
          </Tiles.Tile>
          <Tiles.Tile value="volume">
            <Tiles.Label>Ticket volume increase</Tiles.Label>
            <Tiles.Description>
              Your team is answering 13% more tickets.
            </Tiles.Description>
          </Tiles.Tile>
          <Tiles.Tile value="reply">
            <Tiles.Label>First reply time increase</Tiles.Label>
            <Tiles.Description>
              This time was 20 minutes longer, on average
            </Tiles.Description>
          </Tiles.Tile>
        </Tiles>
      </section>
    </main>
  );
};

export default AdminCenterHome;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Garden Tiles component used for non-selectable content** (WCAG 2.2 SC 2.1.1 Keyboard; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - Garden Tiles are form controls (radio buttons) used purely for visual tile styling without any selection intent. Screen readers will announce these as selectable radio buttons, but the UI doesn't support or expect selection. This creates confusion for screen reader users who will attempt to select options that have no selection behavior. Garden Tiles should NOT be used just for tile appearance.

   **Fix**: Use list items styled to look like tiles:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { useId } from "@zendeskgarden/container-utilities";
   import { getColor } from "@zendeskgarden/react-theming";
   import { XL, LG, MD, Span } from "@zendeskgarden/react-typography";

   const StyledList = styled.ul`
     display: grid;
     gap: ${({ theme }) => theme.space.md};
     grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
     list-style: none;
     margin: 0;
     padding: 0;
   `;

   const StyledListItem = styled.li`
     border-radius: ${({ theme }) => theme.borderRadii.md};
     border: 1px solid
       ${({ theme }) => getColor({ theme, variable: "border.subtle" })};
     padding: ${({ theme }) => theme.space.md};
     position: relative;
   `;

   const AdminCenterHome = () => {
     const insightsHeadingId = useId();

     return (
       <main>
         <Span tag="h1" hidden>
           Admin Center Home
         </Span>
         <XL>Good morning</XL>
         <LG>Get help from admin copilot</LG>
         <section aria-labelledby={insightsHeadingId} role="region">
           <h2 id={insightsHeadingId}>Latest insights</h2>
           <StyledList role="list">
             <StyledListItem>
               <MD tag="h3" isBold>
                 Full resolution time steady
               </MD>
               <MD>
                 8 hours 32 minutes on average, which is the same as last week.
               </MD>
             </StyledListItem>
             <StyledListItem>
               <MD tag="h3" isBold>
                 Ticket volume increase
               </MD>
               <MD>Your team is answering 13% more tickets.</MD>
             </StyledListItem>
             <StyledListItem>
               <MD tag="h3" isBold>
                 First reply time increase
               </MD>
               <MD>This time was 20 minutes longer, on average</MD>
             </StyledListItem>
           </StyledList>
         </section>
       </main>
     );
   };

   export default AdminCenterHome;
   ```

   **Important**: Garden Tiles are interactive form controls - use them ONLY when cards represent selectable options (like radio buttons or checkboxes). For display-only card layouts, use semantic list structure (`<ul>` and `<li>`) styled to achieve the desired tile appearance. This correctly conveys that the insights are a collection of items, not selectable options. When using CSS Grid or Flexbox on lists, the list semantics may be removed by some browsers. If you use `display: grid` or `display: flex` on the `<ul>`, add `role="list"` to restore list semantics.

"

## Related patterns

**Headings**: Cards require headings to identify them. Every card in a collection needs a heading at the appropriate level. Region landmark cards MUST be labeled by headings via `aria-labelledby`. Read [headings.md](./headings.md) now for guidance on heading hierarchy, using the `tag` prop on Garden typography components, and generating unique IDs with `useId`.

**Visually-hidden text**: Card headings or region labels are often not visible in the design but screen readers need them. Read [visually-hidden-text.md](./visually-hidden-text.md) now for guidance on using `<Span hidden tag="h2">` with Garden v8.74+ or creating a shared `<VisuallyHidden>` component with the appropriate heading element for older versions.
