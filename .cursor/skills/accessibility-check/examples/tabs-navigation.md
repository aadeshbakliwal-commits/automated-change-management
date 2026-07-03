# Pattern: Tabs Navigation

You are reviewing instances where navigation links are styled to look like tabs —NOT semantic ARIA tabs for content switching.

## Implementation

When you encounter tab-styled navigation between pages, you should recommend:

- **DO NOT use Garden's `<Tabs>` component** — that implements the ARIA tabs pattern for content switching, not navigation
- Use a `<nav>` element with `<Anchor>` components styled to look like tabs
- Add an `aria-label` to the `<nav>` to describe the navigation region
- Include `aria-current="page"` on the current page's link
- Style the anchors with CSS to achieve the tab appearance (borders, hover effects, selected state)
- Use Garden's `focusStyles` utility to ensure focus indicators remain visible and consistent with the design system (see [focusStyles documentation](https://garden.zendesk.com/components/utilities#focusstyles))

## Examples

### Accessibility issues

#### Example 1: Tabs component used for navigation

**User**: "Can you review this tabs navigation implementation?"

```tsx
import React from "react";
import { selectAllTabs } from "Toolbar/Tabs/reducers/tabs/selectors";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Tabs } from "@zendeskgarden/react-tabs";

const SupportTabs = () => {
  const allTabs = useSelector(selectAllTabs);
  const navigate = useNavigate({ from: "/agent" });
  const currentTab = useRouterState({ select: (state) => state.location });

  const handleTabChange = (selectedItem) => {
    navigate({ to: selectedItem });
  };

  return (
    <Tabs selectedItem={currentTab} onChange={handleTabChange}>
      <Tabs.TabList>
        {allTabs.map((tab, index) => (
          <Tabs.Tab key={`${tab.url}-${index}`} item={tab.url}>
            {tab.name}
          </Tabs.Tab>
        ))}
      </Tabs.TabList>
    </Tabs>
  );
};

export default SupportTabs;
```

**Your Response**:

"I've identified a critical accessibility issue with this code:

**Critical issue:**

1.  **ARIA tabs pattern used for navigation** (WCAG 2.2 SC 1.3.1 Info and Relationships; WCAG 2.2 SC 4.1.2 Name, Role, Value)
    - The Garden `<Tabs>` component implements the WAI-ARIA Tabs pattern with `role="tablist"`, `role="tab"`, and `role="tabpanel"`. This pattern is designed for switching between content panels on the same page, not for navigating between pages.
    - **Why this distinction matters:** The ARIA tabs pattern creates specific expectations for assistive technology users:
      - **Wrong affordance**: Screen reader users expect tabs to show/hide content on the same page, not navigate away
      - **Misleading announcements**: Tabs are announced as "tab 1 of 3" suggesting content switching, and screen readers don't announce page navigation properly because tabs aren't supposed to navigate
      - **Browser behavior mismatch**: Navigation creates browser history entries, but the ARIA tabs pattern doesn't communicate this to users
      - **Broken semantic structure**: The expected content panels (role='tabpanel') immediately following the tablist don't exist, breaking the pattern's semantic contract

    **Fix**: Style a `<nav>` element with `<Anchor>` components to appear like tabs:

    ```tsx
    import React from "react";
    import styled from "styled-components";
    import { getColor } from "@zendeskgarden/react-theming";
    import { Anchor } from "@zendeskgarden/react-buttons";
    import { useSelector } from "state/hooks";
    import { selectAllTabs } from "Toolbar/Tabs/reducers/tabs/selectors";
    import { useNavigate, useRouterState } from "@tanstack/react-router";
    import { translate as t } from "utils/i18n";

    const StyledNavList = styled.ul`
      display: flex;
      list-style: none;
      margin: 0;
      padding: 0;
    `;

    const StyledNavListItem = styled.li`
      flex: none;
    `;

    const StyledNavAnchor = styled(Anchor)`
      background: ${({ theme }) =>
        getColor({ theme, variable: "background.subtle" })};
      border: 1px solid
        ${({ theme }) => getColor({ theme, variable: "border.emphasis" })};
      border-radius: ${({ theme }) => theme.borderRadii.md};
      color: ${({ theme }) =>
        getColor({ theme, variable: "foreground.default" })};
      display: block;
      text-decoration: none;
    `;

    const SupportTabs = () => {
      const allTabs = useSelector(selectAllTabs);
      const navigate = useNavigate({ from: "/agent" });
      const currentTab = useRouterState({ select: (state) => state.location });

      const handleRouting = (event) => {
        event.preventDefault();
        navigate({ to: event.currentTarget.href });
      };

      return (
        <nav aria-label={t("txt.navigation.tabs")}>
          <StyledNavList>
            {allTabs.map((tab, index) => (
              <StyledNavListItem key={`${tab.url}-${index}`}>
                <StyledNavAnchor
                  href={tab.url}
                  aria-current={currentTab === tab.url ? "page" : undefined}
                  onClick={handleRouting}
                >
                  {tab.name}
                </StyledNavAnchor>
              </StyledNavListItem>
            ))}
          </StyledNavList>
        </nav>
      );
    };

    export default SupportTabs;
    ```

    Translation key:

    ```yml
    - translation:
        key: "txt.navigation.tabs"
        title: "[A11Y] Visually-hidden label for Support tabs navigation"
        value: "Active workspaces"
    ```

