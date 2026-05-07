import styles from "./TagChip.module.css";
import { TAG_CHIP_LIMITS } from "./tagChipConfig";
import { useI18n } from "../../../contexts/I18nContext";

/**
 * Reusable component that toggles between edit form and compact chip displaying
 * topics and featured coverages. State is maintained in the parent while this module
 * concentrates markup and edit/remove interactions.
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

  // Read-mode chips support both interactive and static variants without
  // duplicating the edit-mode form styles.
  const variantClassName = variant === "static" ? styles.chipStatic : styles.chipInteractive;

  // Consumer classes extend the base chip/editor styles instead of replacing
  // them, keeping shared spacing and keyboard affordances intact.
  const combinedClassName = [
    className,
    isEditing ? styles.editor : styles.chip,
    isEditing ? null : variantClassName,
  ]
    .filter(Boolean)
    .join(" ");
  const resolvedRemoveAriaLabel = removeAriaLabel || t("buttons.removeItem", {}, "Eliminar elemento");

  // Keep the compact editor keyboard contract aligned with the profile/list
  // editing flows that use this chip.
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
            // Removing a chip must not trigger the chip-level edit/open action.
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

TagChip.defaultProps = {
  label: "",
  isEditing: false,
  draftValue: "",
  placeholder: "",
  maxLength: TAG_CHIP_LIMITS.maxLength,
  confirmLabel: "",
  cancelLabel: "",
  removeAriaLabel: "",
  chipAriaLabel: undefined,
  className: "",
  inputRef: undefined,
  variant: "interactive",
};

export default TagChip;
