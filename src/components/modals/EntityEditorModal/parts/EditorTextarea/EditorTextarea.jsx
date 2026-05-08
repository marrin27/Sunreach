import EditorField from "../EditorField/EditorField";

/**
 * Textarea adapter for the shared entity editor field wrapper.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function EditorTextarea({
  label,
  helperText,
  errorText,
  fieldClassName,
  id,
  ...textareaProps
}) {
  return (
    <EditorField
      label={label}
      helperText={helperText}
      errorText={errorText}
      fieldClassName={fieldClassName}
      labelFor={id}
    >
      <textarea id={id} {...textareaProps} />
    </EditorField>
  );
}
