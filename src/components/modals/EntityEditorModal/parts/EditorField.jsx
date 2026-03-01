import { cloneElement, isValidElement } from "react";
import patternStyles from "../../../../shared/styles/EntityEditorPatterns.module.css";
import styles from "./EditorField.module.css";

export default function EditorField({
  label,
  labelFor,
  helperText,
  errorText,
  fieldClassName,
  children,
}) {
  const fieldClassNames = [patternStyles.modalField, fieldClassName]
    .filter(Boolean)
    .join(" ");

  const helperMessageId = labelFor && helperText && !errorText ? `${labelFor}-helper` : null;
  const errorMessageId = labelFor && errorText ? `${labelFor}-error` : null;
  const describedBy = [errorMessageId, helperMessageId].filter(Boolean).join(" ");

  const childWithA11yProps = isValidElement(children)
    ? cloneElement(children, {
        ...(describedBy
          ? {
              "aria-describedby": [
                children.props["aria-describedby"],
                describedBy,
              ]
                .filter(Boolean)
                .join(" "),
            }
          : {}),
        ...(errorText ? { "aria-invalid": true } : {}),
      })
    : children;

  return (
    <div className={fieldClassNames}>
      {label ? <>{labelFor ? <label htmlFor={labelFor}>{label}</label> : <span>{label}</span>}</> : null}
      {childWithA11yProps}
      {errorText ? (
        <p
          className={`${patternStyles.modalHelperText} ${styles.errorText}`.trim()}
          role="alert"
          id={errorMessageId ?? undefined}
        >
          {errorText}
        </p>
      ) : null}
      {!errorText && helperText ? (
        <p className={styles.helperText} id={helperMessageId ?? undefined}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
