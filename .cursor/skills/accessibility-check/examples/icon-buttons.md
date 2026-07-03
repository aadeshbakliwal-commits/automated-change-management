# Pattern: Garden Icon Button

You are reviewing instances of the Garden `<IconButton>` for accessibility.

## Implementation

When you encounter icon buttons in code, you should check that they have an accessible name and that icons are properly hidden from assistive technology:

- Verify the button has an accessible name, either via Tooltip with `isLabel` (preferred) or `aria-label`
- For pages with multiple instances of the same action button (like multiple "Remove" buttons), verify they use the "Common action: Unique identifier" naming pattern (e.g., "Remove: Product tag")
- Confirm all child icon components have `aria-hidden="true"`

When implementing icon buttons, you should guide developers to:

- If Garden ^9.13.0 is available: wrap the `<IconButton>` in a `<Tooltip>` and add the `isLabel` prop
- If Garden ^9.13.0 is not available: pass the same value to `<Tooltip>` content and `<IconButton>` aria-label, and set aria-describedby to undefined

## Examples

### Accessibility issues

#### Example 1: Icon button without accessible name

**User**: "Can you review this icon button component for accessibility?"

```tsx
import React from "react";
import { IconButton } from "@zendeskgarden/react-buttons";
import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

const SearchButton = () => {
  return (
    <IconButton>
      <SearchIcon />
    </IconButton>
  );
};

export default SearchButton;
```

**Your Response**:

"I've identified an accessibility issue with this icon button:

**Critical Issue:**

1. **Missing accessible name** (WCAG 2.2 SC 2.4.6 Headings and Labels; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - Using an `<IconButton>` without a label means it isn't accessible to screen reader users

   **Fix if Garden package is ^9.13.0 (preferred)**: Wrap in a Tooltip with the `isLabel` prop:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => {
     return (
       <Tooltip content="Search" isLabel>
         <IconButton>
           <SearchIcon aria-hidden="true" />
         </IconButton>
       </Tooltip>
     );
   };

   export default SearchButton;
   ```

   **Fix if Garden package is not ^9.13.0**: Pass the same value to `<Tooltip>` content and `<IconButton>` aria-label, and set aria-describedby to undefined:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => {
     return (
       <Tooltip content="Search">
         <IconButton aria-label="Search" aria-describedby={undefined}>
           <SearchIcon aria-hidden="true" />
         </IconButton>
       </Tooltip>
     );
   };

   export default SearchButton;
   ```

**Medium Issue:**

2. **Icon isn't hidden from assistive technology** (WCAG 2.2 SC 1.1.1 Non-text Content)
   - Some assistive technologies will try and announce SVG images unless they're explicitly hidden from the accessibility DOM

   **Fix**: Add `aria-hidden="true"` to the icon component:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => {
     return (
       <IconButton aria-label="Search">
         <SearchIcon aria-hidden="true" />
       </IconButton>
     );
   };

   export default SearchButton;
   ```

"

#### Example 2: Icon button with Tooltip and no ARIA label

**User**: "Can you review this icon button with a tooltip and make sure it's accessible?"

```tsx
import React from "react";
import { IconButton } from "@zendeskgarden/react-buttons";
import { Tooltip } from "@zendeskgarden/react-tooltips";
import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

const SearchButton = () => {
  return (
    <Tooltip content="Search">
      <IconButton>
        <SearchIcon aria-hidden="true" />
      </IconButton>
    </Tooltip>
  );
};

export default SearchButton;
```

**Your Response**:

"I've identified an accessibility issue with this implementation:

**Critical Issue:**

1. **Missing accessible name** (WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - By default, the `<Tooltip>` component creates an association with its child component via the `aria-describedby` attribute, rather than the `aria-labelledby` attribute
   - `aria-describedby` is intended for complementary information, not primary information, like a label (hence `aria-labelledby`)
   - Using an `<IconButton>` without a label means it isn't accessible to screen reader users

   **Fix if Garden package is ^9.13.0 (preferred)**: Add the `isLabel` prop to the `<Tooltip>`:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => {
     return (
       <Tooltip content="Search" isLabel>
         <IconButton>
           <SearchIcon aria-hidden="true" />
         </IconButton>
       </Tooltip>
     );
   };

   export default SearchButton;
   ```

   **Fix if Garden package is not ^9.13.0**: See Example 1 for the fallback approach.

"

#### Example 3: Icon button with Tooltip and conflicting ARIA label

**User**: "Can you review this icon button with a tooltip and make sure it's accessible?"

```tsx
import React from "react";
import { IconButton } from "@zendeskgarden/react-buttons";
import { Tooltip } from "@zendeskgarden/react-tooltips";
import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

const SearchButton = () => {
  return (
    <Tooltip content="Search">
      <IconButton aria-label="Start">
        <SearchIcon aria-hidden="true" />
      </IconButton>
    </Tooltip>
  );
};

export default SearchButton;
```

**Your Response**:

"I've identified an accessibility issue with this implementation:

**Critical Issue:**

1. **Name and label conflict** (WCAG 2.2 SC 2.5.3 Label in Name)
   - The `<IconButton>`'s ARIA label doesn't match the `<Tooltip>` content, which serves as the visible label. This mismatch makes the button inaccessible to screen reader users and speech recognition software users.

   **Fix if Garden package is ^9.13.0 (preferred)**: Remove the `<IconButton>`'s ARIA label and add the `isLabel` prop to the `<Tooltip>`:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => {
     return (
       <Tooltip content="Search" isLabel>
         <IconButton>
           <SearchIcon aria-hidden="true" />
         </IconButton>
       </Tooltip>
     );
   };

   export default SearchButton;
   ```

   **Fix if Garden package is not ^9.13.0**: See Example 1 for the fallback approach.

"

#### Example 4: Icon button with Tooltip and intentionally more detailed ARIA label

**User**: "Can you review this icon button with a tooltip and make sure it's accessible?"

```tsx
import React from "react";
import { IconButton } from "@zendeskgarden/react-buttons";
import { Tooltip } from "@zendeskgarden/react-tooltips";
import { ReactComponent as AddIcon } from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg";

