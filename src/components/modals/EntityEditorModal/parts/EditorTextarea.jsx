import EditorField from "./EditorField";

export default function EditorTextarea({
  label,
  helperText,
  errorText,
  fieldClassName,
  ...textareaProps
}) {
  return (
    <EditorField
      label={label}
      helperText={helperText}
      errorText={errorText}
      fieldClassName={fieldClassName}
    >
      <textarea {...textareaProps} />
    </EditorField>
  );
}