"

#### Example 2: Styled links with onClick but missing href

**User**: "I'm using styled anchors for tab navigation, but handling navigation with onClick. Is this accessible?"

```tsx
import React from "react";
import styled from "styled-components";
import { getColor } from "@zendeskgarden/react-theming";
import { Anchor } from "@zendeskgarden/react-buttons";
import { useSelector } from "state/hooks";
import { selectAllTabs } from "Toolbar/Tabs/reducers/tabs/selectors";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { translate as t } from "utils/i18n";

const StyledNavList = styled.ul`
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
`;

const StyledNavListItem = styled.li`
  flex: none;
`;

const StyledNavAnchor = styled(Anchor)`
  background: ${({ theme }) =>
    getColor({ theme, variable: "background.subtle" })};
  border: 1px solid
    ${({ theme }) => getColor({ theme, variable: "border.emphasis" })};
  border-radius: ${({ theme }) => theme.borderRadii.md};
  color: ${({ theme }) => getColor({ theme, variable: "foreground.default" })};
  display: block;
  text-decoration: none;
`;

const SupportTabs = () => {
  const allTabs = useSelector(selectAllTabs);
  const navigate = useNavigate({ from: "/agent" });
  const currentTab = useRouterState({ select: (state) => state.location });

  const handleRouting = (url) => {
    navigate({ to: url });
  };

  return (
    <nav aria-label={t("txt.navigation.tabs")}>
      <StyledNavList>
        {allTabs.map((tab, index) => (
          <StyledNavListItem key={`${tab.url}-${index}`}>
            <StyledNavAnchor
              aria-current={currentTab === tab.url ? "page" : undefined}
              onClick={() => handleRouting(tab.url)}
            >
              {tab.name}
            </StyledNavAnchor>
          </StyledNavListItem>
        ))}
      </StyledNavList>
    </nav>
  );
};

export default SupportTabs;
```

**Your Response**:

"I've identified critical accessibility issues with this code:

**Critical issues:**

1. **Links are not keyboard accessible and not recognized as links** (WCAG 2.2 SC 1.3.1 Info and Relationships; WCAG 2.2 SC 2.1.1 Keyboard)
   - `<a>` elements without `href` attributes are **not recognized by screen readers as semantic links** —they're announced as plain text, not as interactive navigation elements
   - These elements are **not included in the tab order** and are completely unreachable by keyboard
   - The onClick handler only works for mouse/pointer users, excluding keyboard-only users entirely
   - Screen reader users can't use their link navigation shortcuts (NVDA Insert+F7, JAWS Insert+F7, VoiceOver Links rotor menu) to list these navigation options
   - Real links with `href` can be opened in new tabs with Ctrl+Click (Cmd+Click on Mac)

