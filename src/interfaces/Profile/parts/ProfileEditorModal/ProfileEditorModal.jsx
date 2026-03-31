import { useCallback, useEffect, useRef, useState } from "react";

import EntityEditorModal, {
  EntityEditorForm,
  EditorField,
} from "../../../../components/modals/EntityEditorModal";
import { MediaCropModal } from "../../../../components/modals/MediaCropModal";
import TagChip from "../../../../components/uiUtils/TagChip";
import { LIMITS } from "../../../../shared/constants/constants";
import useModalState from "../../../../shared/hooks/useModalState";
import tagChipStyles from "../../../../shared/styles/TagList.module.css";
import entityEditorPatterns from "../../../../shared/styles/EntityEditorPatterns.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";
import {
  addCoverTagDraft,
  applyConfirmedCrop,
  buildEditableProfileSnapshot,
  cancelCoverTagDraft,
  confirmCoverTagDraft,
  MAX_PROFILE_TAGS,
  removeCoverTag,
  syncProfilePreviews,
} from "./ProfileEditorModal.logic";
import partStyles from "./ProfileEditorModal.module.css";
import { AVATAR_CROP_OPTIONS, COVER_CROP_OPTIONS } from "./feature-data";

export default function ProfileEditorModal({ isOpen, onRequestClose, profile, onSave }) {
  const { t } = useI18n();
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
    setEditableProfile((prev) => syncProfilePreviews(prev, profile));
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
    setEditableProfile((prev) => {
      const nextHighlights = prev.highlights ?? [];
      if (nextHighlights.length >= LIMITS.profileHighlightsMax) {
        return prev;
      }
      return { ...prev, highlights: [...nextHighlights, ""] };
    });
  }, []);

  const handleHighlightChange = useCallback((index, value) => {
    setEditableProfile((prev) => {
      const nextHighlights = Array.isArray(prev.highlights) ? [...prev.highlights] : [];
      nextHighlights[index] = value;
      return { ...prev, highlights: nextHighlights };
    });
  }, []);

  const handleRemoveHighlight = useCallback((index) => {
    setEditableProfile((prev) => ({
      ...prev,
      highlights: (prev.highlights ?? []).filter((_, highlightIndex) => highlightIndex !== index),
    }));
  }, []);

  const handleAddCoverTag = useCallback(() => {
    setEditableProfile((prev) => {
      const result = addCoverTagDraft(prev);
      if (!result) {
        return prev;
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
    setEditableProfile((prev) => confirmCoverTagDraft(prev, editingTagIndex, tagDraft));
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [editingTagIndex, tagDraft]);

  const handleCancelCoverTagEditing = useCallback(() => {
    setEditableProfile((prev) => cancelCoverTagDraft(prev, editingTagIndex, tagInitialValue));
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [editingTagIndex, tagInitialValue]);

  const handleRemoveCoverTag = useCallback((index) => {
    setEditableProfile((prev) => removeCoverTag(prev, index));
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
    setEditableProfile((prev) => applyConfirmedCrop(prev, profileCropModal, nextCrop));
    closeProfileCropModalState();
  }, [closeProfileCropModalState, profileCropModal]);

  const handleClose = useCallback(() => {
    onRequestClose();
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [onRequestClose]);

  const profileFields = [
    {
      id: "profile-display-name",
      label: t("profile.fieldName", {}, "Nombre"),
      type: "text",
      value: editableProfile.displayName,
      maxLength: LIMITS.profileNameMaxLength,
      onChange: (event) => setEditableProfile((prev) => ({ ...prev, displayName: event.target.value })),
      layout: "afterMedia",
    },
    {
      id: "profile-bio",
      label: t("profile.fieldBio", {}, "Biografía"),
      type: "textarea",
      value: editableProfile.bio,
      rows: 4,
      maxLength: LIMITS.profileBioMaxLength,
      onChange: (event) => setEditableProfile((prev) => ({ ...prev, bio: event.target.value })),
    },
    {
      id: "profile-location",
      label: t("profile.fieldLocation", {}, "Ubicación"),
      type: "text",
      value: editableProfile.location,
      maxLength: LIMITS.profileLocationMaxLength,
      onChange: (event) => setEditableProfile((prev) => ({ ...prev, location: event.target.value })),
    },
    {
      id: "profile-website",
      label: t("profile.fieldWebsite", {}, "Sitio web"),
      type: "url",
      value: editableProfile.website,
      maxLength: LIMITS.profileWebsiteMaxLength,
      onChange: (event) => setEditableProfile((prev) => ({ ...prev, website: event.target.value })),
    },
    {
      id: "profile-email",
      label: t("profile.fieldEmail", {}, "Correo"),
      type: "email",
      value: editableProfile.email,
      maxLength: LIMITS.profileEmailMaxLength,
      onChange: (event) => setEditableProfile((prev) => ({ ...prev, email: event.target.value })),
    },
  ];

  return (
    <>
      {isOpen ? (
        <EntityEditorModal
          isOpen={isOpen}
          title={t("profile.editProfile", {}, "Editar perfil")}
          titleId="edit-profile-title"
          onRequestClose={handleClose}
          primaryAction={{
            label: t("lists.saveChanges", {}, "Guardar cambios"),
            onClick: handleSave,
          }}
          secondaryAction={{
            label: t("buttons.cancel", {}, "Cancelar"),
            onClick: handleClose,
          }}
          closeConfirmTitle={t("modals.discardChanges", {}, "Descartar cambios")}
          closeConfirmDescription={t("profile.closeEditorConfirm", {}, "Si cierras ahora, se perderán los cambios del perfil. ¿Quieres continuar?")}
        >
          <section
            className={`${entityEditorPatterns.mediaEditor} ${entityEditorPatterns.mediaEditorFullBleed}`.trim()}
            aria-label={t("profile.customizeMediaAria", {}, "Personaliza las imágenes principales de tu perfil")}
          >
            <div className={entityEditorPatterns.mediaPreviewStage}>
              <div className={entityEditorPatterns.mediaCoverContainer} data-has-image={currentCoverPreview ? "true" : "false"}>
                <div className={entityEditorPatterns.modalCoverWrapper}>
                  {currentCoverPreview ? (
                    <img
                      src={currentCoverPreview}
                      alt={t("profile.bannerPreviewAlt", {}, "Previsualización del banner")}
                      className={entityEditorPatterns.modalCoverImage}
                      style={buildCropImageStyle(editableProfile.coverCrop)}
                    />
                  ) : null}
                  <button type="button" className={entityEditorPatterns.coverActionButton} onClick={() => coverFileInputRef.current?.click()} aria-label={t("profile.changeBanner", {}, "Cambiar banner")}>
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
                    <img src={currentAvatarPreview} alt={t("profile.avatarPreviewAlt", {}, "Previsualización del avatar")} className={partStyles.avatarImage} style={buildCropImageStyle(editableProfile.avatarCrop)} />
                  ) : (
                    <div className={partStyles.avatarFallback} aria-hidden="true"><i className={`fa-solid fa-camera ${partStyles.avatarFallbackIcon}`.trim()}></i></div>
                  )}
                </div>
                <button type="button" className={entityEditorPatterns.avatarActionButton} onClick={() => avatarFileInputRef.current?.click()} aria-label={t("profile.changeAvatar", {}, "Cambiar avatar")}>
                  <span className={entityEditorPatterns.avatarCameraBadge} aria-hidden="true"><i className="fa-solid fa-camera"></i></span>
                </button>
                <input ref={avatarFileInputRef} type="file" accept="image/*" className={entityEditorPatterns.hiddenFileInput} onChange={handleAvatarFileChange} />
              </div>
            </div>
          </section>
          <EntityEditorForm fields={profileFields} />

          <EditorField>
            <div className={entityEditorPatterns.fieldLabelRow}>
              <span>{t("profile.recognitions", {}, "Reconocimientos")}</span>
              <button type="button" className={entityEditorPatterns.addItemButton} onClick={handleAddHighlight} disabled={!canAddMoreHighlights}><i className="fa-solid fa-plus" aria-hidden="true"></i> {t("profile.addHighlight", {}, "Añadir")}</button>
            </div>
            <ul className={entityEditorPatterns.editableList}>
              {(editableProfile.highlights ?? []).length === 0 ? <li className={entityEditorPatterns.editableEmpty}>{t("profile.addRecognition", {}, "Añade tu primer reconocimiento.")}</li> : editableProfile.highlights.map((highlight, index) => (
                <li key={`editable-highlight-${index}`} className={entityEditorPatterns.editableItem}>
                  <input type="text" value={highlight} onChange={(event) => handleHighlightChange(index, event.target.value)} placeholder={t("profile.recognitionPlaceholder", {}, "Reconocimiento obtenido")} className={entityEditorPatterns.editableInput} />
                  <div className={entityEditorPatterns.editableActions}><button type="button" className={entityEditorPatterns.removeItemButton} onClick={() => handleRemoveHighlight(index)} aria-label={t("profile.removeRecognition", {}, "Eliminar reconocimiento")}><i className="fa-solid fa-trash" aria-hidden="true"></i></button></div>
                </li>
              ))}
            </ul>
          </EditorField>

          <EditorField>
            <div className={entityEditorPatterns.fieldLabelRow}>
              <span>{t("profile.highlights", {}, "Coberturas destacadas")}</span>
              <button type="button" className={entityEditorPatterns.addItemButton} onClick={handleAddCoverTag} disabled={!canAddMoreCoverTags}>
                <i className="fa-solid fa-plus" aria-hidden="true"></i> {t("profile.addHighlight", {}, "Añadir")}
              </button>
            </div>
          </EditorField>

          <div className={partStyles.coverTagEditor}>
            {currentCoverTags.length === 0 ? <p className={entityEditorPatterns.editableEmpty}>{t("profile.emptyCoverTags", {}, "Añade tus coberturas más relevantes.")}</p> : (
              <ul className={tagChipStyles.chipList}>
                {currentCoverTags.map((tag, index) => {
                  const isEditingTag = editingTagIndex === index;
                  const label = tag?.trim() ?? "";
                  return (
                    <li key={`editable-tag-${index}`} className={tagChipStyles.chipListItem}>
                      <TagChip
                        label={label || t("profile.coverageLabel", {}, "Cobertura")}
                        isEditing={isEditingTag}
                        draftValue={tagDraft}
                        onDraftChange={setTagDraft}
                        onConfirm={handleConfirmCoverTag}
                        onCancel={handleCancelCoverTagEditing}
                        onRemove={() => handleRemoveCoverTag(index)}
                        onEditRequest={() => handleStartEditingCoverTag(index)}
                        placeholder={t("profile.coveragePlaceholder", {}, "Cobertura...")}
                        maxLength={LIMITS.tagChipMaxLength}
                        confirmLabel={t("buttons.save", {}, "Guardar")}
                        cancelLabel={t("buttons.cancel", {}, "Cancelar")}
                        removeAriaLabel={t("profile.removeCoverageAria", { name: label || index + 1 }, `Eliminar cobertura ${label || index + 1}`)}
                        chipAriaLabel={t("profile.editCoverageAria", { name: label || index + 1 }, `Haz clic para editar la cobertura ${label || index + 1}`)}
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
