import PropTypes from "prop-types";
import styles from "./TagChip.module.css";
import { LIMITS } from "../../../shared/constants/constants";
import { useI18n } from "../../../shared/contexts/I18nContext";

/**
 * Componente reutilizable que alterna entre el formulario de edición y la
 * pastilla compacta que muestra temáticas y coberturas destacadas. El estado
 * se mantiene en el padre mientras este módulo concentra el marcado y las
 * interacciones de edición/eliminación.
 */
const TagChip = ({
  label,
  isEditing,
  draftValue,
  onDraftChange,
  onConfirm,
  onCancel,
  onRemove,
  onEditRequest,
  placeholder,
  maxLength,
  confirmLabel,
  cancelLabel,
  removeAriaLabel,
  chipAriaLabel,
  className,
  inputRef,
  variant,
}) => {
  const { t } = useI18n();
  // Determina el estilo visual aplicado cuando la pastilla está en modo lectura.
  const variantClassName = variant === "static" ? styles.chipStatic : styles.chipInteractive;
  // Permite mezclar los estilos del consumidor con los del componente base.
  const combinedClassName = [
    className,
    isEditing ? styles.editor : styles.chip,
    isEditing ? null : variantClassName,
  ]
    .filter(Boolean)
    .join(" ");
  const resolvedRemoveAriaLabel = removeAriaLabel || t("buttons.removeItem", {}, "Eliminar elemento");

  // Reproduce los atajos de teclado usados previamente (Enter confirma, Escape cancela).
  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!draftValue.trim()) {
        return;
      }
      onConfirm?.();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onCancel?.();
    }
  };

  if (isEditing) {
    const confirmDisabled = !draftValue.trim();
    const resolvedCancelLabel = cancelLabel || t("buttons.cancel", {}, "Cancelar");
    const resolvedConfirmLabel = confirmLabel || t("buttons.save", {}, "Guardar");
    return (
      <div className={combinedClassName}>
        <input
          ref={inputRef}
          type="text"
          value={draftValue}
          onChange={(event) => onDraftChange?.(event.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          onKeyDown={handleKeyDown}
        />
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
          >
            {resolvedCancelLabel}
          </button>
          <button
            type="button"
            className={styles.confirmButton}
            onClick={onConfirm}
            disabled={confirmDisabled}
          >
            {resolvedConfirmLabel}
          </button>
        </div>
      </div>
    );
  }

  if (!label) {
    return null;
  }

  return (
    <div
      className={combinedClassName}
      role={onEditRequest ? "button" : undefined}
      tabIndex={onEditRequest ? 0 : undefined}
      onClick={onEditRequest}
      onKeyDown={(event) => {
        if (!onEditRequest) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onEditRequest();
        }
      }}
      aria-label={chipAriaLabel}
      title={chipAriaLabel}
    >
      <span className={styles.label}>{label}</span>
      {onRemove ? (
        <button
          type="button"
          className={styles.remove}
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          aria-label={resolvedRemoveAriaLabel}
        >
          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      ) : null}
    </div>
  );
};

TagChip.propTypes = {
  label: PropTypes.string,
  isEditing: PropTypes.bool,
  draftValue: PropTypes.string,
  onDraftChange: PropTypes.func,
  onConfirm: PropTypes.func,
  onCancel: PropTypes.func,
  onRemove: PropTypes.func,
  onEditRequest: PropTypes.func,
  placeholder: PropTypes.string,
  maxLength: PropTypes.number,
  confirmLabel: PropTypes.string,
  cancelLabel: PropTypes.string,
  removeAriaLabel: PropTypes.string,
  chipAriaLabel: PropTypes.string,
  className: PropTypes.string,
  inputRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({ current: PropTypes.any }),
  ]),
  variant: PropTypes.oneOf(["interactive", "static"]),
};

TagChip.defaultProps = {
  label: "",
  isEditing: false,
  draftValue: "",
  placeholder: "",
  maxLength: LIMITS.tagChipMaxLength,
  confirmLabel: "",
  cancelLabel: "",
  removeAriaLabel: "",
  chipAriaLabel: undefined,
  className: "",
  inputRef: undefined,
  variant: "interactive",
};

export default TagChip;
