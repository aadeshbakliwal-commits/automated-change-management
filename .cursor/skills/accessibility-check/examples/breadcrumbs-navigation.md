# Pattern: Garden Breadcrumbs

You are reviewing instances of the Garden `<Breadcrumb>` component for accessibility.

## Implementation

When you encounter breadcrumbs for hierarchical navigation, you should recommend:

- Use `<Breadcrumb>` to show where the user is in nested navigation and provide quick navigation to ancestor pages
- `<Breadcrumb>` includes a `<nav>` element
- Always override the default English label (`aria-label="Breadcrumbs"`) with the `aria-label` prop and a translated string
- Use `<Anchor>` for links; the last item (current page) must also be a link with `aria-current="page"`

## Examples

### Accessibility issues

#### Example 1: Breadcrumb component with current page as non-interactive span

**User**: "Can you review this breadcrumbs implementation?"

```tsx
import React from "react";
import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
import { Anchor } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { translate as t } from "utils/i18n";

const CreateIntentPage = () => {
  return (
    <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
      <Span>{t("txt.navigation.category.ai")}</Span>
      <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
      <Anchor href="/ai/intelligent-triage/intent/">
        {t("txt.page.intent.title")}
      </Anchor>
      <Span>{t("txt.page.create_intent.title")}</Span>
    </Breadcrumb>
  );
};

export default CreateIntentPage;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Current page not discoverable by screen reader users navigating by links** (WCAG 2.2 SC 4.1.1 Name, Role, Value; WCAG 2.2 SC 2.4.8 Location)
   - The current page "Create custom intent" is implemented as a Garden `<Span>` instead of a link. Screen reader users often navigate breadcrumbs by pressing the Tab key or using link navigation shortcuts to jump between links. When the current page is not a link, screen reader users cannot discover it through link navigation and may not realize they're on the "Create custom intent" page.

   **Fix**: Make the current page a link, using the Garden `<Anchor>` component, and add `aria-current="page"`:

   ```tsx
   import React from "react";
   import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
   import { Anchor } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const CreateIntentPage = () => {
     return (
       <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
         <Span>{t("txt.navigation.category.ai")}</Span>
         <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
         <Anchor href="/ai/intelligent-triage/intent/">
           {t("txt.page.intent.title")}
         </Anchor>
         <Anchor
           href="/ai/intelligent-triage/intent/add_custom_intent"
           aria-current="page"
         >
           {t("txt.page.create_intent.title")}
         </Anchor>
       </Breadcrumb>
     );
   };

   export default CreateIntentPage;
   ```

"

#### Example 2: Breadcrumb component with current page as non-functional link

**User**: "I made the current page a link to prevent a reload when clicked. Can you review this?"

```tsx
import React from "react";
import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
import { Anchor } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { translate as t } from "utils/i18n";

const CreateIntentPage = () => {
  return (
    <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
      <Span>{t("txt.navigation.category.ai")}</Span>
      <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
      <Anchor href="/ai/intelligent-triage/intent/">
        {t("txt.page.intent.title")}
      </Anchor>
      <Anchor
        href="/ai/intelligent-triage/intent/add_custom_intent"
        aria-current="page"
        onClick={(e) => e.preventDefault()}
      >
        {t("txt.page.create_intent.title")}
      </Anchor>
    </Breadcrumb>
  );
};

export default CreateIntentPage;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Non-functional link violates user expectations** (WCAG 2.2 SC 4.1.1 Name, Role, Value)
   - The current page "Create custom intent" uses `href` with `onClick={e => e.preventDefault()}` to prevent navigation. While this technically creates a focusable link element with `aria-current="page"`, it violates the fundamental contract of what a link is: a navigation element that goes somewhere. When a screen reader announces "Create custom intent, current page, link," users expect that activating it will do something meaningful. A link that does nothing when clicked is confusing and violates semantic correctness.

   **Fix**: Allow the link to respond like usual to user interaction:

   ```tsx
   import React from "react";
   import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
   import { Anchor } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const CreateIntentPage = () => {
     return (
       <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
         <Span>{t("txt.navigation.category.ai")}</Span>
         <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
         <Anchor href="/ai/intelligent-triage/intent/">
           {t("txt.page.intent.title")}
         </Anchor>
         <Anchor
           href="/ai/intelligent-triage/intent/add_custom_intent"
           aria-current="page"
         >
           {t("txt.page.create_intent.title")}
         </Anchor>
       </Breadcrumb>
     );
   };

   export default CreateIntentPage;
   ```

