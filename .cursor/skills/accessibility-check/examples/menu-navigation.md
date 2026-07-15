# Pattern: Menu Navigation

You are reviewing instances of the Garden `<Menu>` component that contains navigation links (e.g., dropdown navigation menus, kebab menus).

## Implementation

When you encounter a menu containing navigation links, you should recommend:

- Use `<Menu>` from `@zendeskgarden/react-dropdowns` with the `button` prop to define the trigger element
- Use `<Item>` components with both `value` (required identifier) and `href` (navigation destination) props
- Use `<Separator>` component to visually group related navigation items
- The menu button must have an accessible name (use `aria-label` for icon-only buttons)
- **Links inside a menu are still navigation links** — even though they're wrapped in a menu component, they navigate to different pages

When implementing this pattern, check the Garden version requirements:

- With Garden v9.7+ (preferred): Use `@zendeskgarden/react-dropdowns`
  (not `.legacy`). An `Item` with `href` renders as a link in the menu.
- With Garden older than v9.7: recommend upgrading. If that is not possible,
  use ordinary links in a labeled `<nav>` rather than adding an unverified
  low-level container dependency or simulating links with `onChange`.

## Examples

### Accessibility issues

#### Example 1: Using onChange for navigation instead of href

**User**: "Can you review my user account menu for accessibility?"

```tsx
import React from "react";
import { Tooltip } from "@zendeskgarden/react-tooltips";
import { Menu, Item } from "@zendeskgarden/react-dropdowns";
import { IconButton } from "@zendeskgarden/react-buttons";
import { ReactComponent as UserIcon } from "@zendeskgarden/svg-icons/src/16/user-solo-fill.svg";
import { translate as t } from "utils/i18n";

const UserAccountMenu = ({ user }) => {
  const handleNavigation = (value) => {
    const routes = {
      profile: `/users/${user.id}`,
      settings: "/settings",
      preferences: "/preferences",
    };
    window.location.href = routes[value];
  };

  return (
    <Menu
      button={(props) => (
        <Tooltip content={t("txt.navigation.user_menu")}>
          <IconButton
            {...props}
            aria-label={t("txt.navigation.user_menu")}
            aria-describedby={undefined}
          >
            <UserIcon aria-hidden="true" />
          </IconButton>
        </Tooltip>
      )}
      onChange={handleNavigation}
    >
      <Item value="profile">{t("txt.navigation.my_profile")}</Item>
      <Item value="settings">{t("txt.navigation.account_settings")}</Item>
      <Item value="preferences">{t("txt.navigation.preferences")}</Item>
    </Menu>
  );
};

export default UserAccountMenu;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Navigation destinations do not use native links**
   - Using `onChange` with `window.location.href` makes these menu items behave like navigation links, but screen readers announce them as generic menu items without exposing link semantics
   - Users cannot right-click to open in a new tab, copy the link URL, or use standard browser navigation features
   - Search engines cannot discover these navigation destinations
   - This is not automatically a WCAG failure when the menu remains fully
     operable, but native links provide more robust semantics and browser
     behavior for destinations.

   **Fix with Garden v9.7+ (preferred)**: Add the `href` prop to each navigation `<Item>`:

   ```tsx
   import React from "react";
   import { Tooltip } from "@zendeskgarden/react-tooltips";
   import { Menu, Item } from "@zendeskgarden/react-dropdowns";
   import { IconButton } from "@zendeskgarden/react-buttons";
   import { ReactComponent as UserIcon } from "@zendeskgarden/svg-icons/src/16/user-solo-fill.svg";
   import { translate as t } from "utils/i18n";

   const UserAccountMenu = ({ user }) => {
     return (
       <Menu
         button={(props) => (
           <Tooltip content={t("txt.navigation.user_menu")}>
             <IconButton
               {...props}
               aria-label={t("txt.navigation.user_menu")}
               aria-describedby={undefined}
             >
               <UserIcon aria-hidden="true" />
             </IconButton>
           </Tooltip>
         )}
       >
         <Item value="profile" href={`/users/${user.id}`}>
           {t("txt.navigation.my_profile")}
         </Item>
         <Item value="settings" href="/settings">
           {t("txt.navigation.account_settings")}
         </Item>
         <Item value="preferences" href="/preferences">
           {t("txt.navigation.preferences")}
         </Item>
       </Menu>
     );
   };

   export default UserAccountMenu;
   ```

   **Important**: When an `<Item>` has an `href` prop, Garden automatically renders it as an anchor element with `role="menuitem"` inside a `<ul role="menu">`, following the [WAI-ARIA Menu Button Pattern for links](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-links/). This preserves standard link behavior (right-click, new tab, URL preview) while maintaining the menu interaction pattern. Remove the `onChange` handler entirely; navigation is handled by the browser's native link behavior.

   **Fix with Garden older than v9.7**: Upgrade to Garden v9.7+ or render
   ordinary links in a labeled `<nav>`. Keep actions such as "Sign out" as
   actions; do not give them an `href` unless they truly navigate with normal
   link behavior.

"
