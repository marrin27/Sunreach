import { useState } from "react";
import IconButton from "../../uiUtils/IconButton";
import ConfirmationDialog from "../../uiUtils/ConfirmationDialog";
import modalStyles from "../../../shared/styles/ModalEditor.module.css";
import { useI18n } from "../../../shared/contexts/I18nContext";

/**
 * Shell del modal:
 * - backdrop
 * - contenedor/marco
 * - header
 * - body (estructura + scroll)
 * - footer con acciones
 *
 * Patrones de contenido (campos, inputs, radios y variantes de bloques de edición)
 * viven en `src/shared/styles/EntityEditorPatterns.module.css` y se consumen desde
 * `EntityEditorForm`, `EditorField` y consumidores específicos como `ListEditorModal`.
 */

export default function EntityEditorModal({
  isOpen,
  title,
  titleId,
  onRequestClose,
  primaryAction,
  secondaryAction,
  isSaving = false,
  showFooter,
  onSave,
  saveLabel = "",
  closeConfirmTitle,
  closeConfirmDescription,
  closeConfirmLabel = "",
  closeCancelLabel = "",
  children,
  isSaveDisabled = false,
}) {
  const { t } = useI18n();
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);

  if (!isOpen) {
    return null;
  }

  const hasCloseConfirmation = Boolean(closeConfirmTitle && closeConfirmDescription);
  const resolvedSaveLabel = saveLabel || t("buttons.saveChanges", {}, "Guardar cambios");
  const resolvedCloseConfirmLabel = closeConfirmLabel || t("buttons.close", {}, "Cerrar");
  const resolvedCloseCancelLabel = closeCancelLabel || t("buttons.cancel", {}, "Cancelar");
  const fallbackPrimaryAction = onSave
    ? {
        label: resolvedSaveLabel,
        onClick: onSave,
        disabled: isSaveDisabled,
      }
    : null;
  const resolvedPrimaryAction = primaryAction ?? fallbackPrimaryAction;
  const shouldRenderFooter = showFooter ?? Boolean(resolvedPrimaryAction || secondaryAction);

  const primaryLabel = isSaving
    ? t("buttons.saving", {}, "Guardando...")
    : resolvedPrimaryAction?.label;
  const isPrimaryDisabled = Boolean(isSaving || resolvedPrimaryAction?.disabled);
  const isSecondaryDisabled = Boolean(isSaving || secondaryAction?.disabled);

  const handleRequestClose = () => {
    if (!hasCloseConfirmation) {
      onRequestClose?.();
      return;
    }
    setIsCloseConfirmOpen(true);
  };

  const handleConfirmClose = () => {
    setIsCloseConfirmOpen(false);
    onRequestClose?.();
  };

  return (
    <>
      <div className={modalStyles.modalBackdrop}>
        <div className={modalStyles.modalContent} role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <header className={modalStyles.modalHeader}>
            <h2 id={titleId}>{title}</h2>
            <IconButton
              className={modalStyles.modalCloseButton}
              icon="fa-solid fa-xmark"
              label={t("buttons.closeEditor", {}, "Cerrar editor")}
              onClick={handleRequestClose}
            />
          </header>

          <div className={modalStyles.modalBody}>{children}</div>

          {shouldRenderFooter ? (
            <footer className={modalStyles.modalFooter}>
              {secondaryAction ? (
                <button
                  type="button"
                  className={modalStyles.modalCancelButton}
                  onClick={secondaryAction.onClick}
                  disabled={isSecondaryDisabled}
                  aria-disabled={isSecondaryDisabled || undefined}
                >
                  {secondaryAction.label}
                </button>
              ) : null}

              {resolvedPrimaryAction ? (
                <button
                  type="button"
                  className={modalStyles.modalSaveButton}
                  onClick={resolvedPrimaryAction.onClick}
                  disabled={isPrimaryDisabled}
                  aria-disabled={isPrimaryDisabled || undefined}
                  aria-busy={isSaving || undefined}
                >
                  {primaryLabel}
                </button>
              ) : null}
            </footer>
          ) : null}
        </div>
      </div>

      {hasCloseConfirmation ? (
        <ConfirmationDialog
          isOpen={isCloseConfirmOpen}
          title={closeConfirmTitle}
          description={closeConfirmDescription}
          confirmLabel={resolvedCloseConfirmLabel}
          cancelLabel={resolvedCloseCancelLabel}
          onCancel={() => setIsCloseConfirmOpen(false)}
          onConfirm={handleConfirmClose}
        />
      ) : null}
    </>
  );
}