"

#### Example 3: Breadcrumb component without aria-label, relies on English default

**User**: "Can you review this breadcrumb navigation for accessibility?"

```tsx
import React from "react";
import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
import { Anchor } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { translate as t } from "utils/i18n";

const CreateIntentPage = () => {
  return (
    <Breadcrumb>
      <Span>{t("txt.navigation.category.ai")}</Span>
      <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
      <Anchor href="/ai/intelligent-triage/intent/">
        {t("txt.page.intent.title")}
      </Anchor>
      <Anchor
        href="/ai/intelligent-triage/intent/add_custom_intent"
        aria-current="page"
      >
        {t("txt.page.create_intent.title")}
      </Anchor>
    </Breadcrumb>
  );
};

export default CreateIntentPage;
```

Translation keys:

```yml
- translation:
    key: "txt.navigation.category.ai"
    title: "Label for the AI web page category"
    value: "AI"
- translation:
    key: "txt.navigation.category.intelligent_triage"
    title: "Label for the intelligent triage web page category"
    value: "Intelligent triage"
- translation:
    key: "txt.page.intent.title"
    title: "Label for the intelligent triage web page"
    value: "Intent"
- translation:
    key: "txt.page.create_intent.title"
    title: "Label for the intelligent triage web page"
    value: "Create custom intent"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Navigation landmark label not translated** (WCAG 2.2 SC 3.1.2 Language of Parts)
   - The `<Breadcrumb>` component uses Garden's `useText` utility to provide a default English label ("Breadcrumbs") for the navigation landmark. The label is NOT translated; screen readers will announce "Breadcrumbs" in English even when the application is in a different locale.

   **Fix**: Add the `aria-label` prop with a translated string:

   ```tsx
   import React from "react";
   import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
   import { Anchor } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const CreateIntentPage = () => {
     return (
       <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
         <Span>{t("txt.navigation.category.ai")}</Span>
         <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
         <Anchor href="/ai/intelligent-triage/intent/">
           {t("txt.page.intent.title")}
         </Anchor>
         <Anchor
           href="/ai/intelligent-triage/intent/add_custom_intent"
           aria-current="page"
         >
           {t("txt.page.create_intent.title")}
         </Anchor>
       </Breadcrumb>
     );
   };

   export default CreateIntentPage;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.navigation.breadcrumbs"
       title: "[A11Y] Label for breadcrumbs navigation landmark"
       value: "Breadcrumbs"
   - translation:
       key: "txt.navigation.category.ai"
       title: "Label for the AI web page category"
       value: "AI"
   - translation:
       key: "txt.navigation.category.intelligent_triage"
       title: "Label for the intelligent triage web page category"
       value: "Intelligent triage"
   - translation:
       key: "txt.page.intent.title"
       title: "Label for the intelligent triage web page"
       value: "Intent"
   - translation:
       key: "txt.page.create_intent.title"
       title: "Label for the intelligent triage web page"
       value: "Create custom intent"
   ```

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

"

#### Example 4: Redundant "navigation" in breadcrumbs aria-label

**User**: "Can you review my breadcrumb navigation for accessibility?"

```tsx
import React from "react";
import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
import { Anchor } from "@zendeskgarden/react-buttons";
import { Span } from "@zendeskgarden/react-typography";
import { translate as t } from "utils/i18n";

const CreateIntentPage = () => {
  return (
    <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
      <Span>{t("txt.navigation.category.ai")}</Span>
      <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
      <Anchor href="/ai/intelligent-triage/intent/">
        {t("txt.page.intent.title")}
      </Anchor>
      <Anchor
        href="/ai/intelligent-triage/intent/add_custom_intent"
        aria-current="page"
      >
        {t("txt.page.create_intent.title")}
      </Anchor>
    </Breadcrumb>
  );
};

