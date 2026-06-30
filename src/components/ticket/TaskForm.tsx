import { Button, Field, Textarea } from "@zendesk-ui/react-components";
import { TASK_LIMITS, FORM_ROWS } from "./taskConstants";

interface TaskFormProps {
  taskName: string;
  taskDescription: string;
  taskNameError: boolean;
  taskNameFocused: boolean;
  taskDescriptionFocused: boolean;
  nameInputRef: React.RefObject<HTMLTextAreaElement | null>;
  formRef: React.RefObject<HTMLDivElement | null>;
  onTaskNameChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onTaskDescriptionChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onTaskNameFocus: () => void;
  onTaskNameBlur: () => void;
  onTaskDescriptionFocus: () => void;
  onTaskDescriptionBlur: () => void;
  onCancel: () => void;
  onSave: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  containerStyle?: React.CSSProperties;
}

export default function TaskForm({
  taskName,
  taskDescription,
  taskNameError,
  taskNameFocused,
  taskDescriptionFocused,
  nameInputRef,
  formRef,
  onTaskNameChange,
  onTaskDescriptionChange,
  onTaskNameFocus,
  onTaskNameBlur,
  onTaskDescriptionFocus,
  onTaskDescriptionBlur,
  onCancel,
  onSave,
  onKeyDown,
  containerStyle,
}: TaskFormProps) {
  const nameCharsRemaining = TASK_LIMITS.MAX_NAME_LENGTH - taskName.length;
  const descCharsRemaining =
    TASK_LIMITS.MAX_DESCRIPTION_LENGTH - taskDescription.length;

  return (
    <div
      ref={formRef}
      style={{
        margin: "8px 20px",
        padding: "16px 20px",
        borderRadius: "4px",
        border: "1px solid #E9EBED",
        ...containerStyle,
      }}
    >
      <Field style={{ marginBottom: "16px" }}>
        <Field.Label>Name</Field.Label>
        <Textarea
          ref={nameInputRef}
          value={taskName}
          onChange={onTaskNameChange}
          onKeyDown={onKeyDown}
          onFocus={onTaskNameFocus}
          onBlur={onTaskNameBlur}
          validation={
            taskNameError
              ? "error"
              : taskNameFocused &&
                  nameCharsRemaining <= TASK_LIMITS.WARNING_THRESHOLD &&
                  taskName.length > 0
                ? "warning"
                : undefined
          }
          minRows={FORM_ROWS.NAME_MIN}
          maxRows={FORM_ROWS.NAME_MAX}
          maxLength={TASK_LIMITS.MAX_NAME_LENGTH}
          autoFocus
        />
        {taskNameError && (
          <Field.Message validation="error">Enter a name.</Field.Message>
        )}
        {taskNameFocused &&
          nameCharsRemaining <= TASK_LIMITS.WARNING_THRESHOLD &&
          taskName.length > 0 && (
            <Field.Message validation="warning">
              {nameCharsRemaining} character
              {nameCharsRemaining !== 1 ? "s" : ""} remaining
            </Field.Message>
          )}
      </Field>
      <Field style={{ marginBottom: "16px" }}>
        <Field.Label>Description (optional)</Field.Label>
        <Textarea
          value={taskDescription}
          onChange={onTaskDescriptionChange}
          onKeyDown={onKeyDown}
          onFocus={onTaskDescriptionFocus}
          onBlur={onTaskDescriptionBlur}
          validation={
            taskDescriptionFocused &&
            descCharsRemaining <= TASK_LIMITS.WARNING_THRESHOLD &&
            taskDescription.length > 0
              ? "warning"
              : undefined
          }
          minRows={FORM_ROWS.DESCRIPTION_MIN}
          maxRows={FORM_ROWS.DESCRIPTION_MAX}
          maxLength={TASK_LIMITS.MAX_DESCRIPTION_LENGTH}
        />
        {taskDescriptionFocused &&
          descCharsRemaining <= TASK_LIMITS.WARNING_THRESHOLD &&
          taskDescription.length > 0 && (
            <Field.Message validation="warning">
              {descCharsRemaining} character
              {descCharsRemaining !== 1 ? "s" : ""} remaining
            </Field.Message>
          )}
      </Field>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
        <Button isBasic onClick={onCancel} type="button">
          Cancel
        </Button>
        <Button onClick={onSave} type="button">
          Save
        </Button>
      </div>
    </div>
  );
}
