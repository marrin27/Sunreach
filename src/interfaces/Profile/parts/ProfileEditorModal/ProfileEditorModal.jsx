import { useCallback, useEffect, useRef, useState } from "react";

import EntityEditorModal, {
  EditorField,
  EditorTextInput,
  EditorTextarea,
} from "../../../../components/modals/EntityEditorModal";
import { MediaCropModal } from "../../../../components/modals/MediaCropModal";
import TagChip from "../../../../components/uiUtils/TagChip";
import { LIMITS } from "../../../../shared/config/constants";
import useModalState from "../../../../shared/hooks/useModalState";
import tagChipStyles from "../../../../shared/styles/TagList.module.css";
import entityEditorPatterns from "../../../../shared/styles/EntityEditorPatterns.module.css";
import {
  addCoverTagDraft,
  applyConfirmedCrop,
  buildEditableProfileSnapshot,
  cancelCoverTagDraft,
  confirmCoverTagDraft,
  MAX_PROFILE_TAGS,
  removeCoverTag,
  syncProfilePreviews,
} from "../../ProfileEditor.logic";
import partStyles from "./ProfileEditorModal.module.css";
import { AVATAR_CROP_OPTIONS, COVER_CROP_OPTIONS } from "./ProfileEditorModal.data";

export default function ProfileEditorModal({ isOpen, onRequestClose, profile, onSave }) {
  const avatarFileInputRef = useRef(null);
  const coverFileInputRef = useRef(null);
  const coverTagInputRef = useRef(null);
  const [editableProfile, setEditableProfile] = useState(() => buildEditableProfileSnapshot(profile));
  const [editingTagIndex, setEditingTagIndex] = useState(null);
  const [tagDraft, setTagDraft] = useState("");
  const [tagInitialValue, setTagInitialValue] = useState("");
  const { preset: profileCropModal, openModal: openProfileCropModalState, closeModal: closeProfileCropModalState } = useModalState();

  const currentCoverPreview = editableProfile.coverPreview ?? profile?.coverImage ?? null;
  const currentAvatarPreview = editableProfile.avatarPreview ?? profile?.avatarUrl ?? null;
  const currentCoverTags = editableProfile.tags ?? [];
  const canAddMoreCoverTags = currentCoverTags.length < MAX_PROFILE_TAGS;
  const canAddMoreHighlights = (editableProfile.highlights ?? []).length < LIMITS.profileHighlightsMax;

  const buildCropImageStyle = useCallback((crop) => {
    if (!crop?.rect) {
      return undefined;
    }
    const centerX = (crop.rect.x + crop.rect.width / 2) * 100;
    const centerY = (crop.rect.y + crop.rect.height / 2) * 100;
    const style = { transformOrigin: `${centerX}% ${centerY}%` };
    if (crop.zoom && crop.zoom !== 1) {
      style.transform = `scale(${crop.zoom})`;
    }
    return style;
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setEditableProfile(buildEditableProfileSnapshot(profile));
    }
  }, [profile, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setEditableProfile((currentProfile) => syncProfilePreviews(currentProfile, profile));
  }, [isOpen, profile]);

  useEffect(() => {
    if (editingTagIndex != null) {
      coverTagInputRef.current?.focus();
    }
  }, [editingTagIndex]);

  useEffect(() => {
    const totalTags = editableProfile.tags?.length ?? 0;
    if (editingTagIndex != null && editingTagIndex >= totalTags) {
      setEditingTagIndex(null);
      setTagDraft("");
      setTagInitialValue("");
    }
  }, [editableProfile.tags, editingTagIndex]);

  const handleOpenProfileCropModal = useCallback((type, previewUrl, name, file) => {
    const aspectOptions = type === "avatar" ? AVATAR_CROP_OPTIONS : COVER_CROP_OPTIONS;
    openProfileCropModalState({
      type,
      previewUrl,
      name,
      file,
      aspectOptions,
      autoOption: aspectOptions[0] ?? null,
      selectionShape: type === "avatar" ? "circle" : "rect",
      initialCrop: null,
    });
  }, [openProfileCropModalState]);

  const handleAvatarFileChange = useCallback((event) => {
    const inputNode = event.target;
    const file = inputNode?.files?.[0] ?? null;
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      inputNode.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleOpenProfileCropModal("avatar", reader.result, file.name, file);
      }
    };
    reader.readAsDataURL(file);
    inputNode.value = "";
  }, [handleOpenProfileCropModal]);

  const handleCoverFileChange = useCallback((event) => {
    const inputNode = event.target;
    const file = inputNode?.files?.[0] ?? null;
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      inputNode.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleOpenProfileCropModal("cover", reader.result, file.name, file);
      }
    };
    reader.readAsDataURL(file);
    inputNode.value = "";
  }, [handleOpenProfileCropModal]);

  const handleSave = useCallback(() => {
    const sanitizedHighlights = Array.isArray(editableProfile.highlights)
      ? editableProfile.highlights.map((highlight) => highlight.trim()).filter(Boolean)
      : [];
    const sanitizedTags = Array.isArray(editableProfile.tags)
      ? editableProfile.tags.map((tag) => tag.trim()).filter(Boolean)
      : [];
    const { avatarPreview, coverPreview, avatarFile, coverFile, ...profileFields } = editableProfile;
    const updatedProfile = {
      ...profile,
      ...profileFields,
      avatarUrl: avatarPreview ?? null,
      coverImage: coverPreview ?? profile?.coverImage ?? null,
      highlights: sanitizedHighlights,
      tags: sanitizedTags,
    };

    onSave(updatedProfile);
    onRequestClose();
  }, [editableProfile, onRequestClose, onSave, profile]);

  const handleAddHighlight = useCallback(() => {
    setEditableProfile((currentProfile) => {
      const nextHighlights = currentProfile.highlights ?? [];
      if (nextHighlights.length >= LIMITS.profileHighlightsMax) {
        return currentProfile;
      }
      return { ...currentProfile, highlights: [...nextHighlights, ""] };
    });
  }, []);

  const handleHighlightChange = useCallback((index, value) => {
    setEditableProfile((currentProfile) => {
      const nextHighlights = Array.isArray(currentProfile.highlights) ? [...currentProfile.highlights] : [];
      nextHighlights[index] = value;
      return { ...currentProfile, highlights: nextHighlights };
    });
  }, []);

  const handleRemoveHighlight = useCallback((index) => {
    setEditableProfile((currentProfile) => ({
      ...currentProfile,
      highlights: (currentProfile.highlights ?? []).filter((_, highlightIndex) => highlightIndex !== index),
    }));
  }, []);

  const handleAddCoverTag = useCallback(() => {
    setEditableProfile((currentProfile) => {
      const result = addCoverTagDraft(currentProfile);
      if (!result) {
        return currentProfile;
      }
      setEditingTagIndex(result.nextIndex);
      setTagDraft("");
      setTagInitialValue("");
      return result.nextProfile;
    });
  }, []);

  const handleStartEditingCoverTag = useCallback((index) => {
    const currentTags = editableProfile.tags ?? [];
    if (index < 0 || index >= currentTags.length) {
      return;
    }
    setEditingTagIndex(index);
    setTagDraft(currentTags[index] ?? "");
    setTagInitialValue(currentTags[index] ?? "");
  }, [editableProfile.tags]);

  const handleConfirmCoverTag = useCallback(() => {
    setEditableProfile((currentProfile) => confirmCoverTagDraft(currentProfile, editingTagIndex, tagDraft));
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [editingTagIndex, tagDraft]);

  const handleCancelCoverTagEditing = useCallback(() => {
    setEditableProfile((currentProfile) => cancelCoverTagDraft(currentProfile, editingTagIndex, tagInitialValue));
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [editingTagIndex, tagInitialValue]);

  const handleRemoveCoverTag = useCallback((index) => {
    setEditableProfile((currentProfile) => removeCoverTag(currentProfile, index));
    setEditingTagIndex((currentIndex) => {
      if (currentIndex == null) {
        return null;
      }
      if (currentIndex === index) {
        setTagDraft("");
        setTagInitialValue("");
        return null;
      }
      return currentIndex > index ? currentIndex - 1 : currentIndex;
    });
  }, []);

  const handleConfirmProfileCrop = useCallback((nextCrop) => {
    setEditableProfile((currentProfile) => applyConfirmedCrop(currentProfile, profileCropModal, nextCrop));
    closeProfileCropModalState();
  }, [closeProfileCropModalState, profileCropModal]);

  const handleClose = useCallback(() => {
    onRequestClose();
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [onRequestClose]);

  return (
    <>
      {isOpen ? (
        <EntityEditorModal
          isOpen={isOpen}
          title="Editar perfil"
          titleId="edit-profile-title"
          onRequestClose={handleClose}
          primaryAction={{
            label: "Guardar cambios",
            onClick: handleSave,
          }}
          secondaryAction={{
            label: "Cancelar",
            onClick: handleClose,
          }}
          closeConfirmTitle="Descartar cambios"
          closeConfirmDescription="Si cierras ahora, se perderán los cambios del perfil. ¿Quieres continuar?"
        >
          <section
            className={`${entityEditorPatterns.mediaEditor} ${entityEditorPatterns.mediaEditorFullBleed}`.trim()}
            aria-label="Personaliza las imágenes principales de tu perfil"
          >
            <div className={entityEditorPatterns.mediaPreviewStage}>
              <div className={entityEditorPatterns.mediaCoverContainer} data-has-image={currentCoverPreview ? "true" : "false"}>
                <div className={entityEditorPatterns.modalCoverWrapper}>
                  {currentCoverPreview ? (
                    <img
                      src={currentCoverPreview}
                      alt="Previsualización del banner"
                      className={entityEditorPatterns.modalCoverImage}
                      style={buildCropImageStyle(editableProfile.coverCrop)}
                    />
                  ) : null}
                  <button type="button" className={entityEditorPatterns.coverActionButton} onClick={() => coverFileInputRef.current?.click()} aria-label="Cambiar banner">
                    <span className={entityEditorPatterns.coverCameraBadge} aria-hidden="true"><i className="fa-solid fa-camera"></i></span>
                  </button>
                </div>
                <input ref={coverFileInputRef} type="file" accept="image/*" className={entityEditorPatterns.hiddenFileInput} onChange={handleCoverFileChange} />
              </div>

              <div className={partStyles.avatarEditorWrapper} data-has-image={currentAvatarPreview ? "true" : "false"}>
                <div
                  className={partStyles.avatarPreviewFrame}
                  style={{ "--profile-editor-avatar-accent": profile?.avatarColor ?? undefined }}
                >
                  {currentAvatarPreview ? (
                    <img src={currentAvatarPreview} alt="Previsualización del avatar" className={partStyles.avatarImage} style={buildCropImageStyle(editableProfile.avatarCrop)} />
                  ) : (
                    <div className={partStyles.avatarFallback} aria-hidden="true"><i className={`fa-solid fa-camera ${partStyles.avatarFallbackIcon}`.trim()}></i></div>
                  )}
                </div>
                <button type="button" className={entityEditorPatterns.avatarActionButton} onClick={() => avatarFileInputRef.current?.click()} aria-label="Cambiar avatar">
                  <span className={entityEditorPatterns.avatarCameraBadge} aria-hidden="true"><i className="fa-solid fa-camera"></i></span>
                </button>
                <input ref={avatarFileInputRef} type="file" accept="image/*" className={entityEditorPatterns.hiddenFileInput} onChange={handleAvatarFileChange} />
              </div>
            </div>
          </section>
          <EditorTextInput
            id="profile-display-name"
            label="Nombre"
            type="text"
            value={editableProfile.displayName}
            maxLength={LIMITS.profileNameMaxLength}
            onChange={(event) => setEditableProfile({ ...editableProfile, displayName: event.target.value })}
            fieldClassName={entityEditorPatterns.afterMediaEditorField}
          />

          <EditorTextarea
            id="profile-bio"
            label="Biografía"
            value={editableProfile.bio}
            rows={4}
            maxLength={LIMITS.profileBioMaxLength}
            onChange={(event) => setEditableProfile({ ...editableProfile, bio: event.target.value })}
          />

          <EditorTextInput
            id="profile-location"
            label="Ubicación"
            type="text"
            value={editableProfile.location}
            maxLength={LIMITS.profileLocationMaxLength}
            onChange={(event) => setEditableProfile({ ...editableProfile, location: event.target.value })}
          />

          <EditorTextInput
            id="profile-website"
            label="Sitio web"
            type="url"
            value={editableProfile.website}
            maxLength={LIMITS.profileWebsiteMaxLength}
            onChange={(event) => setEditableProfile({ ...editableProfile, website: event.target.value })}
          />

          <EditorTextInput
            id="profile-email"
            label="Correo"
            type="email"
            value={editableProfile.email}
            maxLength={LIMITS.profileEmailMaxLength}
            onChange={(event) => setEditableProfile({ ...editableProfile, email: event.target.value })}
          />

          <EditorField>
            <div className={entityEditorPatterns.fieldLabelRow}>
              <span>Reconocimientos</span>
              <button type="button" className={entityEditorPatterns.addItemButton} onClick={handleAddHighlight} disabled={!canAddMoreHighlights}><i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir</button>
            </div>
            <ul className={entityEditorPatterns.editableList}>
              {(editableProfile.highlights ?? []).length === 0 ? <li className={entityEditorPatterns.editableEmpty}>Añade tu primer reconocimiento.</li> : editableProfile.highlights.map((highlight, index) => (
                <li key={`editable-highlight-${index}`} className={entityEditorPatterns.editableItem}>
                  <input type="text" value={highlight} onChange={(event) => handleHighlightChange(index, event.target.value)} placeholder="Reconocimiento obtenido" className={entityEditorPatterns.editableInput} />
                  <div className={entityEditorPatterns.editableActions}><button type="button" className={entityEditorPatterns.removeItemButton} onClick={() => handleRemoveHighlight(index)} aria-label="Eliminar reconocimiento"><i className="fa-solid fa-trash" aria-hidden="true"></i></button></div>
                </li>
              ))}
            </ul>
          </EditorField>

          <EditorField>
            <div className={entityEditorPatterns.fieldLabelRow}>
              <span>Coberturas destacadas</span>
              <button type="button" className={entityEditorPatterns.addItemButton} onClick={handleAddCoverTag} disabled={!canAddMoreCoverTags}>
                <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
              </button>
            </div>
          </EditorField>

          <div className={partStyles.coverTagEditor}>
            {currentCoverTags.length === 0 ? <p className={entityEditorPatterns.editableEmpty}>Añade tus coberturas más relevantes.</p> : (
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
        </EntityEditorModal>
      ) : null}
      {profileCropModal ? (
        <MediaCropModal
          isOpen={Boolean(profileCropModal)}
          previewUrl={profileCropModal.previewUrl}
          name={profileCropModal.name}
          aspectOptions={profileCropModal.aspectOptions}
          autoOption={profileCropModal.autoOption}
          initialCrop={profileCropModal.initialCrop}
          selectionShape={profileCropModal.selectionShape}
          onConfirm={handleConfirmProfileCrop}
          onClose={closeProfileCropModalState}
        />
      ) : null}
    </>
  );
}