export default CreateIntentPage;
```

Translation key (incorrect):

```yml
- translation:
    key: "txt.navigation.breadcrumbs"
    title: "[A11Y] Label for breadcrumb navigation landmark"
    value: "Breadcrumbs navigation"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Redundant "navigation" in navigation landmark label** (WCAG 2.2 SC SC 2.4.6 Headings and Labels)
   - The breadcrumb navigation landmark has a label that includes the word "navigation" ("Breadcrumbs navigation"). This causes screen readers to announce "Breadcrumbs navigation, navigation" —the word "navigation" is said twice. Screen readers automatically announce the role of elements, so including "navigation" in the label creates unnecessary verbosity and confusion for screen reader users.

   **Fix**: Remove "navigation" from the label:

   ```yml
   - translation:
       key: "txt.navigation.breadcrumbs"
       title: "[A11Y] Label for breadcrumbs navigation landmark"
       value: "Breadcrumbs"
   ```

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

"

#### Example 5: Breadcrumb component with link text truncation

**User**: "I implemented this breadcrumb navigation with truncation for long page titles. Can you review it?"

```tsx
import React from "react";
import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
import { Anchor } from "@zendeskgarden/react-buttons";
import { Ellipsis, Span } from "@zendeskgarden/react-typography";
import { translate as t } from "utils/i18n";

const CreateIntegrationPage = () => {
  return (
    <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
      <Span>{t("txt.navigation.category.apps")}</Span>
      <Span>{t("txt.navigation.category.integrations")}</Span>
      <Anchor href="/apps-integrations/integrations/conversations-integrations/">
        <Ellipsis>{t("txt.page.conversations_integrations.title")}</Ellipsis>
      </Anchor>
      <Anchor
        href="/apps-integrations/integrations/conversations-integrations/new"
        aria-current="page"
      >
        {t("txt.page.create_conversations_integrations.title")}
      </Anchor>
    </Breadcrumb>
  );
};

export default CreateIntegrationPage;
```

Translation keys:

```yml
- translation:
    key: "txt.navigation.breadcrumbs"
    title: "[A11Y] Label for breadcrumbs navigation landmark"
    value: "Breadcrumbs"
- translation:
    key: "txt.navigation.category.apps"
    title: "Label for the apps web page category"
    value: "Apps and integrations"
- translation:
    key: "txt.navigation.category.integrations"
    title: "Label for the integrations web page category"
    value: "Integrations"
- translation:
    key: "txt.page.conversations_integrations.title"
    title: "Label for the conversations integrations web page"
    value: "Conversations integrations"
- translation:
    key: "txt.page.create_conversations_integrations.title"
    title: "Label for the web page to create a new conversation integration"
    value: "Create integration"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Text truncation hides content from users** (WCAG 2.2 SC 1.4.10 Reflow)
   - Garden's `<Ellipsis>` component truncates long text and provides a tooltip via the title attribute. However, this creates multiple accessibility problems:
     - **Keyboard users cannot access tooltips**: The title attribute only appears on hover, making the full text inaccessible to keyboard-only users
     - **Touch device users cannot see full text**: Hover tooltips don't work on mobile/tablet devices
     - **Zoom users still see truncated text**: Users at 200%+ zoom or with large text settings see "Conversations integ..." with no way to reveal the full text
     - **Screen reader/visual disconnect**: Screen readers announce the full text (still in the DOM), but screen reader users who're looking at the screen see truncated text that doesn't match what they hear

   **Fix**: Remove `<Ellipsis>` and add horizontal scrolling to the `<Breadcrumb>` component to make all content accessible:

   ```tsx
   import React from "react";
   import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
   import { Anchor } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import styled from "styled-components";
   import { translate as t } from "utils/i18n";

   const StyledBreadcrumb = styled(Breadcrumb)`
     overflow-x: auto;
   `;

   const CreateIntegrationPage = () => {
     return (
       <StyledBreadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
         <Span>{t("txt.navigation.category.apps")}</Span>
         <Span>{t("txt.navigation.category.integrations")}</Span>
         <Anchor href="/apps-integrations/integrations/conversations-integrations/">
           {t("txt.page.conversations_integrations.title")}
         </Anchor>
         <Anchor
           href="/apps-integrations/integrations/conversations-integrations/new"
           aria-current="page"
         >
           {t("txt.page.create_conversations_integrations.title")}
         </Anchor>
       </StyledBreadcrumb>
     );
   };

   export default CreateIntegrationPage;
   ```

**Important**: The fix uses `overflow-x: auto` to enable horizontal scrolling, which is accessible to all users (keyboard, touch, zoom, screen reader). If breadcrumb text is consistently too long, keep labels concise at the content level—use naturally shorter full words (e.g., "Integrations" instead of "Conversations integrations"), not abbreviations like "Conv." which create barriers for users with cognitive disabilities and violate WCAG 3.2.4 Consistent Identification.

**Reference**: [The Ballad of Text Overflow](https://vispero.com/resources/the-ballad-of-text-overflow/) by James Edwards

"

### Garden adoption opportunities

#### Example 6: Custom breadcrumb implementation

**User**: "I built this breadcrumb navigation. Can you review it for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { getColor } from "@zendeskgarden/react-theming";
import { translate as t } from "utils/i18n";

const BreadcrumbNav = styled.nav`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const BreadcrumbLink = styled.a`
  color: ${({ theme }) => getColor({ theme, variable: "foreground.primary" })};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const Separator = styled.span`
  color: ${({ theme }) => getColor({ theme, variable: "foreground.subtle" })};
