# Pattern: Garden Inserted Text

You are suggesting how to implement inserted (underlined) text with proper accessibility support using Garden components.

## Implementation

When you encounter inserted text, you should ensure screen reader users understand the "inserted" state:

- Screen reader support for the `<ins>` element and underline styling is poor or inconsistent
- Add visually-hidden text (e.g., "(inserted)") after the inserted content

When implementing this pattern, you should choose the appropriate component for visually-hidden text based on Garden version:

- If Garden ^8.74.0 is available: use the `<Span hidden>` component
- If Garden ^8.74.0 is not available: use or create a shared `<VisuallyHidden>` component in the codebase

## Examples

### Accessibility issues

#### Example 1: Underlined text with purely visual styling

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";

const StyledInsertedText = styled.div`
  text-decoration: underline;
`;

const Component = () => {
  return (
    <div>Please provide your account <StyledInsertedText>number</StyledInsertedText> for verification.<div>
  );
};

export default Component;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Missing programmatic context** (WCAG 2.2 SC 1.3.1 Info and Relationships)
   - "Inserted" state is conveyed only through visual styling. Screen reader users won't have any indication that this text represents inserted content.

   **Fix if Garden package is ^8.74.0 (preferred)**: Add visually-hidden context with the Garden `<Span hidden>` component:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";

   const StyledInsertedText = styled.div`
     text-decoration: underline;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account{" "}
         <StyledInsertedText>
           number
           <Span hidden>(inserted)</Span>
         </StyledInsertedText>{" "}
         for verification.
       </div>
     );
   };

   export default Component;
   ```

   **Fix if Garden package is not ^8.74.0**: Use or create a shared visually-hidden component to add extra context:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import VisuallyHidden from "../components/VisuallyHidden";

   const StyledInsertedText = styled.div`
     text-decoration: underline;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account{" "}
         <StyledInsertedText>
           number
           <VisuallyHidden>(inserted)</VisuallyHidden>
         </StyledInsertedText>{" "}
         for verification.
       </div>
     );
   };

   export default Component;
   ```

"

#### Example 2: Inserted text using Garden component without visually-hidden context

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { Span } from "@zendeskgarden/react-typography";

const StyledInsertedText = styled(Span)`
  text-decoration: underline;
`;

const Component = () => {
  return (
    <div>
      Please provide your account{" "}
      <StyledInsertedText tag="ins">number</StyledInsertedText> for
      verification.
    </div>
  );
};

export default Component;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Missing visually-hidden context** (WCAG 2.2 SC 1.3.1 Info and Relationships)
   - While using Garden's `<Span tag="ins">` provides semantic meaning, screen reader support for the `<ins>` element is poor and inconsistent. Screen reader users may not reliably understand that this text represents inserted content without additional context.

   **Fix if Garden package is ^8.74.0 (preferred)**: Add visually-hidden context with the Garden `<Span hidden>` component:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";

   const StyledInsertedText = styled(Span)`
     text-decoration: underline;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account{" "}
         <StyledInsertedText tag="ins">
           number
           <Span hidden>(inserted)</Span>
         </StyledInsertedText>{" "}
         for verification.
       </div>
     );
   };

   export default Component;
   ```

   **Fix if Garden package is not ^8.74.0**: Use or create a shared visually-hidden component to add extra context:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";
   import VisuallyHidden from "../components/VisuallyHidden";

   const StyledInsertedText = styled(Span)`
     text-decoration: underline;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account{" "}
         <StyledInsertedText tag="ins">
           number
           <VisuallyHidden>(inserted)</VisuallyHidden>
         </StyledInsertedText>{" "}
         for verification.
       </div>
     );
   };

   export default Component;
   ```

   Note: This same pattern applies if you see `tag="ins"` passed to other Garden type scale components like `<MD>`, `<LG>`, etc.

"

## Related patterns

**Visually-hidden content**: This pattern uses `<Span hidden>` to add semantic context ("inserted") that's not visible but accessible to screen readers. Read [visually-hidden-text.md](./visually-hidden-text.md) now for detailed guidance on implementing visually-hidden content with Garden components.
