# Pattern: Garden Validation Statuses and Icons

You are reviewing instances of validation and status icons (success, warning, error, info) in Garden components for accessibility.

## Implementation

When you review validation and status icons, you should ensure screen reader users can perceive validation states. The approach depends on the component:

**For Field.Message component** (preferred for form validation), you should recommend:

- With Garden v9+, use `Field.Message` and provide a translated
  `validationLabel` for the validation icon.
- With Garden v8.54+, use the standalone `Message` component and its
  `validationLabel` prop.
- With Garden older than v8.54, include the translated status type in the
  message text because `validationLabel` is unavailable.
- Always translate the `validationLabel` prop: Garden provides English defaults ("Error", "Warning", "Success") but these are NOT translated and will be announced in English regardless of user locale
- Verify that the validation icon is automatically provided by Garden based on the `validation` prop value

**For Notification, Alert, and GlobalAlert components**, you should guide developers to:

- Recognize that these components do not have a `validationLabel` prop
- Verify that the validation icon is automatically provided and hidden from screen readers
- Include the status type word in the message text itself, e.g., "Error: Changes could not be saved"

**For custom validation UIs** (before migrating to Garden), you should recommend choosing ONE approach:

- **Option 1 (preferred)**: Label the icon with `role="img"` and translated `aria-label` (e.g., "Error"), and use plain message text without status prefix
- **Option 2**: Hide the icon with `aria-hidden="true"` and include the status type in the message text (e.g., "Error: Username is already taken")
- Warn against using both approaches, since that creates redundant announcements for screen reader users

**For dynamic validation announcements**, you should guide developers to:

- Use live regions with status prefixes in the message text
- See [live-regions.md](./live-regions.md) for detailed guidance

## Examples

### Accessibility issues

#### Example 1: Field.Message without validationLabel, relies on English default

**User**: "Can you review this form field validation for accessibility?"

```tsx
import React from "react";
import { Field, Input } from "@zendeskgarden/react-forms";
import { translate as t } from "utils/i18n";

const UsernameField = () => {
  return (
    <Field>
      <Field.Label>{t("txt.field.username")}</Field.Label>
      <Input />
      <Field.Message validation="error">
        {t("txt.field.username.validation.error.taken")}
      </Field.Message>
    </Field>
  );
};

export default UsernameField;
```

Translation keys:

```yml
- translation:
    key: "txt.field.username"
    title: "Label for the username field"
    value: "Username"
- translation:
    key: "txt.field.username.validation.error.taken"
    title: "Message that appears when username is already taken"
    value: "Username is already taken"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Validation icon label not translated** (WCAG 2.2 SC 3.1.2 Language of Parts)
   - The `<Field.Message>` component uses Garden's `useText` utility to provide a default English label ("Error") for the validation icon. This default is NOT translated: screen readers will announce "Error" in English even when the application is in a different locale.

   **Fix with Garden v9+ (preferred)**: Add the `validationLabel` prop with a translated string:

   ```tsx
   import React from "react";
   import { Field, Input } from "@zendeskgarden/react-forms";
   import { translate as t } from "utils/i18n";

   const UsernameField = () => {
     return (
       <Field>
         <Field.Label>{t("txt.field.username")}</Field.Label>
         <Input />
         <Field.Message
           validation="error"
           validationLabel={t("txt.field.username.validation.error")}
         >
           {t("txt.field.username.validation.error.taken")}
         </Field.Message>
       </Field>
     );
   };

   export default UsernameField;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.field.username"
       title: "Label for the username field"
       value: "Username"
   - translation:
       key: "txt.field.username.validation.error"
       title: "[A11Y] Visually-hidden label for the error icon, to communicate message type as error"
       value: "Error"
   - translation:
       key: "txt.field.username.validation.error.taken"
       title: "Message that appears when username is already taken"
       value: "Username is already taken"
   ```

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

   **Fix with Garden v8.54+**: Use the standalone `<Message>` component with `validationLabel`:

   ```tsx
   import React from "react";
   import { Field, Label, Input, Message } from "@zendeskgarden/react-forms";
   import { translate as t } from "utils/i18n";

   const UsernameField = () => {
     return (
       <Field>
         <Label>{t("txt.field.username")}</Label>
         <Input />
         <Message
           validation="error"
           validationLabel={t("txt.field.username.validation.error")}
         >
           {t("txt.field.username.validation.error.taken")}
         </Message>
       </Field>
     );
   };

   export default UsernameField;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.field.username"
       title: "Label for the username field"
       value: "Username"
   - translation:
       key: "txt.field.username.validation.error"
       title: "[A11Y] Visually-hidden label for the error icon, to communicate message type as error"
       value: "Error"
   - translation:
       key: "txt.field.username.validation.error.taken"
       title: "Message that appears when username is already taken"
       value: "Username is already taken"
   ```

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

   **Fix with Garden older than v8.54**: The `validationLabel` prop does not exist. Include the validation type in the message text itself:

   ```tsx
   import React from "react";
   import { Field, Label, Input, Message } from "@zendeskgarden/react-forms";
   import { translate as t } from "utils/i18n";

   const UsernameField = () => {
     return (
       <Field>
         <Label>{t("txt.field.username")}</Label>
         <Input />
         <Message validation="error">
           {t("txt.field.username.validation.error.taken")}
         </Message>
       </Field>
     );
   };

   export default UsernameField;
   ```

   Translation key example:

   ```yml
   - translation:
       key: "txt.field.username"
       title: "Label for the username field"
       value: "Username"
   - translation:
       key: "txt.field.username.validation.error.taken"
       title: "Message that appears when username is already taken"
       value: "Error: Username is already taken"
   ```

   **Note**: The same pattern applies whether `validation="success"`,
   `validation="warning"`, or `validation="error"`—provide a translated
   `validationLabel` whenever the installed Garden version supports it.

"

#### Example 2: Notification component without status word in message

**User**: "Can you review this notification for accessibility?"

```tsx
import React from "react";
import { Notification } from "@zendeskgarden/react-notifications";
import { translate as t } from "utils/i18n";

