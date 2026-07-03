# Pattern: Garden Masked Data

You are suggesting how to implement masked (redacted) data with proper accessibility support using Garden components. Masking can be **fully hidden** (entire content obscured, e.g., `████████`) or **partially hidden** (some characters visible, e.g., `****-****-1234`).

## Implementation

When you encounter masked data, you should ensure screen reader users understand that content has been hidden for privacy/security:

- Screen reader users need to know that sensitive information has been intentionally obscured
- Add visually-hidden text (e.g., "(masked)" or "(redacted)") after the masked content

When implementing this pattern, you should choose the appropriate component for visually-hidden text based on Garden version:

- If Garden ^8.74.0 is available: use the `<Span hidden>` component
- If Garden ^8.74.0 is not available: use or create a shared `<VisuallyHidden>` component in the codebase

## Examples

### Accessibility issues

#### Example 1: Partially-hidden text with purely visual styling (asterisks)

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { MD } from "@zendeskgarden/react-typography";

const Component = () => {
  return (
    <div>
      Your account number is <MD>****-****-1234</MD>
    </div>
  );
};

export default Component;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Missing programmatic context** (WCAG 2.2 SC 1.3.1 Info and Relationships)
   - "Partially hidden" state is conveyed only through visual styling. Screen reader users will hear the asterisks read aloud ("asterisk asterisk asterisk...") instead of understanding that sensitive information has been intentionally hidden.

   **Fix if Garden package is ^8.74.0 (preferred)**: Add visually-hidden context with the Garden `<Span hidden>` component:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { MD, Span } from "@zendeskgarden/react-typography";

   const Component = () => {
     return (
       <div>
         Your account number is{" "}
         <MD>
           ****-****-1234
           <Span hidden>(partially hidden)</Span>
         </MD>
       </div>
     );
   };

   export default Component;
   ```

   **Fix if Garden package is not ^8.74.0**: Use or create a shared visually-hidden component to add extra context:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { MD } from "@zendeskgarden/react-typography";
   import VisuallyHidden from "../components/VisuallyHidden";

   const Component = () => {
     return (
       <div>
         Your account number is{" "}
         <MD>
           ****-****-1234
           <VisuallyHidden>(partially hidden)</VisuallyHidden>
         </MD>
       </div>
     );
   };

   export default Component;
   ```

"

#### Example 2: Masked data with black background blocks exposing sensitive data

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";

const StyledRedactedText = styled.span`
  background-color: black;
  color: transparent;
  padding: 0 ${({ theme }) => theme.space.md};
  user-select: none;
`;

const Component = () => {
  return (
    <div>
      Account number: <StyledRedactedText>5678-9012-3456</StyledRedactedText>
    </div>
  );
};

export default Component;
```

**Your Response**:

"I've identified a critical security and accessibility issue with this code:

**Critical issue:**

1. **Sensitive data exposed to assistive technology** (WCAG 2.2 SC 1.3.1 Info and Relationships; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The actual account number "5678-9012-3456" is present in the DOM and will be announced by screen readers, completely defeating the purpose of visual redaction. This exposes sensitive user data to anyone using assistive technology.
   - Additionally, screen reader users won't understand that this information has been intentionally redacted for privacy/security reasons.

   **Fix if Garden package is ^8.74.0 (preferred)**: Replace the actual sensitive data with placeholder text (block characters) and add visually-hidden context:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";

   const StyledRedactedText = styled.span`
     background-color: black;
     color: transparent;
     padding: 0 ${({ theme }) => theme.space.md};
     user-select: none;
   `;

   const Component = () => {
     return (
       <div>
         Account number:{" "}
         <StyledRedactedText>
           <Span aria-hidden="true">████████████</Span>
           <Span hidden>(redacted)</Span>
         </StyledRedactedText>
       </div>
     );
   };

   export default Component;
   ```

   **Fix if Garden package is not ^8.74.0**: Replace the actual sensitive data with placeholder text and use a shared visually-hidden component:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";
   import VisuallyHidden from "../components/VisuallyHidden";

   const StyledRedactedText = styled.span`
     background-color: black;
     color: transparent;
     padding: 0 ${({ theme }) => theme.space.md};
     user-select: none;
   `;

   const Component = () => {
     return (
       <div>
         Account number:{" "}
         <StyledRedactedText>
           <Span aria-hidden="true">████████████</Span>
           <VisuallyHidden>(redacted)</VisuallyHidden>
         </StyledRedactedText>
       </div>
     );
   };

   export default Component;
   ```

   **Important**: This fix has two critical parts:
   1. **Replace sensitive data with placeholder text**: The actual account number must be replaced with placeholder characters (████████████ or \***\*\*\*\*\*\*\***) so that sensitive data never appears in the DOM.
   2. **Hide placeholder characters from screen readers**: The placeholder text uses `aria-hidden="true"` because without it, screen readers would announce each unicode block character individually (e.g., "black square black square black square..."), creating unnecessary clutter. The visually-hidden "(redacted)" text provides all the context screen reader users need—they'll simply hear "redacted" instead of a long string of placeholder characters. This keeps the screen reader announcement clean and meaningful.

"

#### Example 3: Masked data using incorrect semantic element (`<mark>`)

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";

const StyledRedactedText = styled.mark`
  background-color: black;
  color: transparent;
  padding: 0 ${({ theme }) => theme.space.md};
  user-select: none;
