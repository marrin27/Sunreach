import { Fragment } from "react";
import patternStyles from "../../../shared/styles/EntityEditorPatterns.module.css";
import { EditorField, EditorTextarea, EditorTextInput } from "./parts";
import formStyles from "./EntityEditorForm.module.css";

const FIELD_LAYOUT_CLASS_BY_VARIANT = {
  standard: "",
  afterMedia: patternStyles.afterMediaEditorField,
  fullBleed: formStyles.fieldFullBleed,
  compact: formStyles.fieldCompact,
};

function buildFieldClassName(layout) {
  if (!layout) {
    return "";
  }

  if (typeof layout === "string") {
    return FIELD_LAYOUT_CLASS_BY_VARIANT[layout] ?? "";
  }

  const layoutVariant = layout.layoutVariant ?? layout.variant ?? "standard";

  const classNames = [
    FIELD_LAYOUT_CLASS_BY_VARIANT[layoutVariant] ?? "",
    layout.fullBleed ? formStyles.fieldFullBleed : "",
    layout.compact ? formStyles.fieldCompact : "",
    layout.customClassName,
  ];

  return classNames.filter(Boolean).join(" ");
}

function renderRadioField(fieldConfig, fieldClassName) {
  const {
    id,
    label,
    value,
    onChange,
    errorText,
    helperText,
    options = [],
    name,
    disabled,
  } = fieldConfig;

  return (
    <EditorField
      key={id}
      label={label}
      errorText={errorText}
      helperText={helperText}
      fieldClassName={fieldClassName}
    >
      <div className={patternStyles.radioGroup}>
        {options.map((option) => (
          <label key={option.id ?? `${id}-${option.value}`} className={patternStyles.radioOption}>
            <input
              type="radio"
              name={name ?? id}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              disabled={disabled || option.disabled}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </EditorField>
  );
}

function renderFieldByType(fieldConfig) {
  const {
    id,
    type = "text",
    label,
    value,
    onChange,
    maxLength,
    placeholder,
    errorText,
    helperText,
    layout,
    render,
    ...restProps
  } = fieldConfig;

  const fieldClassName = buildFieldClassName(layout);

  if (typeof render === "function") {
    return <Fragment key={id}>{render({ fieldConfig, fieldClassName })}</Fragment>;
  }

  if (type === "textarea") {
    return (
      <EditorTextarea
        key={id}
        id={id}
        label={label}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        placeholder={placeholder}
        errorText={errorText}
        helperText={helperText}
        fieldClassName={fieldClassName}
        {...restProps}
      />
    );
  }

  if (type === "radio") {
    return renderRadioField(fieldConfig, fieldClassName);
  }

  return (
    <EditorTextInput
      key={id}
      id={id}
      type={type}
      label={label}
      value={value}
      onChange={onChange}
      maxLength={maxLength}
      placeholder={placeholder}
      errorText={errorText}
      helperText={helperText}
      fieldClassName={fieldClassName}
      {...restProps}
    />
  );
}

export default function EntityEditorForm({
  fields = [],
  beforeFields,
  afterFields,
  children,
}) {
  return (
    <>
      {beforeFields}
      {fields.map((field) => renderFieldByType(field))}
      {children}
      {afterFields}
    </>
  );
}