2. **No URLs exposed** (WCAG 2.2 SC 2.4.4 Link Purpose in Context)
   - Because these anchors lack `href` attributes, screen reader users can't inspect where the link goes before clicking
   - Right-click "Copy link" doesn't work
   - Browser's link preview (status bar) doesn't show the destination

   **Fix**: Add `href` attribute to each anchor:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { getColor } from "@zendeskgarden/react-theming";
   import { Anchor } from "@zendeskgarden/react-buttons";
   import { useSelector } from "state/hooks";
   import { selectAllTabs } from "Toolbar/Tabs/reducers/tabs/selectors";
   import { useNavigate, useRouterState } from "@tanstack/react-router";
   import { translate as t } from "utils/i18n";

   const StyledNavList = styled.ul`
     display: flex;
     list-style: none;
     margin: 0;
     padding: 0;
   `;

   const StyledNavListItem = styled.li`
     flex: none;
   `;

   const StyledNavAnchor = styled(Anchor)`
     background: ${({ theme }) =>
       getColor({ theme, variable: "background.subtle" })};
     border: 1px solid
       ${({ theme }) => getColor({ theme, variable: "border.emphasis" })};
     border-radius: ${({ theme }) => theme.borderRadii.md};
     color: ${({ theme }) =>
       getColor({ theme, variable: "foreground.default" })};
     display: block;
     text-decoration: none;
   `;

   const SupportTabs = () => {
     const allTabs = useSelector(selectAllTabs);
     const navigate = useNavigate({ from: "/agent" });
     const currentTab = useRouterState({ select: (state) => state.location });

     const handleRouting = (event) => {
       event.preventDefault();
       navigate({ to: event.currentTarget.href });
     };

     return (
       <nav aria-label={t("txt.navigation.tabs")}>
         <StyledNavList>
           {allTabs.map((tab, index) => (
             <StyledNavListItem key={`${tab.url}-${index}`}>
               <StyledNavAnchor
                 href={tab.url}
                 aria-current={currentTab === tab.url ? "page" : undefined}
                 onClick={handleRouting}
               >
                 {tab.name}
               </StyledNavAnchor>
             </StyledNavListItem>
           ))}
         </StyledNavList>
       </nav>
     );
   };

   export default SupportTabs;
   ```

   Translation key:

   ```yml
   - translation:
       key: "txt.navigation.tabs"
       title: "[A11Y] Visually-hidden label for Support tabs navigation"
       value: "Active workspaces"
   ```

"

#### Example 3: Missing aria-current on current page link

**User**: "I've implemented the styled nav pattern with proper hrefs, but I'm using a CSS class for the active state. Is this accessible?"

```tsx
import React from "react";
import styled from "styled-components";
import { getColor } from "@zendeskgarden/react-theming";
import { Anchor } from "@zendeskgarden/react-buttons";
import { useSelector } from "state/hooks";
import { selectAllTabs } from "Toolbar/Tabs/reducers/tabs/selectors";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { translate as t } from "utils/i18n";

const StyledNavList = styled.ul`
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
`;

const StyledNavListItem = styled.li`
  flex: none;
`;

const StyledNavAnchor = styled(Anchor)`
  background: ${({ theme }) =>
    getColor({ theme, variable: "background.subtle" })};
  border: 1px solid
    ${({ theme }) => getColor({ theme, variable: "border.emphasis" })};
  border-radius: ${({ theme }) => theme.borderRadii.md};
  color: ${({ theme }) => getColor({ theme, variable: "foreground.default" })};
  display: block;
  text-decoration: none;

  &.active {
    background: ${({ theme }) =>
      getColor({ theme, variable: "background.primaryEmphasis" })};
    color: ${({ theme }) =>
      getColor({ theme, variable: "foreground.onEmphasis" })};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
  }
`;

