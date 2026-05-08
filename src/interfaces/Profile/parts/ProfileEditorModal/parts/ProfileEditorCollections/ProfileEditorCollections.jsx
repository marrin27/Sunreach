import {
  EditorAddButton,
  EditorEditableActions,
  EditorEditableInput,
  EditorEditableItem,
  EditorEditableList,
  EditorEmptyMessage,
  EditorField,
  EditorFieldHeader,
  EditorRemoveButton,
} from "../../../../../../components/modals/EntityEditorModal";
import TagChip, { TagChipList } from "../../../../../../components/uiUtils/TagChip";
import { TAG_CHIP_LIMITS } from "../../../../../../components/uiUtils/TagChip/tagChipConfig";
import styles from "./ProfileEditorCollections.module.css";

/**
 * Renders editable profile collections: recognitions and coverage tags.
 *
 * Collection state is owned by `useProfileEditorForm`; this part only renders
 * the shared editor controls and forwards user actions.
 *
 * @param {Object} props - Collections props.
 * @param {Object} props.collections - Collection state and handlers.
 * @param {Object} props.editableProfile - Editable profile draft.
 * @param {Function} props.t - Translation function.
 * @returns {import("react").ReactElement} Profile collection editor.
 */
export default function ProfileEditorCollections({
  collections,
  editableProfile,
  t,
}) {
  return (
    <>
      <EditorField>
        <EditorFieldHeader label={t("profile.recognitions", {}, "Reconocimientos")}>
          <EditorAddButton
            onClick={collections.handleAddHighlight}
            disabled={!collections.canAddMoreHighlights}
          >
            {t("profile.addHighlight", {}, "AÃ±adir")}
          </EditorAddButton>
        </EditorFieldHeader>
        <EditorEditableList>
          {(editableProfile.highlights ?? []).length === 0 ? (
            <EditorEmptyMessage>
              {t("profile.addRecognition", {}, "AÃ±ade tu primer reconocimiento.")}
            </EditorEmptyMessage>
          ) : (
            editableProfile.highlights.map((highlight, index) => (
              <EditorEditableItem key={`editable-highlight-${index}`}>
                <EditorEditableInput
                  type="text"
                  value={highlight}
                  onChange={(event) =>
                    collections.handleHighlightChange(index, event.target.value)
                  }
                  placeholder={t("profile.recognitionPlaceholder", {}, "Reconocimiento obtenido")}
                />
                <EditorEditableActions>
                  <EditorRemoveButton
                    onClick={() => collections.handleRemoveHighlight(index)}
                    label={t("profile.removeRecognition", {}, "Eliminar reconocimiento")}
                  />
                </EditorEditableActions>
              </EditorEditableItem>
            ))
          )}
        </EditorEditableList>
      </EditorField>

      <EditorField>
        <EditorFieldHeader label={t("profile.highlights", {}, "Coberturas destacadas")}>
          <EditorAddButton
            onClick={collections.handleAddCoverTag}
            disabled={!collections.canAddMoreCoverTags}
          >
            {t("profile.addHighlight", {}, "AÃ±adir")}
          </EditorAddButton>
        </EditorFieldHeader>
      </EditorField>

      <div className={styles.coverTagEditor}>
        {collections.currentCoverTags.length === 0 ? (
          <EditorEmptyMessage as="p">
            {t("profile.emptyCoverTags", {}, "AÃ±ade tus coberturas mÃ¡s relevantes.")}
          </EditorEmptyMessage>
        ) : (
          <TagChipList>
            {collections.currentCoverTags.map((tag, index) => {
              const isEditingTag = collections.editingTagIndex === index;
              const label = tag?.trim() ?? "";
              return (
                <TagChipList.Item key={`editable-tag-${index}`}>
                  <TagChip
                    // Empty drafts still render a chip label so the edit control
                    // remains visible while the user is creating a new tag.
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
                </TagChipList.Item>
              );
            })}
          </TagChipList>
        )}
      </div>
    </>
  );
}