const SaveErrorNotification = () => {
  return (
    <Notification type="error">
      <Notification.Title>
        {t("txt.notification.error.changes_not_saved")}
      </Notification.Title>
    </Notification>
  );
};

export default SaveErrorNotification;
```

Translation keys:

```yml
- translation:
    key: "txt.notification.error.changes_not_saved"
    title: "Message that appears when changes couldn't be saved"
    value: "Changes could not be saved"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Medium issue:**

1. **Status type not included in message text** (WCAG 2.2 SC 1.1.1 Non-text Content)
   - The `<Notification>` component displays an error icon, but this component does not have a `validationLabel` prop like `<Field.Message>`. Screen reader users need the status type ("Error") in the message text to understand the validation state.

   **Fix**: Include the status type in the message text:

   ```tsx
   import React from "react";
   import { Notification } from "@zendeskgarden/react-notifications";
   import { translate as t } from "utils/i18n";

   const SaveErrorNotification = () => {
     return (
       <Notification type="error">
         <Notification.Title>
           {t("txt.notification.error.changes_not_saved")}
         </Notification.Title>
       </Notification>
     );
   };

   export default SaveErrorNotification;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.notification.error.changes_not_saved"
       title: "Message that appears when changes couldn't be saved"
       value: "Error: Changes could not be saved"
   ```

   **Note**: The same pattern applies to all Garden notification components — `<Notification>`, `<Alert>`, and `<GlobalAlert>` do not have a `validationLabel` prop. The status type must be included in the visible message text. This applies to all validation types: whether `type="info"`, `type="error"`, `type="warning"`, or `type="success"`.

"

#### Example 3: Custom inline validation message icon without accessible label

**User**: "Can you review this custom validation message for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { getColor } from "@zendeskgarden/react-theming";
import { MD } from "@zendeskgarden/react-typography";
import { ReactComponent as ErrorIcon } from "@zendeskgarden/svg-icons/src/16/alert-error-stroke.svg";
import { translate as t } from "utils/i18n";

const StyledValidationMessage = styled.div`
  color: ${({ theme }) => getColor({ theme, variable: "foreground.danger" })};
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  align-items: center;
`;

const InlineValidationMessage = () => {
  return (
    <StyledValidationMessage>
      <ErrorIcon />
      <MD>{t("txt.validation.error.username_taken")}</MD>
    </StyledValidationMessage>
  );
};

export default InlineValidationMessage;
```

Translation keys:

```yml
- translation:
    key: "txt.validation.error.username_taken"
    title: "Message that appears when username is already taken"
    value: "Username is already taken"
