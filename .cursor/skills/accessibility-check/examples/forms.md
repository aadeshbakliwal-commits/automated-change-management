# Pattern: Garden Forms

Review Garden forms for labels, instructions, validation relationships, required
state, and grouped-control semantics.

## Implementation

For Garden v9:

- Wrap each control in `Field`.
- Use `Field.Label`, `Field.Hint`, and `Field.Message`; import controls such as
  `Input`, `Textarea`, `Select`, `Checkbox`, and `Radio` separately.
- Do not use placeholder text as the only label.
- Use native `required`, `type`, `autoComplete`, and input constraints where
  applicable. Keep required state visible and programmatically determinable.
- Put persistent instructions in `Field.Hint`; don't hide essential instructions
  in a tooltip.
- Apply the same `validation` state to the control and `Field.Message`. Supply a
  translated `validationLabel` for the message icon.
- Group related checkboxes or radios in `Fieldset` with `Fieldset.Legend`.
- On failed submit, focus an error summary or the first invalid field. Do not
  rely on color or a toast alone.
- Preserve the control's existing value, event handlers, constraints, and
  submission behavior unless the requested fix specifically changes them. Do
  not add `required` or new validation rules merely to demonstrate labeling.

For Garden v8, verify the installed exports. `validationLabel` is available on
`Message` in v8.54+, but older v8 releases use standalone `Label`, `Hint`, and
`Message` rather than the v9 compound form.

## Examples

### Accessibility issues

#### Example 1: Input with placeholder but no label

**User**: "Can you review this email field?"

```tsx
import { Input } from "@zendeskgarden/react-forms";

export const EmailField = () => (
  <Input
    type="email"
    name="email"
    placeholder="name@example.com"
    autoComplete="email"
  />
);
```

**Your response**:

Critical issue:

1. **Input has no accessible label** (WCAG 2.2 SC 1.3.1 Info and
   Relationships; SC 3.3.2 Labels or Instructions; SC 4.1.2 Name, Role, Value)
   - Placeholder text disappears as the user types and does not replace a
     persistent label.

   **Fix for Garden v9**:

   ```tsx
   import { Field, Input } from "@zendeskgarden/react-forms";

   export const EmailField = () => (
     <Field>
       <Field.Label>Email address</Field.Label>
       <Field.Hint>Use the address where you receive support updates.</Field.Hint>
       <Input
         type="email"
         name="email"
         placeholder="name@example.com"
         autoComplete="email"
       />
     </Field>
   );
   ```

   Translate the label and hint with the project's existing localization
   system.

#### Example 2: Validation state not associated with its field

**User**: "This message appears after submit. Is it accessible?"

```tsx
import { Field, Input } from "@zendeskgarden/react-forms";

export const EmailField = ({ hasError }) => (
  <Field>
    <Field.Label>Email address</Field.Label>
    <Input type="email" name="email" />
    {hasError && <div className="error">Enter a valid email address.</div>}
  </Field>
);
```

**Your response**:

Critical issue:

1. **Error is not programmatically associated with the input** (WCAG 2.2 SC
   3.3.1 Error Identification; SC 3.3.2 Labels or Instructions; SC 4.1.2 Name,
   Role, Value)
   - Visual placement alone does not guarantee that assistive technology
     announces the error with the field.

   **Fix for Garden v9**:

   ```tsx
   import { Field, Input } from "@zendeskgarden/react-forms";

   export const EmailField = ({ hasError }) => (
     <Field>
       <Field.Label>Email address</Field.Label>
       <Input
         type="email"
         name="email"
         validation={hasError ? "error" : undefined}
         aria-invalid={hasError || undefined}
       />
       {hasError && (
         <Field.Message validation="error" validationLabel="Error">
           Enter a valid email address.
         </Field.Message>
       )}
     </Field>
   );
   ```

   Use translated values for `validationLabel` and the message. After submit,
   focus the first invalid field or an error summary when several fields fail.
   Confirm with a keyboard and screen reader that the label and error are
   announced together.

#### Example 3: Related checkboxes without a group label

**User**: "Can you review these notification options?"

```tsx
import { Checkbox, Field } from "@zendeskgarden/react-forms";

export const NotificationOptions = () => (
  <>
    <Field>
      <Checkbox>
        <Field.Label>Email</Field.Label>
      </Checkbox>
    </Field>
    <Field>
      <Checkbox>
        <Field.Label>Messaging</Field.Label>
      </Checkbox>
    </Field>
  </>
);
```

**Your response**:

Medium issue:

1. **Related controls have no programmatic group name** (WCAG 2.2 SC 1.3.1
   Info and Relationships; SC 3.3.2 Labels or Instructions)

   **Fix for Garden v9**:

   ```tsx
   import { Checkbox, Field, Fieldset } from "@zendeskgarden/react-forms";

   export const NotificationOptions = () => (
     <Fieldset>
       <Fieldset.Legend>Notification channels</Fieldset.Legend>
       <Field>
         <Checkbox name="channels" value="email">
           <Field.Label>Email</Field.Label>
         </Checkbox>
       </Field>
       <Field>
         <Checkbox name="channels" value="messaging">
           <Field.Label>Messaging</Field.Label>
         </Checkbox>
       </Field>
     </Fieldset>
   );
   ```

## Re-test

- Tab through the form and confirm focus order and visible focus.
- Inspect the accessibility tree for each control's name, description, required
  state, and invalid state.
- Submit invalid values and confirm focus moves predictably.
- Test error announcements with the supported screen-reader/browser matrix;
  record manual tests that were not run.
