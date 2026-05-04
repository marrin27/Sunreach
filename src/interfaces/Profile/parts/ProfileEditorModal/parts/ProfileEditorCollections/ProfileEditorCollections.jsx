import { EditorField } from "../../../../../../components/modals/EntityEditorModal";
import TagChip from "../../../../../../components/uiUtils/TagChip";
import { TAG_CHIP_LIMITS } from "../../../../../../components/uiUtils/TagChip/tagChipConfig";
import entityEditorPatterns from "../../../../../../styles/EntityEditorPatterns.module.css";
import tagChipStyles from "../../../../../../styles/TagList.module.css";
import partStyles from "../../ProfileEditorModal.module.css";

export default function ProfileEditorCollections({
  collections,
  editableProfile,
  t,
}) {
  return (
    <>
      <EditorField>
        <div className={entityEditorPatterns.fieldLabelRow}>
          <span>{t("profile.recognitions", {}, "Reconocimientos")}</span>
          <button
            type="button"
            className={entityEditorPatterns.addItemButton}
            onClick={collections.handleAddHighlight}
            disabled={!collections.canAddMoreHighlights}
          >
            <i className="fa-solid fa-plus" aria-hidden="true"></i>{" "}
            {t("profile.addHighlight", {}, "Añadir")}
          </button>
        </div>
        <ul className={entityEditorPatterns.editableList}>
          {(editableProfile.highlights ?? []).length === 0 ? (
            <li className={entityEditorPatterns.editableEmpty}>
              {t("profile.addRecognition", {}, "Añade tu primer reconocimiento.")}
            </li>
          ) : (
            editableProfile.highlights.map((highlight, index) => (
              <li key={`editable-highlight-${index}`} className={entityEditorPatterns.editableItem}>
                <input
                  type="text"
                  value={highlight}
                  onChange={(event) =>
                    collections.handleHighlightChange(index, event.target.value)
                  }
                  placeholder={t("profile.recognitionPlaceholder", {}, "Reconocimiento obtenido")}
                  className={entityEditorPatterns.editableInput}
                />
                <div className={entityEditorPatterns.editableActions}>
                  <button
                    type="button"
                    className={entityEditorPatterns.removeItemButton}
                    onClick={() => collections.handleRemoveHighlight(index)}
                    aria-label={t("profile.removeRecognition", {}, "Eliminar reconocimiento")}
                  >
                    <i className="fa-solid fa-trash" aria-hidden="true"></i>
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </EditorField>

      <EditorField>
        <div className={entityEditorPatterns.fieldLabelRow}>
          <span>{t("profile.highlights", {}, "Coberturas destacadas")}</span>
          <button
            type="button"
            className={entityEditorPatterns.addItemButton}
            onClick={collections.handleAddCoverTag}
            disabled={!collections.canAddMoreCoverTags}
          >
            <i className="fa-solid fa-plus" aria-hidden="true"></i>{" "}
            {t("profile.addHighlight", {}, "Añadir")}
          </button>
        </div>
      </EditorField>

      <div className={partStyles.coverTagEditor}>
        {collections.currentCoverTags.length === 0 ? (
          <p className={entityEditorPatterns.editableEmpty}>
            {t("profile.emptyCoverTags", {}, "Añade tus coberturas más relevantes.")}
          </p>
        ) : (
          <ul className={tagChipStyles.chipList}>
            {collections.currentCoverTags.map((tag, index) => {
              const isEditingTag = collections.editingTagIndex === index;
              const label = tag?.trim() ?? "";
              return (
                <li key={`editable-tag-${index}`} className={tagChipStyles.chipListItem}>
                  <TagChip
                    label={label || t("profile.coverageLabel", {}, "Cobertura")}
                    isEditing={isEditingTag}
                    draftValue={collections.tagDraft}
                    onDraftChange={collections.setTagDraft}
                    onConfirm={collections.handleConfirmCoverTag}
                    onCancel={collections.handleCancelCoverTagEditing}
                    onRemove={() => collections.handleRemoveCoverTag(index)}
                    onEditRequest={() => collections.handleStartEditingCoverTag(index)}
                    placeholder={t("profile.coveragePlaceholder", {}, "Cobertura...")}
                    maxLength={TAG_CHIP_LIMITS.maxLength}
                    confirmLabel={t("buttons.save", {}, "Guardar")}
                    cancelLabel={t("buttons.cancel", {}, "Cancelar")}
                    removeAriaLabel={t(
                      "profile.removeCoverageAria",
                      { name: label || index + 1 },
                      `Eliminar cobertura ${label || index + 1}`
                    )}
                    chipAriaLabel={t(
                      "profile.editCoverageAria",
                      { name: label || index + 1 },
                      `Haz clic para editar la cobertura ${label || index + 1}`
                    )}
                    inputRef={isEditingTag ? collections.coverTagInputRef : undefined}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}

