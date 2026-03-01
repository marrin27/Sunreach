import modalStyles from "../../../../shared/styles/ModalEditor.module.css";
import styles from "./EditorField.module.css";

export default function EditorField({
  label,
  helperText,
  errorText,
  fieldClassName,
  children,
}) {
  const fieldClassNames = [modalStyles.modalField, fieldClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={fieldClassNames}>
      {label ? <span>{label}</span> : null}
      {children}
      {errorText ? (
        <p className={`${modalStyles.modalHelperText} ${styles.errorText}`.trim()} role="alert">
          {errorText}
        </p>
      ) : null}
      {!errorText && helperText ? (
        <p className={styles.helperText}>{helperText}</p>
      ) : null}
    </div>
  );
}