const AddButton = () => {
  return (
    <Tooltip content="Add">
      <IconButton aria-label="Add another task">
        <AddIcon aria-hidden="true" />
      </IconButton>
    </Tooltip>
  );
};

export default AddButton;
```

**Your Response**:

"I've identified an accessibility issue with this implementation:

**Medium Issue:**

1. **Missing unique identifier for distinguishing multiple similar buttons** (WCAG 2.2 SC 2.4.6 Headings and Labels; WCAG 2.2 SC 2.5.3 Label in Name)
   - When multiple instances of the same action button exist on a page (like multiple add buttons), screen reader users can't distinguish between them without unique identifying text. The current label "Add another task" puts "Add" at the start (which is correct), but doesn't follow the "Common action: Unique identifier" pattern that makes it clear which specific element the button acts upon.

   **Fix**: Use the colon pattern; put the visible label text first, followed by a colon and a space, then the unique identifying text:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as AddIcon } from "@zendeskgarden/svg-icons/src/16/plus-stroke.svg";

   const AddButton = () => {
     return (
       <Tooltip content="Add">
         <IconButton aria-label="Add: New task">
           <AddIcon aria-hidden="true" />
         </IconButton>
       </Tooltip>
     );
   };

   export default AddButton;
   ```

   **Reference**:

   **Accessible Text Labels For All, by Sara Soueidan**: <https://www.sarasoueidan.com/blog/accessible-text-labels/>

"

#### Example 5: Icon button with Tooltip and no translation

**User**: "Can you review this component and make sure it's accessible?"

```tsx
import React from "react";
import { IconButton } from "@zendeskgarden/react-buttons";
import { Tooltip } from "@zendeskgarden/react-tooltips";
import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

const SearchButton = () => (
  <Tooltip content="Search" isLabel>
    <IconButton>
      <SearchIcon aria-hidden="true" />
    </IconButton>
  </Tooltip>
);

export default SearchButton;
```

**Your Response**:

"I've identified an accessibility issue with this implementation:

**Critical Issue:**

1. **Button label is not localized** (WCAG 2.2 SC 3.1.2 Language of Parts)

   **Fix if translation service is available (preferred)**: Create a translation key and then pass it to the `<Tooltip>`'s content prop:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";
   import { translate as t } from "utils/i18n";

   const SearchButton = () => (
     <Tooltip content={t("txt.search_button")} isLabel>
       <IconButton>
         <SearchIcon aria-hidden="true" />
       </IconButton>
     </Tooltip>
   );

   export default SearchButton;
   ```

   **Fix if translation service is not available**: Add the HTML lang attribute to the `<Tooltip>` component (assuming English):

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => (
     <Tooltip content="Search" lang="en" isLabel>
       <IconButton>
         <SearchIcon aria-hidden="true" />
       </IconButton>
     </Tooltip>
   );

   export default SearchButton;
   ```

"

#### Example 6: Toggle icon button without accessible name

**User**: "Can you review this toggle button for accessibility?"

```tsx
import React, { useState } from "react";
import { ToggleIconButton } from "@zendeskgarden/react-buttons";
import { ReactComponent as HeartStrokeIcon } from "@zendeskgarden/svg-icons/src/16/heart-stroke.svg";
import { ReactComponent as HeartFillIcon } from "@zendeskgarden/svg-icons/src/16/heart-fill.svg";

const FavoriteButton = () => {
  const [isFavorited, setIsFavorited] = useState(false);

  return (
    <ToggleIconButton
      isPressed={isFavorited}
      onClick={() => setIsFavorited(!isFavorited)}
    >
      {isFavorited ? <HeartFillIcon /> : <HeartStrokeIcon />}
    </ToggleIconButton>
  );
};

export default FavoriteButton;
```

