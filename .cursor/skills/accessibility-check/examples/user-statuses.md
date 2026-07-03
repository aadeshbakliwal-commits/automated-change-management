# Pattern: Garden User Statuses and Icons

You are reviewing instances of user status indicators (Avatar status, Status Indicator) in Garden components for accessibility.

## Implementation

When you review user status indicators, you should ensure screen reader users understand whether a person or agent is online, offline, away, or in another availability state.

**For Avatar component with status**, you should recommend:

- Use the `statusLabel` prop to provide a translated status label (e.g., `statusLabel={t("txt.status.online")}`)
- Always translate the `statusLabel` prop —Garden provides English defaults (e.g., "status: online") but these are NOT translated and will be announced in English regardless of user locale
- The Avatar component automatically combines the image alt text (user's name) with the status label for screen readers
- Garden's Avatar has built-in `aria-live="polite"` support, so status changes are announced automatically when `statusLabel` updates
- Do not use `aria-label` on the `<Avatar>` itself — use `statusLabel` instead to work with Garden's built-in accessibility mechanism
- If Avatar is interactive (clickable), add an `aria-label` to the containing button or link that includes the action, name, and status (e.g., "View profile for John Smith, online")

**For standalone Status Indicator component,** you should recommend:

- Provide an accessible label via `aria-label` if the status indicator stands alone without adjacent text
- If the status indicator is adjacent to descriptive text, the text should include the status type
- Use `role="img"` when the status indicator functions as a meaningful image

**For dynamic status changes,** you should recommend:

- Garden's Avatar has built-in `aria-live="polite"` support that announces status changes when `statusLabel` updates
- For richer announcements (e.g., "John Smith is now online"), add an additional live region with the full context
- Consider rate-limiting announcements if multiple agents' statuses change rapidly to avoid announcement fatigue

## Examples

### Accessibility issues

#### Example 1: Avatar with status but missing statusLabel

**User**: "Can you review this avatar with user status for accessibility?"

```tsx
import React from "react";
import { Avatar } from "@zendeskgarden/react-avatars";

const UserAvatar = ({ user }) => {
  return (
    <Avatar status={user.status}>
      <img src={user.avatarUrl} alt={user.name} />
    </Avatar>
  );
};

export default UserAvatar;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Status label not translated** (WCAG 2.2 SC 3.1.2 Language of Parts)
   - The `<Avatar>` component uses Garden's `useText` utility to provide a default English label for the status indicator (e.g., "status: online"). This default is NOT translated — screen readers will announce "status: online" in English even when the application is in a different locale.

   **Fix if Garden ^8.55.0 is available (preferred)**: Add the `statusLabel` prop with a translated string:

   ```tsx
   import React from "react";
   import { Avatar } from "@zendeskgarden/react-avatars";
   import { translate as t } from "utils/i18n";

   const UserAvatar = ({ user }) => {
     return (
       <Avatar
         status={user.status}
         statusLabel={t(`txt.status.${user.status}`)}
       >
         <img src={user.avatarUrl} alt={user.name} />
       </Avatar>
     );
   };

   export default UserAvatar;
   ```

   Translation key examples:

   ```yml
   - translation:
       key: "txt.status.online"
       title: "[A11Y] Visually-hidden label to communicate that the user is online"
       value: "Status: Online"
   - translation:
       key: "txt.status.offline"
       title: "[A11Y] Visually-hidden label to communicate that the user is offline"
       value: "Status: Offline"
   - translation:
       key: "txt.status.away"
       title: "[A11Y] Visually-hidden label to communicate that the user is away"
       value: "Status: Away"
   ```

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

   **Important**: The Avatar component announces both the image alt text and the status label separately to screen readers. The user hears "John Smith" followed by the status label. Garden's built-in accessibility mechanism uses a hidden `<span>` with `aria-live="polite"` and `aria-atomic="true"` to ensure status updates are announced dynamically. The same pattern applies whether the status is "online", "offline", "away", or any other availability state. Always provide a translated `statusLabel` prop.

   **Fix if Garden ^8.55.0 is not available**: Upgrade to at least Garden v8.68.0, which includes the `statusLabel` prop plus critical focus indicator improvements for WCAG 2.4.7 Focus Visible compliance. If upgrading is not immediately possible, add a visually-hidden `<span>` with `aria-live="polite"` inside the Avatar:

   ```tsx
   import React from "react";
   import { Avatar } from "@zendeskgarden/react-avatars";
   import { translate as t } from "utils/i18n";
   import VisuallyHidden from "../components/VisuallyHidden";

   const UserAvatar = ({ user }) => {
     return (
       <Avatar status={user.status}>
         <>
           <img src={user.avatarUrl} alt={user.name} />
           <VisuallyHidden>{t(`txt.status.${user.status}`)}</VisuallyHidden>
         </>
       </Avatar>
     );
   };

   export default UserAvatar;
   ```

"

#### Example 2: `<StatusIndicator>` without aria-label, relies on English default, full label needed

**User**: "Can you review this status indicator for accessibility?"

```tsx
import React from "react";
import { StatusIndicator } from "@zendeskgarden/react-avatars";
import { MD } from "@zendeskgarden/react-typography";

const TeamMemberStatus = ({ user }) => {
  return <StatusIndicator type={user.status}>{user.name}</StatusIndicator>;
};

export default TeamMemberStatus;
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Status label not translated** (WCAG 2.2 SC 3.1.2 Language of Parts)
   - The `<StatusIndicator>` component uses Garden's `useText` utility to provide a default English label for the status type (e.g., "available"). This default is NOT translated; screen readers will announce "available" in English even when the application is in a different locale.

   **Fix**: Add the `aria-label` prop with a translated string that includes both "Status" and the status type:

   ```tsx
   import React from "react";
   import { StatusIndicator } from "@zendeskgarden/react-avatars";
   import { MD } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const TeamMemberStatus = ({ user }) => {
     return (
       <StatusIndicator
         type={user.status}
         aria-label={t(`txt.status.${user.status}`)}
       >
         {user.name}
       </StatusIndicator>
     );
   };

   export default TeamMemberStatus;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.status.available"
       title: "[A11Y] Visually-hidden label for available status indicator"
       value: "Status: Available"
   - translation:
       key: "txt.status.away"
       title: "[A11Y] Visually-hidden label for away status indicator"
       value: "Status: Away"
   - translation:
       key: "txt.status.transferred"
       title: "[A11Y] Visually-hidden label for transferred status indicator"
       value: "Status: Transferred"
   - translation:
       key: "txt.status.offline"
       title: "[A11Y] Visually-hidden label for offline status indicator"
       value: "Status: Offline"
   ```

   **How it works**: The StatusIndicator component has a default `role="img"` and uses Garden's `useText` utility to provide a default English `aria-label`. By providing an explicit `aria-label` prop with a translated string, you override the default and ensure the status is announced in the user's locale. Because the adjacent text says "Support team" (not "Available"), the icon label should include both "Status" and the status type to provide full context.

   **Note**: The same pattern applies whether the status type is "available", "away", "transferred", or "offline": always provide a translated `aria-label` prop with the full label "Status: [type]" when the adjacent text doesn't already say the status type.

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

"

#### Example 3: `<Avatar>` with incomplete statusLabel, missing "Status:" prefix

**User**: "Can you review this avatar with status for accessibility?"

```tsx
import React from "react";
import { Avatar } from "@zendeskgarden/react-avatars";
import { translate as t } from "utils/i18n";

const UserAvatar = ({ user }) => {
  return (
    <Avatar status={user.status} statusLabel={t(`txt.status.${user.status}`)}>
      <img src={user.avatarUrl} alt={user.name} />
    </Avatar>
  );
};

export default UserAvatar;
```

Translation key:

```yml
- translation:
    key: "txt.status.online"
    title: "[A11Y] Online status message"
    value: "Online"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Status label missing context prefix** (WCAG 2.2 SC 1.1.1 Non-text Content)
   - The `statusLabel` is translated ("Online"), but it's missing the "Status:" prefix. Because the name and status are in separate DOM elements, screen readers announce them with a pause in between: "John Smith" [pause] "Online". Without the "Status:" prefix, hearing just "Online" after a pause doesn't clearly indicate this is a status indicator. Users may be confused about what "Online" refers to.

   **Fix**: Include the "Status:" prefix in the translation value:

   ```yml
   - translation:
       key: "status.online"
       title: "[A11Y] Visually-hidden label to communicate that the user is online"
       value: "Status: Online"
   ```

   **Note for StatusIndicator aria-label**: The same pattern applies to the StatusIndicator component's `aria-label` prop when adjacent text doesn't include the status type (e.g., when the text says "Support team" or a person's name). Always include "Status:" in the label translation to provide context.

   **When to use abbreviated labels**: Only use an abbreviated label like "Status" (without the status type) when the adjacent text already includes the full status type word (e.g., when the text itself says "Offline" or "Online").

"

#### Example 4: Status Indicator without aria-label, relies on English default, abbreviated label needed to avoid duplication

**User**: "Can you review this status indicator with status text for accessibility?"

```tsx
import React from "react";
import { StatusIndicator } from "@zendeskgarden/react-avatars";
import { MD } from "@zendeskgarden/react-typography";
import { translate as t } from "utils/i18n";

const TeamMemberStatus = ({ user }) => {
  return (
    <StatusIndicator type={user.status}>
      {t(`txt.status.${user.status}`)}
    </StatusIndicator>
  );
};

export default TeamMemberStatus;
```

Translation keys:

```yml
- translation:
    key: "txt.status.offline"
    title: "Offline status message"
    value: "Offline"
- translation:
    key: "txt.status.online"
    title: "Online status message"
    value: "Online"
- translation:
    key: "txt.status.away"
    title: "Away status message"
    value: "Away"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Status label not translated and creates redundant announcement** (WCAG 2.2 SC 3.1.2 Language of Parts)
   - The `<StatusIndicator>` component uses Garden's `useText` utility to provide a default English label for the status type (e.g., "offline"). This default is NOT translated. Screen readers will announce "offline" in English even when the application is in a different locale.
   - Additionally, screen readers will announce both the icon label ("offline") and the adjacent text ("Offline"), creating redundant announcements for screen reader users (they would hear "offline" twice).

   **Fix**: Add the `aria-label` prop with a translated string that says only "Status" (not "Status: Offline") to avoid duplication:

   ```tsx
   import React from "react";
   import { StatusIndicator } from "@zendeskgarden/react-avatars";
   import { MD } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const TeamMemberStatus = ({ user }) => {
     return (
       <StatusIndicator type={user.status} aria-label={t("txt.status.label")}>
         {t(`txt.status.${user.status}`)}
       </StatusIndicator>
     );
   };

   export default TeamMemberStatus;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.status.label"
       title: "[A11Y] Visually-hidden label for status indicator icon"
       value: "Status"
   - translation:
       key: "txt.status.offline"
       title: "Offline status message"
       value: "Offline"
   - translation:
       key: "txt.status.online"
       title: "Online status message"
       value: "Online"
   - translation:
       key: "txt.status.away"
       title: "Away status message"
       value: "Away"
   ```

   **How it works**: Because the adjacent text already says "Offline", the icon label should say only "Status" to avoid redundant announcements. Screen readers will announce "Status" (from the icon) followed by "Offline" (from the text), giving users the full context without duplication.

   **Important**: Choose ONE approach to provide the status information, not both. If the adjacent text already includes the full status type word (e.g., the text says "Offline"), the icon label should be abbreviated to just "Status". If the adjacent text does NOT include the status type (e.g., the text says "Support team" or a person's name like "John Smith"), the icon label should include the full status (e.g., "Status: Available" or "Status: Online").

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

"

### Garden adoption opportunities

#### Example 5: Custom status indicator instead of Garden `<StatusIndicator>`

**User**: "Can you review this custom status indicator for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { getColor } from "@zendeskgarden/react-theming";
import { ReactComponent as ClockIcon } from "@zendeskgarden/svg-icons/src/16/clock-stroke.svg";
import { translate as t } from "utils/i18n";

const StyledAwayIcon = styled(ClockIcon)`
  color: ${({ theme }) => getColor({ theme, variable: "foreground.warning" })};
  border-radius: 50%;
  display: inline-block;
  width: ${({ theme }) => theme.space.xs};
  height: ${({ theme }) => theme.space.xs};
  margin-inline-end: ${({ theme }) => theme.space.xs};
`;

const TeamMemberStatus = ({ user }) => {
  return (
    <div>
      <StyledAwayIcon
        role="img"
        aria-label={t(`txt.status.${user.status}`)}
        aria-hidden="false"
      />
      <span>{user.name}</span>
    </div>
  );
};

export default TeamMemberStatus;
```

**Your Response**:

"I've identified an opportunity to improve this code:

**Minor issue:**

1. **Not using Garden components**
   - The accessibility implementation is correct (status icon properly labeled with `role="img"` and `aria-label`), but this code uses a custom styled component instead of Garden's `<StatusIndicator>` or `<Avatar>` with status. Using Garden components ensures consistency with the design system, reduces maintenance burden, and provides built-in support for multiple status types (available, away, transferred, offline) with proper theming.

   **Fix**: Replace the custom component with Garden's `<StatusIndicator>` component:

   ```tsx
   import React from "react";
   import { StatusIndicator } from "@zendeskgarden/react-avatars";
   import { MD } from "@zendeskgarden/react-typography";
   import { translate as t } from "utils/i18n";

   const TeamMemberStatus = ({ user }) => {
     return (
       <StatusIndicator
         type={user.status}
         role="img"
         aria-label={t(`txt.status.${user.status}`)}
       >
         {user.name}
       </StatusIndicator>
     );
   };

   export default TeamMemberStatus;
   ```

   **Benefits of using Garden**:
   - Built-in status types with proper colors and sizing
   - Theme-aware styling that respects light/dark mode
   - `statusLabel` prop for Avatar accessibility with translation support
   - `aria-label` prop for Status Indicator accessibility with translation support
   - Built-in `aria-live="polite"` for dynamic status updates
   - Consistent with Zendesk design system

"

#### Example 6: Custom avatar with status indicator instead of Garden `<Avatar>`

**User**: "Can you review this custom avatar with status badge for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { getColor } from "@zendeskgarden/react-theming";
import { Span } from "@zendeskgarden/react-typography";

const AvatarWrapper = styled.div`
  position: relative;
  display: inline-block;
`;

const AvatarImage = styled.img`
  width: ${({ theme }) => theme.space.xl};
  height: ${({ theme }) => theme.space.xl};
  border-radius: 50%;
`;

const AvatarStatusBadge = styled.span`
  position: absolute;
  bottom: 0;
  right: 0;
  width: ${({ theme }) => theme.space.sm};
  height: ${({ theme }) => theme.space.sm};
  border-radius: 50%;
  border: 2px solid #fff;
  background-color: ${({ theme, status }) => {
    if (status === "online")
      return getColor({ theme, variable: "background.success" });
    if (status === "away")
      return getColor({ theme, variable: "background.warning" });
    return getColor({ theme, variable: "background.subtle" });
  }};
`;

const UserAvatar = ({ user }) => {
  return (
    <AvatarWrapper>
      <AvatarImage src={user.avatarUrl} alt={user.name} />
      <AvatarStatusBadge status={user.status}>
        <Span role="status" hidden>
          {t(`txt.status.${user.status}`)}
        </Span>
      </AvatarStatusBadge>
    </AvatarWrapper>
  );
};

export default UserAvatar;
```

Translation keys:

```yml
- translation:
    key: "txt.status.offline"
    title: "[A11Y] Offline status message"
    value: "Status: Offline"
- translation:
    key: "txt.status.online"
    title: "[A11Y] Online status message"
    value: "Status: Online"
- translation:
    key: "txt.status.away"
    title: "[A11Y] Away status message"
    value: "Status: Away"
```

**Your Response**:

"I've identified an opportunity to improve this code:

**Minor issue:**

1. **Not using Garden components**
   - The accessibility implementation is correct (status badge has a visually-hidden label with `role="status"` for live region support), but this code uses custom styled components instead of Garden's `<Avatar>` with status. While the current implementation works, using Garden components ensures consistency with the design system, reduces maintenance burden, and provides built-in support for multiple status types, proper theming, and automatic positioning.

   **Fix**: Replace the custom components with Garden's `<Avatar>`:

   ```tsx
   import React from "react";
   import { Avatar } from "@zendeskgarden/react-avatars";
   import { translate as t } from "utils/i18n";

   const UserAvatar = ({ user }) => {
     return (
       <Avatar
         status={user.status}
         statusLabel={t(`txt.status.${user.status}`)}
       >
         <img src={user.avatarUrl} alt={user.name} />
       </Avatar>
     );
   };

   export default UserAvatar;
   ```

   **Benefits of using Garden**:
   - Built-in status indicator with proper positioning and sizing
   - Theme-aware styling that respects light/dark mode
   - `statusLabel` prop provides translated, accessible status labels
   - Built-in `aria-live="polite"` and `aria-atomic="true"` for dynamic status updates
   - Supports multiple status types (available, away, offline, transfers)
   - Badge variant for notification counts
   - Consistent with Zendesk design system
   - No need to maintain custom positioning and color logic

"

## Related patterns

**Dynamic announcements**: User status often changes during the user's session and needs to announce to screen readers. Read [live-regions.md](./live-regions.md) now for guidance on `role="status"` and considerations for rate-limiting announcements when multiple status changes occur rapidly.
