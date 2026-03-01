import EditorField from "./EditorField";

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
