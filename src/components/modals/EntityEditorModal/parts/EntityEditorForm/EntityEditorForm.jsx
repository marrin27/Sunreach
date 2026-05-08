import EditorField from "../EditorField/EditorField";
import EditorTextarea from "../EditorTextarea/EditorTextarea";
import EditorTextInput from "../EditorTextInput/EditorTextInput";
import formStyles from "./EntityEditorForm.module.css";

const FIELD_LAYOUT_CLASS_BY_VARIANT = {
  standard: "",
  afterMedia: formStyles.afterMediaEditorField,
  fullBleed: formStyles.fieldFullBleed,
  compact: formStyles.fieldCompact,
};

/**
 * Maps a field layout variant to the CSS class used by editor patterns.
 *
 * @param {string} layout Layout variant from a field descriptor.
 * @returns {string}
 */
function buildFieldClassName(layout) {
  if (!layout || typeof layout !== "string") {
    return "";
  }

  return FIELD_LAYOUT_CLASS_BY_VARIANT[layout] ?? "";
}

/**
 * Renders a radio group through the shared editor field wrapper.
 *
 * @param {Object} fieldConfig Field descriptor.
 * @param {string} fieldClassName Resolved field wrapper class.
 * @returns {JSX.Element}
 */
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
      <fieldset className={formStyles.radioGroup}>
        <legend>{label}</legend>
        <div className={formStyles.radioGroupOptions}>
          {options.map((option, optionIndex) => {
            const optionId = `${id}-option-${optionIndex}`;

            return (
              <label
                key={option.id ?? optionId}
                className={formStyles.radioOption}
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

/**
 * Renders one field descriptor using the editor modal field adapters.
 *
 * @param {Object} fieldConfig Field descriptor.
 * @returns {JSX.Element}
 */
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
    ...restProps
  } = fieldConfig;

  const fieldClassName = [buildFieldClassName(layout), customClassName]
    .filter(Boolean)
    .join(" ");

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

/**
 * Renders declarative field descriptors inside an entity editor modal.
 *
 * This form component keeps modal consumers data-driven: each feature provides
 * field descriptors while the shared editor owns layout variants and common
 * field accessibility.
 *
 * @param {Object} props
 * @param {Array<Object>} [props.fields=[]] Field descriptors to render.
 * @param {React.ReactNode} [props.beforeFields] Optional content before fields.
 * @param {React.ReactNode} [props.afterFields] Optional content after fields.
 * @returns {JSX.Element}
 */
export default function EntityEditorForm({
  fields = [],
  beforeFields,
  afterFields,
}) {
  return (
    <>
      {beforeFields}
      {fields.map((field) => renderFieldByType(field))}
      {afterFields}
    </>
  );
}
