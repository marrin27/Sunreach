import EditorField from "./EditorField";

export default function EditorTextInput({
  label,
  helperText,
  errorText,
  fieldClassName,
  ...inputProps
}) {
  return (
    <EditorField
      label={label}
      helperText={helperText}
      errorText={errorText}
      fieldClassName={fieldClassName}
    >
      <input {...inputProps} />
    </EditorField>
  );
}
