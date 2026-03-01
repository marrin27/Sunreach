import EditorField from "./EditorField";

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