const SupportTabs = () => {
  const allTabs = useSelector(selectAllTabs);
  const navigate = useNavigate({ from: "/agent" });
  const currentTab = useRouterState({ select: (state) => state.location });

  const handleRouting = (event) => {
    event.preventDefault();
    navigate({ to: event.currentTarget.href });
  };

  return (
    <nav aria-label={t("txt.navigation.tabs")}>
      <StyledNavList>
        {allTabs.map((tab, index) => (
          <StyledNavListItem key={`${tab.url}-${index}`}>
            <StyledNavAnchor
              href={tab.url}
              className={currentTab === tab.url ? "active" : ""}
              onClick={handleRouting}
            >
              {tab.name}
            </StyledNavAnchor>
          </StyledNavListItem>
        ))}
      </StyledNavList>
    </nav>
  );
};

export default SupportTabs;
```

**Your Response**:

"I've identified a critical accessibility issue with this code:

**Critical issue:**

1. **Current page not marked for screen readers** (WCAG 2.2 SC 1.3.1 Info and Relationships; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The current page is indicated visually via the `active` class, but screen reader users don't receive this information
   - Screen readers announce all links identically, with no indication which page is currently active

   **Fix**: Add `aria-current="page"` to the link matching the current page, and style based on that attribute instead of a separate class:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { getColor } from "@zendeskgarden/react-theming";
   import { Anchor } from "@zendeskgarden/react-buttons";
   import { useSelector } from "state/hooks";
   import { selectAllTabs } from "Toolbar/Tabs/reducers/tabs/selectors";
   import { useNavigate, useRouterState } from "@tanstack/react-router";
   import { translate as t } from "utils/i18n";

   const StyledNavList = styled.ul`
     display: flex;
     list-style: none;
     margin: 0;
     padding: 0;
   `;

   const StyledNavListItem = styled.li`
     flex: none;
   `;

   const StyledNavAnchor = styled(Anchor)`
     background: ${({ theme }) =>
       getColor({ theme, variable: "background.subtle" })};
     border: 1px solid
       ${({ theme }) => getColor({ theme, variable: "border.emphasis" })};
     border-radius: ${({ theme }) => theme.borderRadii.md};
     color: ${({ theme }) =>
       getColor({ theme, variable: "foreground.default" })};
     display: block;
     text-decoration: none;

     &[aria-current="page"] {
       background: ${({ theme }) =>
         getColor({ theme, variable: "foreground.default" })};
       color: ${({ theme }) =>
         getColor({ theme, variable: "foreground.onEmphasis" })};
       font-weight: ${({ theme }) => theme.fontWeights.semibold};
     }
   `;

   const SupportTabs = () => {
     const allTabs = useSelector(selectAllTabs);
     const navigate = useNavigate({ from: "/agent" });
     const currentTab = useRouterState({ select: (state) => state.location });

     const handleRouting = (event) => {
       event.preventDefault();
       navigate({ to: event.currentTarget.href });
     };

     return (
       <nav aria-label={t("txt.navigation.tabs")}>
         <StyledNavList>
           {allTabs.map((tab, index) => (
             <StyledNavListItem key={`${tab.url}-${index}`}>
               <StyledNavAnchor
                 href={tab.url}
                 aria-current={currentTab === tab.url ? "page" : undefined}
                 onClick={handleRouting}
               >
                 {tab.name}
               </StyledNavAnchor>
             </StyledNavListItem>
           ))}
         </StyledNavList>
       </nav>
     );
   };

   export default SupportTabs;
   ```

   Translation key:

   ```yml
   - translation:
       key: "txt.navigation.tabs"
       title: "[A11Y] Visually-hidden label for Support tabs navigation"
       value: "Active workspaces"
   ```

"
