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
  if (!layout || typeof layout !== "string") {
    return "";
  }

  return FIELD_LAYOUT_CLASS_BY_VARIANT[layout] ?? "";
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

  const radioGroupName = name ?? id;

  return (
    <EditorField
      key={id}
      labelFor={id}
      errorText={errorText}
      helperText={helperText}
      fieldClassName={fieldClassName}
    >
      <fieldset className={patternStyles.radioGroup}>
        <legend>{label}</legend>
        <div className={patternStyles.radioGroupOptions}>
          {options.map((option, optionIndex) => {
            const optionId = `${id}-option-${optionIndex}`;

            return (
              <label
                key={option.id ?? optionId}
                className={patternStyles.radioOption}
                htmlFor={optionId}
              >
                <input
                  id={optionId}
                  type="radio"
                  name={radioGroupName}
                  value={option.value}
                  checked={value === option.value}
                  onChange={onChange}
                  disabled={disabled || option.disabled}
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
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
    customClassName,
    render,
    ...restProps
  } = fieldConfig;

  const fieldClassName = [buildFieldClassName(layout), customClassName]
    .filter(Boolean)
    .join(" ");

  // Avanzado/transitorio: evitar `render` en nuevos modales estándar.
  if (typeof render === "function") {
    return (
      <Fragment key={id}>{render({ fieldConfig, fieldClassName })}</Fragment>
    );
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
  // Avanzado/transitorio: mantener por compatibilidad, evitar en nuevos modales.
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
