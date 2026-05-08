import EditorField from "../EditorField/EditorField";

/**
 * EditorTextInput component.
 *
 * Renders a text input field with label, helper, and error text.
 *
 * @param {Object} props - Component props.
 * @param {string} props.label - Field label.
 * @param {string} [props.helperText] - Helper text.
 * @param {string} [props.errorText] - Error text.
 * @param {string} [props.fieldClassName] - Additional class for field.
 * @param {string} props.id - Input ID.
 * @returns {import("react").ReactElement} The text input.
 */
export default function EditorTextInput({
  label,
  helperText,
  errorText,
  fieldClassName,
  id,
  ...inputProps
}) {
  return (
    <EditorField
      label={label}
      helperText={helperText}
      errorText={errorText}
      fieldClassName={fieldClassName}
      labelFor={id}
    >
      <input id={id} {...inputProps} />
    </EditorField>
  );
}
