import { LIMITS } from "../../shared/config/constants";
import TagChip from "../../components/TagChip";
import editorContentStyles from "../../shared/styles/EntityEditorPatterns.module.css";
import modalStyles from "../../shared/styles/ModalEditor.module.css";
import tagChipStyles from "../../shared/styles/TagList.module.css";

export function ProfileEditModalContent({
  editableProfile,
  setEditableProfile,
  currentCoverPreview,
  currentAvatarPreview,
  buildCropImageStyle,
  styles,
  coverFileInputRef,
  avatarFileInputRef,
  handleCoverFileChange,
  handleAvatarFileChange,
  handleRequestCoverFile,
  handleRequestAvatarFile,
  canAddMoreHighlights,
  handleAddHighlight,
  handleHighlightChange,
  handleRemoveHighlight,
  canAddMoreCoverTags,
  handleAddCoverTag,
  currentCoverTags,
  editingTagIndex,
  tagDraft,
  setTagDraft,
  handleConfirmCoverTag,
  handleCancelCoverTagEditing,
  handleRemoveCoverTag,
  handleStartEditingCoverTag,
  coverTagInputRef,
}) {
  return (
    <>
      <section
        className={`${editorContentStyles.mediaEditor} ${editorContentStyles.mediaEditorFullBleed}`.trim()}
        aria-label="Personaliza las imágenes principales de tu perfil"
      >
        <div className={editorContentStyles.mediaPreviewStage}>
          <div
            className={editorContentStyles.mediaCoverContainer}
            data-has-image={currentCoverPreview ? "true" : "false"}
          >
            <div className={editorContentStyles.modalCoverWrapper}>
              {currentCoverPreview ? (
                <img
                  src={currentCoverPreview}
                  alt="Previsualización del banner"
                  className={editorContentStyles.modalCoverImage}
                  style={buildCropImageStyle(editableProfile.coverCrop)}
                />
              ) : null}
              <button
                type="button"
                className={editorContentStyles.coverActionButton}
                onClick={handleRequestCoverFile}
                aria-label="Cambiar banner"
              >
                <span className={editorContentStyles.coverCameraBadge} aria-hidden="true">
                  <i className="fa-solid fa-camera"></i>
                </span>
              </button>
            </div>
            <input
              ref={coverFileInputRef}
              type="file"
              accept="image/*"
              className={editorContentStyles.hiddenFileInput}
              onChange={handleCoverFileChange}
            />
          </div>

          <div
            className={styles.avatarEditorWrapper}
            data-has-image={currentAvatarPreview ? "true" : "false"}
          >
            <div className={`${styles.avatarContainer} ${styles.modalAvatarContainer}`.trim()}>
              {currentAvatarPreview ? (
                <img
                  src={currentAvatarPreview}
                  alt="Previsualización del avatar"
                  className={styles.avatarImage}
                  style={buildCropImageStyle(editableProfile.avatarCrop)}
                />
              ) : (
                <div className={styles.avatarInitials} aria-hidden="true">
                  <i className="fa-solid fa-camera"></i>
                </div>
              )}
            </div>
            <button
              type="button"
              className={editorContentStyles.avatarActionButton}
              onClick={handleRequestAvatarFile}
              aria-label="Cambiar avatar"
            >
              <span className={editorContentStyles.avatarCameraBadge} aria-hidden="true">
                <i className="fa-solid fa-camera"></i>
              </span>
            </button>
            <input
              ref={avatarFileInputRef}
              type="file"
              accept="image/*"
              className={editorContentStyles.hiddenFileInput}
              onChange={handleAvatarFileChange}
            />
          </div>
        </div>
      </section>

      <label className={`${modalStyles.modalField} ${editorContentStyles.afterMediaEditorField}`.trim()}>
        <span>Nombre</span>
        <input
          type="text"
          value={editableProfile.displayName}
          maxLength={LIMITS.profileNameMaxLength}
          onChange={(event) =>
            setEditableProfile({ ...editableProfile, displayName: event.target.value })
          }
        />
      </label>

      <label className={modalStyles.modalField}>
        <span>Biografía</span>
        <textarea
          value={editableProfile.bio}
          maxLength={LIMITS.profileBioMaxLength}
          onChange={(event) => setEditableProfile({ ...editableProfile, bio: event.target.value })}
        />
      </label>

      <label className={modalStyles.modalField}>
        <span>Ubicación</span>
        <input
          type="text"
          value={editableProfile.location}
          maxLength={LIMITS.profileLocationMaxLength}
          onChange={(event) =>
            setEditableProfile({ ...editableProfile, location: event.target.value })
          }
        />
      </label>

      <label className={modalStyles.modalField}>
        <span>Sitio web</span>
        <input
          type="text"
          value={editableProfile.website}
          onChange={(event) => setEditableProfile({ ...editableProfile, website: event.target.value })}
        />
      </label>

      <label className={modalStyles.modalField}>
        <span>Correo</span>
        <input
          type="email"
          value={editableProfile.email}
          onChange={(event) => setEditableProfile({ ...editableProfile, email: event.target.value })}
        />
      </label>

      <div className={modalStyles.modalField}>
        <div className={editorContentStyles.fieldLabelRow}>
          <span>Reconocimientos</span>
          <button
            type="button"
            className={editorContentStyles.addItemButton}
            onClick={handleAddHighlight}
            disabled={!canAddMoreHighlights}
            aria-disabled={!canAddMoreHighlights || undefined}
            title={
              canAddMoreHighlights
                ? "Añade un nuevo reconocimiento"
                : `Has alcanzado el máximo de ${LIMITS.profileHighlightsMax} reconocimientos`
            }
          >
            <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
          </button>
        </div>
        <ul className={editorContentStyles.editableList}>
          {(editableProfile.highlights ?? []).length === 0 ? (
            <li className={editorContentStyles.editableEmpty}>Añade tu primer reconocimiento.</li>
          ) : (
            editableProfile.highlights.map((highlight, index) => (
              <li key={`editable-highlight-${index}`} className={editorContentStyles.editableItem}>
                <input
                  type="text"
                  value={highlight}
                  onChange={(event) => handleHighlightChange(index, event.target.value)}
                  placeholder="Reconocimiento obtenido"
                  className={editorContentStyles.editableInput}
                />
                <div className={editorContentStyles.editableActions}>
                  <button
                    type="button"
                    className={editorContentStyles.removeItemButton}
                    onClick={() => handleRemoveHighlight(index)}
                    aria-label="Eliminar reconocimiento"
                  >
                    <i className="fa-solid fa-trash" aria-hidden="true"></i>
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className={modalStyles.modalField}>
        <div className={editorContentStyles.fieldLabelRow}>
          <span>Coberturas destacadas</span>
          <button
            type="button"
            className={editorContentStyles.addItemButton}
            onClick={handleAddCoverTag}
            disabled={!canAddMoreCoverTags}
            aria-disabled={!canAddMoreCoverTags || undefined}
            title={
              canAddMoreCoverTags
                ? "Añade una cobertura destacada"
                : "Has alcanzado el máximo de tres coberturas"
            }
          >
            <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
          </button>
        </div>
      </div>

      <div className={styles.coverTagEditor}>
        {currentCoverTags.length === 0 ? (
          <p className={editorContentStyles.editableEmpty}>Añade tus coberturas más relevantes.</p>
        ) : (
          <ul className={tagChipStyles.chipList}>
            {currentCoverTags.map((tag, index) => {
              const isEditingTag = editingTagIndex === index;
              const label = tag?.trim() ?? "";
              return (
                <li key={`editable-tag-${index}`} className={tagChipStyles.chipListItem}>
                  <TagChip
                    label={label || "Cobertura"}
                    isEditing={isEditingTag}
                    draftValue={tagDraft}
                    onDraftChange={setTagDraft}
                    onConfirm={handleConfirmCoverTag}
                    onCancel={handleCancelCoverTagEditing}
                    onRemove={() => handleRemoveCoverTag(index)}
                    onEditRequest={() => handleStartEditingCoverTag(index)}
                    placeholder="Cobertura..."
                    maxLength={LIMITS.tagChipMaxLength}
                    confirmLabel="Guardar"
                    cancelLabel="Cancelar"
                    removeAriaLabel={`Eliminar cobertura ${label || index + 1}`}
                    chipAriaLabel={`Haz clic para editar la cobertura ${label || index + 1}`}
                    inputRef={isEditingTag ? coverTagInputRef : undefined}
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
