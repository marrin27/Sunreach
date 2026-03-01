import EntityEditorModal, {
  EditorField,
  EditorTextInput,
  EditorTextarea,
} from "../EntityEditorModal";
import patternStyles from "../../../shared/styles/EntityEditorPatterns.module.css";
import { LIMITS } from "../../../shared/config/constants";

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
    <EntityEditorModal
      isOpen={isOpen}
      title={title}
      titleId="list-editor-modal-title"
      onRequestClose={onCancel}
      primaryAction={{
        label: confirmLabel,
        onClick: onConfirm,
        disabled: isNameEmpty,
      }}
      secondaryAction={{
        label: "Cancelar",
        onClick: onCancel,
      }}
    >
      <EditorTextInput
        id="list-title"
        type="text"
        label="Título"
        value={safeValues.name}
        maxLength={LIMITS.listTitleMaxLength}
        onChange={(event) =>
          onChange?.({ ...safeValues, name: event.target.value })
        }
        errorText={isNameEmpty ? "El titulo no se puede dejar vacio." : ""}
      />

      <EditorTextarea
        id="list-description"
        label="Descripción"
        value={safeValues.description}
        maxLength={LIMITS.listDescriptionMaxLength}
        onChange={(event) =>
          onChange?.({ ...safeValues, description: event.target.value })
        }
      />

      <EditorField label="Privacidad">
        <div className={patternStyles.radioGroup}>
          <label className={patternStyles.radioOption}>
            <input
              id="visibility-public"
              type="radio"
              name="list-visibility"
              value="public"
              checked={safeValues.visibility === "public"}
              onChange={(event) =>
                onChange?.({ ...safeValues, visibility: event.target.value })
              }
            />
            <span>Pública</span>
          </label>
          <label className={patternStyles.radioOption}>
            <input
              id="visibility-private"
              type="radio"
              name="list-visibility"
              value="private"
              checked={safeValues.visibility === "private"}
              onChange={(event) =>
                onChange?.({ ...safeValues, visibility: event.target.value })
              }
            />
            <span>Privada</span>
          </label>
        </div>
      </EditorField>
    </EntityEditorModal>
  );
}