`;

const Component = () => {
  return (
    <div>
      Account number: <StyledRedactedText>5678-9012-3456</StyledRedactedText>
    </div>
  );
};

export default Component;
```

```tsx
import React from "react";
import styled from "styled-components";
import { Span } from "@zendeskgarden/react-typography";

const StyledRedactedText = styled(Span)`
  background-color: black;
  color: transparent;
  padding: 0 ${({ theme }) => theme.space.md};
  user-select: none;
`;

const Component = () => {
  return (
    <div>
      Account number:{" "}
      <StyledRedactedText tag="mark">5678-9012-3456</StyledRedactedText>
    </div>
  );
};

export default Component;
```

**Your Response**:

"I've identified critical security and accessibility issues with this code:

**Critical issues:**

1. **Sensitive data exposed to assistive technology** (WCAG 2.2 SC 1.3.1 Info and Relationships; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - The actual account number "5678-9012-3456" is present in the DOM and will be announced by screen readers, completely defeating the purpose of visual redaction. This exposes sensitive user data to anyone using assistive technology.

2. **Incorrect semantic element for redaction** (WCAG 2.2 SC 1.3.1 Info and Relationships)
   - The `<mark>` element is semantically intended for highlighting or marking text for reference purposes (like search results or quoted text), not for redacting sensitive information. Using it for redacted content creates a semantic mismatch between the element's meaning and its visual presentation.

   **Fix if Garden package is ^8.74.0 (preferred)**: Replace the actual sensitive data with placeholder text (block characters), use a plain `<Span>` component, and add visually-hidden context:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";

   const StyledRedactedText = styled.span`
     background-color: black;
     color: transparent;
     padding: 0 ${({ theme }) => theme.space.md};
     user-select: none;
   `;

   const Component = () => {
     return (
       <div>
         Account number:{" "}
         <StyledRedactedText>
           <Span aria-hidden="true">████████████</Span>
           <Span hidden>(redacted)</Span>
         </StyledRedactedText>
       </div>
     );
   };

   export default Component;
   ```

   **Fix if Garden package is not ^8.74.0**: Replace the actual sensitive data with placeholder text, use a plain `<Span>` component, and use a shared visually-hidden component:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";
   import VisuallyHidden from "../components/VisuallyHidden";

   const StyledRedactedText = styled.span`
     background-color: black;
     color: transparent;
     padding: 0 ${({ theme }) => theme.space.md};
     user-select: none;
   `;

   const Component = () => {
     return (
       <div>
         Account number:{" "}
         <StyledRedactedText>
           <Span aria-hidden="true">████████████</Span>
           <VisuallyHidden>(redacted)</VisuallyHidden>
         </StyledRedactedText>
       </div>
     );
   };

   export default Component;
   ```

   **Important**: This fix has two critical parts:
   1. **Replace sensitive data with placeholder text**: The actual account number must be replaced with placeholder characters (████████████ or \***\*\*\*\*\*\*\***) so that sensitive data never appears in the DOM.
   2. **Hide placeholder characters from screen readers**: The placeholder text uses `aria-hidden="true"` because without it, screen readers would announce each unicode block character individually (e.g., "black square black square black square..."), creating unnecessary clutter. The visually-hidden "(redacted)" text provides all the context screen reader users need—they'll simply hear "redacted" instead of a long string of placeholder characters. This keeps the screen reader announcement clean and meaningful.

   Note: The `<mark>` element is incorrect for redaction regardless of how it appears in code. Whether you see `<mark>` (raw HTML), `styled.mark` (styled-components), `tag="mark"` (Garden components like `<Span tag="mark">`), or `tag="mark"` on other Garden type scale components (`<MD>`, `<LG>`, etc.), all are semantically incorrect for redacted content. Use a plain `<span>` or Garden `<Span>` component instead, and follow the fix pattern shown above.

"

#### Example 4: Masked data with Tooltip on non-focusable element

**User**: "Can you review my code? I want to add a tooltip that explains why the account number is redacted."

```tsx
import React from "react";
import styled from "styled-components";
import { Span } from "@zendeskgarden/react-typography";
import { Tooltip } from "@zendeskgarden/react-tooltips";

const StyledRedactedText = styled.span`
  background-color: black;
  color: transparent;
  padding: 0 ${({ theme }) => theme.space.md};
  user-select: none;
  cursor: help;
`;

const Component = () => {
  return (
    <div>
      Account number:{" "}
      <Tooltip content="You don't have permission to see this account number">
        <StyledRedactedText>
          <Span aria-hidden="true">████████████</Span>
          <Span hidden>(redacted)</Span>
        </StyledRedactedText>
      </Tooltip>
    </div>
  );
};

export default Component;
```

**Your Response**:

"I've identified a critical accessibility issue with this code:

**Critical issues:**

1. **Element not keyboard-focusable** (WCAG 2.2 SC 2.1.1 Keyboard)
   - The `<Tooltip>` component requires a keyboard-focusable child element to trigger on focus for keyboard users. The current `<StyledRedactedText>` span is not keyboard-focusable, so keyboard users cannot access the tooltip content explaining why the content is redacted.

2. **Missing visible focus indicator when focusable** (WCAG 2.2 SC 2.4.7 Focus Visible)
   - Any element made keyboard-focusable must have a visible focus indicator so keyboard users can see which element currently has focus.
   - Use Garden's `focusStyles` utility from `@zendeskgarden/react-theming` to apply consistent, accessible focus indicators that match the Garden design system. This ensures keyboard users can see which element currently has focus when they tab through the page.

   **Fix if Garden package is ^8.74.0 (preferred)**: Add `tabindex={0}` to make the span keyboard-focusable while keeping the visually-hidden text for the accessible name:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { focusStyles } from "@zendeskgarden/react-theming";
   import { Span } from "@zendeskgarden/react-typography";
   import { Tooltip } from "@zendeskgarden/react-tooltips";

   const FocusableRedactedText = styled.span`
     background-color: black;
     color: transparent;
     cursor: help;
     padding: 0 ${({ theme }) => theme.space.md};
     user-select: none;
     ${({ theme }) => focusStyles({ theme })}
   `;

   const Component = () => {
     return (
       <div>
         Account number:{" "}
         <Tooltip content="You don't have permission to see this account number">
           <FocusableRedactedText tabIndex={0}>
             <Span aria-hidden="true">████████████</Span>
             <Span hidden>Account number masked</Span>
           </FocusableRedactedText>
         </Tooltip>
       </div>
     );
   };

   export default Component;
   ```

   **Fix if Garden package is not ^8.74.0**: Use a shared visually-hidden component with `tabindex={0}`:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { focusStyles } from "@zendeskgarden/react-theming";
   import { Span } from "@zendeskgarden/react-typography";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import VisuallyHidden from "../components/VisuallyHidden";

   const StyledRedactedText = styled.span`
     background-color: black;
     color: transparent;
     cursor: help;
     padding: 0 ${({ theme }) => theme.space.md};
     user-select: none;
     ${({ theme }) => focusStyles({ theme })}
   `;

   const Component = () => {
     return (
       <div>
         Account number:{" "}
         <Tooltip content="You don't have permission to see this account number">
           <FocusableRedactedText tabIndex={0}>
             <Span aria-hidden="true">████████████</Span>
             <VisuallyHidden>Account number masked</VisuallyHidden>
           </FocusableRedactedText>
         </Tooltip>
       </div>
     );
   };

   export default Component;
   ```

   **Important**: This pattern avoids the anti-pattern of using `aria-label` on static text elements. The approach:
   1. **Provides accessible name through visually-hidden text**: The `<Span hidden>Account number masked</Span>` (or `<VisuallyHidden>`) naturally provides the accessible name without using ARIA to override the text content. Screen readers will announce "Account number masked" when the element receives focus.
   2. **Tooltip provides supplementary information**: The tooltip content ("You don't have permission...") is associated via `aria-describedby` (automatically handled by Garden's `<Tooltip>` component), which screen readers announce after the accessible name. This creates a clear hierarchy: primary information ("Account number masked") comes first, explanation (why) comes second.
   3. **No ARIA override on static text**: Unlike using `aria-label` on a span (which is an anti-pattern because it prevents screen readers from accessing the actual text content and translation), this pattern uses the natural text content flow with visually-hidden text for context.
   4. **Why not wrap in a `<button>` to make it focusable?**: While wrapping the redacted text in a `<button>` might seem like a natural way to make it keyboard-accessible, it's semantically incorrect. Buttons communicate that an action will occur when activated (submit a form, open a dialog, toggle a state). The redacted text is informational content, not an actionable control. Using `tabindex={0}` on a `<span>` correctly signals that this is focusable informational content, not an interactive control. Creating a button purely to trigger a tooltip is an anti-pattern that misrepresents the element's purpose to assistive technology users.

   **References**:
   - **Tooltips in WCAG 2.1, by Sarah Higley**: <https://sarahmhigley.com/writing/tooltips-in-wcag-21/>
   - **Don't use aria-label on static text elements, by Ben Myers**: <https://benmyers.dev/blog/dont-use-aria-label-on-static-text-elements/>

"

## Related patterns

**Visually-hidden content**: This pattern uses `<Span hidden>` to add semantic context ("masked", "redacted", "partially hidden") that's not visible but accessible to screen readers. Read [visually-hidden-text.md](./visually-hidden-text.md) now for detailed guidance on implementing visually-hidden content with Garden components.