```

**Your Response**:

"I've identified an accessibility issue with this code:

**Critical issue:**

1. **Validation icon not labeled** (WCAG 2.2 SC 1.1.1 Non-text Content)
   - The error icon conveys important validation state information but has no accessible label. Screen reader users won't know this is an error message — they'll only hear "Username is already taken" without the error context that's implied by the red error icon.

   **Fix Option 1 (preferred)**: Label the icon with `role="img"` and translated `aria-label`, keep message text without status prefix:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { getColor } from "@zendeskgarden/react-theming";
   import { MD } from "@zendeskgarden/react-typography";
   import { ReactComponent as ErrorIcon } from "@zendeskgarden/svg-icons/src/16/alert-error-stroke.svg";
   import { translate as t } from "utils/i18n";

   const StyledValidationMessage = styled.div`
     color: ${({ theme }) =>
       getColor({ theme, variable: "foreground.danger" })};
     display: flex;
     gap: ${({ theme }) => theme.space.xs};
     align-items: center;
   `;

   const InlineValidationMessage = () => {
     return (
       <StyledValidationMessage>
         <ErrorIcon
           role="img"
           aria-label={t("txt.validation.error")}
           aria-hidden="false"
         />
         <MD>{t("txt.validation.error.username_taken")}</MD>
       </StyledValidationMessage>
     );
   };

   export default InlineValidationMessage;
   ```

   Translation keys:

   ```yml
   - translation:
       key: "txt.validation.error"
       title: "[A11Y] Visually-hidden label for the error icon, to communicate message type as error"
       value: "Error"
   - translation:
       key: "txt.validation.error.username_taken"
       title: "Message that appears when username is already taken"
       value: "Username is already taken"
   ```

   **Important**: The translation key title must begin with "[A11Y]" to communicate that the string is not visible in the UI.

   **Fix Option 2 (alternative)**: Hide the icon and include status type in the message text:

   ```tsx
   import React from "react";
   import styled from "styled-components";
   import { getColor } from "@zendeskgarden/react-theming";
   import { MD } from "@zendeskgarden/react-typography";
   import { ReactComponent as ErrorIcon } from "@zendeskgarden/svg-icons/src/16/alert-error-stroke.svg";
   import { translate as t } from "utils/i18n";

   const StyledValidationMessage = styled.div`
     color: ${({ theme }) =>
       getColor({ theme, variable: "foreground.danger" })};
     display: flex;
     gap: ${({ theme }) => theme.space.xs};
     align-items: center;
   `;

   const InlineValidationMessage = () => {
     return (
       <StyledValidationMessage>
         <ErrorIcon aria-hidden="true" />
         <MD>{t("txt.validation.error.username_taken")}</MD>
       </StyledValidationMessage>
     );
   };

   export default InlineValidationMessage;
   ```

   Translation key:

   ```yml
   - translation:
       key: "txt.validation.error.username_taken"
       title: "Message that appears when username is already taken"
       value: "Error: Username is already taken"
   ```

   **Important**: Choose ONE approach, not both. Using both icon label AND text prefix creates redundant announcements for screen reader users (they would hear "Error" twice).

   **Note**: The same pattern applies whether the validation state is error, success, warning, or info — always choose ONE approach to label the icon (either Option 1 or Option 2).

"

### Garden adoption opportunities

#### Example 5: Custom Field validation message component instead of Field.Message

**User**: "Can you review this custom validation component for accessibility?"

```tsx
import React from "react";
import styled from "styled-components";
import { Field, Input } from "@zendeskgarden/react-forms";
import { useId } from "@zendeskgarden/container-utilities";
import { getColor } from "@zendeskgarden/react-theming";
import { ReactComponent as ErrorIcon } from "@zendeskgarden/svg-icons/src/16/alert-error-stroke.svg";
import { translate as t } from "utils/i18n";

const StyledValidationMessage = styled.div`
  color: ${({ theme }) => getColor({ theme, variable: "foreground.danger" })};
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  align-items: center;
`;

const ValidationMessage = ({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) => (
  <StyledValidationMessage id={id}>
    <ErrorIcon
      role="img"
      aria-label={t("txt.validation.error")}
      aria-hidden="false"
    />
    <span>{children}</span>
  </StyledValidationMessage>
);

const SignupForm = () => {
  const messageId = useId();

  return (
    <Field>
      <Field.Label>{t("txt.field.username")}</Field.Label>
      <Input aria-describedby={messageId} />
      <ValidationMessage id={messageId}>
        {t("txt.field.username.validation.error.taken")}
      </ValidationMessage>
    </Field>
  );
};

export default SignupForm;
```

Translation keys:

```yml
- translation:
    key: "txt.validation.error"
    title: "[A11Y] Visually-hidden label for the error icon, to communicate message type as error"
    value: "Error"
- translation:
    key: "txt.field.username"
    title: "Label for the username field"
    value: "Username"
- translation:
    key: "txt.field.username.validation.error.taken"
    title: "Message that appears when username is already taken"
    value: "Username is already taken"
```

**Your Response**:

"I've identified an opportunity to improve this code:

**Minor issue:**