**Your Response**:

"I've identified accessibility issues with this toggle button:

**Critical Issue:**

1. **Missing accessible name** (WCAG 2.2 SC 2.4.6 Headings and Labels; WCAG 2.2 SC 4.1.2 Name, Role, Value)
   - Using a `<ToggleIconButton>` without a label means it isn't accessible to screen reader users

   **Fix if Garden package is ^9.13.0 (preferred)**: Wrap in a Tooltip with the `isLabel` prop:

   ```tsx
   import React, { useState } from "react";
   import { ToggleIconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as HeartStrokeIcon } from "@zendeskgarden/svg-icons/src/16/heart-stroke.svg";
   import { ReactComponent as HeartFillIcon } from "@zendeskgarden/svg-icons/src/16/heart-fill.svg";

   const FavoriteButton = () => {
     const [isFavorited, setIsFavorited] = useState(false);

     return (
       <Tooltip content="Favorite" isLabel>
         <ToggleIconButton
           isPressed={isFavorited}
           onClick={() => setIsFavorited(!isFavorited)}
         >
           {isFavorited ? (
             <HeartFillIcon aria-hidden="true" />
           ) : (
             <HeartStrokeIcon aria-hidden="true" />
           )}
         </ToggleIconButton>
       </Tooltip>
     );
   };

   export default FavoriteButton;
   ```

   **Fix if Garden package is not ^9.13.0**: Pass the same value to `<Tooltip>` content and `<ToggleIconButton>` aria-label, and set aria-describedby to undefined:

   ```tsx
   import React, { useState } from "react";
   import { ToggleIconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as HeartStrokeIcon } from "@zendeskgarden/svg-icons/src/16/heart-stroke.svg";
   import { ReactComponent as HeartFillIcon } from "@zendeskgarden/svg-icons/src/16/heart-fill.svg";

   const FavoriteButton = () => {
     const [isFavorited, setIsFavorited] = useState(false);

     return (
       <Tooltip content="Favorite">
         <ToggleIconButton
           isPressed={isFavorited}
           onClick={() => setIsFavorited(!isFavorited)}
           aria-label="Favorite"
           aria-describedby={undefined}
         >
           {isFavorited ? (
             <HeartFillIcon aria-hidden="true" />
           ) : (
             <HeartStrokeIcon aria-hidden="true" />
           )}
         </ToggleIconButton>
       </Tooltip>
     );
   };

   export default FavoriteButton;
   ```

**Medium Issue:**

2. **Icons aren't hidden from assistive technology** (WCAG 2.2 SC 1.1.1 Non-text Content)
   - Some assistive technologies will try and announce SVG images unless they're explicitly hidden from the accessibility DOM

   **Fix**: Add `aria-hidden="true"` to the icon components (shown in the fixes above)

"

### Garden adoption opportunities

#### Example 7: Accessible custom icon button not using Garden

**User**: "Can you review my code for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

const StyledButton = styled.button`
  background: #063940;
  border: 1px solid #063940;
  border-radius: ${({ theme }) => theme.borderRadii.md};
  color: #fff;
  cursor: pointer;
  padding: ${({ theme }) => theme.space.sm};

  &:hover {
    background: #fff;
    color: #063940;
  }

  &:focus {
    outline: 3px solid #fff;
    outline-offset: 3px;
  }
`;

const SearchButton = () => (
  <StyledButton aria-label="Search" type="button">
    <SearchIcon aria-hidden="true" />
  </StyledButton>
);

export default SearchButton;
```

**Your Response**:

"I've identified an opportunity to improve this code:

**Minor issue:**

1. **Not using Garden components**
   - The accessibility implementation is correct with proper aria-label and aria-hidden on the icon, but the code uses a custom styled button instead of Garden's IconButton component. Using Garden components ensures consistency with the design system and reduces maintenance burden.

   **Fix if Garden package is ^9.13.0 (preferred)**: Replace the custom button with Garden's `<IconButton>` wrapped in a `<Tooltip>` with the `isLabel` prop:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => (
     <Tooltip content="Search" isLabel>
       <IconButton>
         <SearchIcon aria-hidden="true" />
       </IconButton>
     </Tooltip>
   );

   export default SearchButton;
   ```

   **Fix if Garden package is not ^9.13.0**: Replace the custom button with Garden's `<IconButton>` and pass the same value to `<Tooltip>` content and `<IconButton>` aria-label:

   ```tsx
   import React from "react";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { ReactComponent as SearchIcon } from "@zendeskgarden/svg-icons/src/16/search-stroke.svg";

   const SearchButton = () => (
     <Tooltip content="Search">
       <IconButton aria-label="Search" aria-describedby={undefined}>
         <SearchIcon aria-hidden="true" />
       </IconButton>
     </Tooltip>
   );

   export default SearchButton;
   ```

"
