# Pattern: Garden Deleted Text

You are suggesting how to implement deleted (strikethrough) text with proper accessibility support using Garden components.

## Implementation

When you encounter deleted text, you should ensure screen reader users understand the "deleted" state:

- Screen reader support for the `<del>` element is poor or inconsistent
- Add visually-hidden text (e.g., "(deleted)") after the deleted content

When implementing this pattern, you should choose the appropriate component for visually-hidden text based on Garden version:

- If Garden ^8.74.0 is available: use the `<Span hidden>` component
- If Garden ^8.74.0 is not available: use or create a shared `<VisuallyHidden>` component in the codebase

## Examples

### Accessibility issues

#### Example 1: Strikethrough text with purely visual styling

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { Span } from "@zendeskgarden/react-typography";

const StyledDeletedText = styled(Span)`
  text-decoration: line-through;
`;

const Component = () => {
  return (
    <div>
      Please provide your account number
      <StyledDeletedText> and email address</StyledDeletedText> for
      verification.
    </div>
  );
};

export default Component;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Missing programmatic context** (WCAG 2.2 SC 1.3.1 Info and Relationships)
   - "Deleted" state is conveyed only through visual styling. Screen reader users won't have any indication that this text represents deleted content.

   **Fix if Garden package is ^8.74.0 (preferred)**: Add visually-hidden context with the Garden `<Span hidden>` component:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";

   const StyledDeletedText = styled(Span)`
     text-decoration: line-through;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account number
         <StyledDeletedText>
           &nbsp;and email address
           <Span hidden>(deleted)</Span>
         </StyledDeletedText>{" "}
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

   const StyledDeletedText = styled(Span)`
     text-decoration: line-through;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account number
         <StyledDeletedText>
           &nbsp;and email address
           <VisuallyHidden>(deleted)</VisuallyHidden>
         </StyledDeletedText>{" "}
         for verification.
       </div>
     );
   };

   export default Component;
   ```

"

#### Example 2: Deleted text using Garden component without visually-hidden context

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import { Span } from "@zendeskgarden/react-typography";

const StyledDeletedText = styled(Span)`
  text-decoration: line-through;
`;

const Component = () => {
  return (
    <div>
      Please provide your account number
      <StyledDeletedText tag="del"> and email address</StyledDeletedText> for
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
   - While using Garden's `<Span tag="del">` provides semantic meaning, screen reader support for the `<del>` element is poor and inconsistent. Screen reader users may not reliably understand that this text represents deleted content without additional context.

   **Fix if Garden package is ^8.74.0 (preferred)**: Add visually-hidden context with the Garden `<Span hidden>` component:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { Span } from "@zendeskgarden/react-typography";

   const StyledDeletedText = styled(Span)`
     text-decoration: line-through;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account number
         <StyledDeletedText tag="del">
           {" "}
           and email address
           <Span hidden>(deleted)</Span>
         </StyledDeletedText>{" "}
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

   const StyledDeletedText = styled(Span)`
     text-decoration: line-through;
   `;

   const Component = () => {
     return (
       <div>
         Please provide your account number
         <StyledDeletedText tag="del">
           {" "}
           and email address
           <VisuallyHidden>(deleted)</VisuallyHidden>
         </StyledDeletedText>{" "}
         for verification.
       </div>
     );
   };

   export default Component;
   ```

   Note: This same pattern applies if you see `tag="del"` passed to other Garden type scale components like `<MD>`, `<LG>`, etc.

"

## Related patterns

**Visually-hidden content**: This pattern uses `<Span hidden>` to add semantic context ("deleted") that's not visible but accessible to screen readers. Read [visually-hidden-text.md](./visually-hidden-text.md) now for detailed guidance on implementing visually-hidden content with Garden components.
