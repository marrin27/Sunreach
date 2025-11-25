import IconButton from "../IconButton";
import profileStyles from "../../interfaces/Profile/Profile.module.css";
import listasStyles from "../../interfaces/Listas/Listas.module.css";
import { LIMITS } from "../../shared/config/constants";

export default function ListEditorModal({
  isOpen,
  title,
  values,
  onChange,
  onCancel,
  onConfirm,
  confirmLabel,
}) {
  if (!isOpen) {
    return null;
  }

  const safeValues = {
    name: "",
    description: "",
    visibility: "public",
    ...values,
  };
  const isNameEmpty = !safeValues.name?.trim();

  return (
    <div
      className={profileStyles.modalBackdrop}
      onClick={(event) => event.stopPropagation()}
      role="presentation"
    >
      <div
        className={profileStyles.modalContent}
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={profileStyles.modalHeader}>
          <h2>{title}</h2>
          <IconButton
            className={profileStyles.modalCloseButton}
            icon="fa-solid fa-xmark"
            label="Cerrar"
            onClick={onCancel}
          />
        </header>

        <div className={profileStyles.modalBody}>
          <label className={profileStyles.modalField}>
            <span>Título</span>
            <input
              type="text"
              value={safeValues.name}
              maxLength={LIMITS.listTitleMaxLength}
              onChange={(event) =>
                onChange?.({ ...safeValues, name: event.target.value })
              }
            />
          </label>

          {isNameEmpty ? (
            <p className={profileStyles.modalHelperText} role="alert">
              El titulo no se puede dejar vacio.
            </p>
          ) : null}

          <label className={profileStyles.modalField}>
            <span>Descripción</span>
            <textarea
              value={safeValues.description}
              maxLength={LIMITS.listDescriptionMaxLength}
              onChange={(event) =>
                onChange?.({ ...safeValues, description: event.target.value })
              }
            />
          </label>

          <label className={profileStyles.modalField}>
            <span>Privacidad</span>
            <div className={listasStyles.radioGroup}>
              <label className={listasStyles.radioOption}>
                <input
                  type="radio"
                  name="edit-visibility"
                  value="public"
                  checked={safeValues.visibility === "public"}
                  onChange={(event) =>
                    onChange?.({ ...safeValues, visibility: event.target.value })
                  }
                />
                <span>Pública</span>
              </label>
              <label className={listasStyles.radioOption}>
                <input
                  type="radio"
                  name="edit-visibility"
                  value="private"
                  checked={safeValues.visibility === "private"}
                  onChange={(event) =>
                    onChange?.({ ...safeValues, visibility: event.target.value })
                  }
                />
                <span>Privada</span>
              </label>
            </div>
          </label>
        </div>

        <footer className={profileStyles.modalFooter}>
          <button className={profileStyles.modalCancelButton} onClick={onCancel}>
            Cancelar
          </button>

          <button
            className={profileStyles.modalSaveButton}
            onClick={onConfirm}
            disabled={isNameEmpty}
            aria-disabled={isNameEmpty}
          >
            {confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