`;

const CurrentPage = styled.a`
  color: ${({ theme }) => getColor({ theme, variable: "foreground.default" })};
`;

const CreateIntentPage = () => {
  return (
    <BreadcrumbNav aria-label={t("txt.navigation.breadcrumbs")}>
      <span>{t("txt.navigation.category.ai")}</span>
      <Separator aria-hidden="true">/</Separator>
      <span>{t("txt.navigation.category.intelligent_triage")}</span>
      <Separator aria-hidden="true">/</Separator>
      <BreadcrumbLink href="/ai/intelligent-triage/intent/">
        {t("txt.page.intent.title")}
      </BreadcrumbLink>
      <Separator aria-hidden="true">/</Separator>
      <CurrentPage
        href="/ai/intelligent-triage/intent/add_custom_intent"
        aria-current="page"
      >
        {t("txt.page.create_intent.title")}
      </CurrentPage>
    </BreadcrumbNav>
  );
};

export default CreateIntentPage;
```

**Your Response**:

"I've identified an opportunity to improve this code:

**Minor issue:**

1. **Not using Garden components**
   - The current breadcrumb implementation is semantically correct and accessible: it uses a `<nav>` element with an appropriate label, links are distinguishable, the current page is a link with `aria-current="page"`, and the structure is clear. However, using Garden's `<Breadcrumb>` component provides several benefits beyond basic accessibility:
     - **Design system consistency**: Ensures visual styling (spacing, separators, colors) matches other breadcrumbs throughout the application
     - **Built-in accessibility features**: Garden Breadcrumb handles proper separator styling and includes the `<nav>` element with `aria-label` support
     - **Reduced maintenance**: Updates to breadcrumb styling happen automatically with Garden version updates—no need to manually adjust custom styled components
     - **Reduced code**: No need to maintain separate styled components for breadcrumb structure, links, and separators
     - **Future-proof**: Garden components evolve with accessibility best practices and WCAG updates, reducing technical debt

   **Fix**: Replace with Garden Breadcrumb component:

   ```tsx
   import React from "react";
   import { Breadcrumb } from "@zendeskgarden/react-breadcrumbs";
   import { Anchor } from "@zendeskgarden/react-buttons";
   import { Span } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const CreateIntentPage = () => {
     return (
       <Breadcrumb aria-label={t("txt.navigation.breadcrumbs")}>
         <Span>{t("txt.navigation.category.ai")}</Span>
         <Span>{t("txt.navigation.category.intelligent_triage")}</Span>
         <Anchor href="/ai/intelligent-triage/intent/">
           {t("txt.page.intent.title")}
         </Anchor>
         <Anchor
           href="/ai/intelligent-triage/intent/add_custom_intent"
           aria-current="page"
         >
           {t("txt.page.create_intent.title")}
         </Anchor>
       </Breadcrumb>
     );
   };

   export default CreateIntentPage;
   ```

"