1. **Not using Garden components**
   - The accessibility implementation is correct (icon is properly labeled with `role="img"` and translated `aria-label`), but this code uses a custom styled component instead of Garden's `<Field.Message>`. Using Garden components ensures consistency with the design system, reduces maintenance burden, and provides built-in support for multiple validation states (success, warning, error) with proper icons and styling.

   **Fix with Garden v9+ (preferred)**: Replace the custom component with Garden's `<Field.Message>`:

   ```tsx
   import React from "react";
   import { Field, Input } from "@zendeskgarden/react-forms";
   import { translate as t } from "utils/i18n";

   const SignupForm = () => {
     return (
       <Field>
         <Field.Label>{t("txt.field.username")}</Field.Label>
         <Input />
         <Field.Message
           validation="error"
           validationLabel={t("txt.validation.error")}
         >
           {t("txt.field.username.validation.error.taken")}
         </Field.Message>
       </Field>
     );
   };

   export default SignupForm;
   ```

   **Benefits of using Garden**:
   - Built-in icons for all validation states (success, warning, error)
   - Proper color contrast and styling
   - `validationLabel` prop for accessibility with translation support
   - Consistent with Zendesk design system

   **Note**: With Garden v9+, pass a translated `validationLabel` to
   `Field.Message`. With Garden v8.54+, use the standalone `Message`; with
   older versions, include the status type in the message text.

"

#### Example 6: Using Well component with Icon for error message instead of Alert

**User**: "Can you review this error message for accessibility?"

```tsx
import React from "react";
import { Well } from "@zendeskgarden/react-notifications";
import { ReactComponent as WarningIcon } from "@zendeskgarden/svg-icons/src/16/alert-warning-stroke.svg";
import { translate as t } from "utils/i18n";

const CustomObjectWarningMessage = () => {
  return (
    <Well>
      <WarningIcon
        role="img"
        aria-label={t("txt.validation.warning")}
        aria-hidden="false"
      />
      <Well.Title>{t("txt.errors.limit_reached.title")}</Well.Title>
      <Well.Paragraph>
        {t("txt.errors.limit_reached.description")}
      </Well.Paragraph>
    </Well>
  );
};

export default CustomObjectWarningMessage;
```

Translation keys:

```yml
- translation:
    key: "txt.validation.warning"
    title: "[A11Y] Visually-hidden label for the warning icon, to communicate message type as warning"
    value: "Warning"
- translation:
    key: "txt.warning.limit_reached.title"
    title: "Title of message to show when custom object limit has been reached"
    value: "Plan allows for 2 more objects"
- translation:
    key: "txt.warning.limit_reached.description"
    title: "Description of message to show when custom object limit has been reached"
    value: "Remove 2 objects from this schema to publish."
```

**Your Response**:

"I've identified an opportunity to improve this code:

**Minor issue:**

1. **Using Well for validation message instead of Alert**
   - The accessibility implementation is correct (icon properly labeled with `role="img"` and translated `aria-label`), but the `<Well>` component is designed for grouping related content, not for validation or status messages. Garden's documentation explicitly states: "not intended for validation messages; use Alert instead." Using `<Alert>` ensures proper semantic roles and consistent validation message patterns.

   **Fix**: Replace the Well with Garden's `<Alert>`:

   ```tsx
   import React from "react";
   import { Alert } from "@zendeskgarden/react-notifications";
   import { translate as t } from "utils/i18n";

   const CustomObjectWarningMessage = () => {
     return (
       <Alert type="warning">
         <Alert.Title>{t("txt.warning.limit_reached.title")}</Alert.Title>
         {t("txt.warning.limit_reached.description")}
       </Alert>
     );
   };

   export default CustomObjectWarningMessage;
   ```

   Updated translation key:

   ```yml
   - translation:
       key: "txt.warning.limit_reached.title"
       title: "Title of message to show when custom object limit has been reached"
       value: "Warning: Plan allows for 2 more objects"
   ```

   **Benefits of using Alert**:
   - Built-in icons for all alert types (success, warning, error, info)
   - Decorative status icons are hidden from assistive technology
   - Consistent with Zendesk design system validation patterns
   - Less code to maintain

   **Note**: Garden's `<Alert>` component does not have a
   `validationLabel` prop. Its built-in icon is hidden from assistive
   technology, so include the status type in visible message text when color
   and icon shape would otherwise be the only way to identify it. This applies
   to `info`, `error`, `warning`, and `success` alerts.

"

## Related patterns

**Dynamic announcements**: Validation messages often change dynamically and need screen reader announcements. Read [live-regions.md](./live-regions.md) now for guidance on `role="status"`, `role="alert"`, and `aria-live` attributes.
