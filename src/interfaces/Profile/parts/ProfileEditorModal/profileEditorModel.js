import { PROFILE_EDITOR_LIMITS } from "./profileEditorConfig";

/**
 * Maximum number of highlight tags allowed in the profile editor.
 * @type {number}
 */
export const MAX_PROFILE_TAGS = PROFILE_EDITOR_LIMITS.highlightTagsMax;

/**
 * Creates an editable profile snapshot from the canonical profile entity.
 *
 * Arrays are cloned so draft edits do not mutate repository-backed profile data
 * until the user confirms the modal.
 *
 * @param {Object|null} sourceProfile - Profile entity to edit.
 * @returns {Object} Editable profile draft.
 */
export const buildEditableProfileSnapshot = (sourceProfile) => {
  const baseProfile = sourceProfile ?? {};

  return {
    ...baseProfile,
    displayName: baseProfile.displayName ?? "",
    bio: baseProfile.bio ?? "",
    location: baseProfile.location ?? "",
    website: baseProfile.website ?? "",
    email: baseProfile.email ?? "",
    avatarCrop: baseProfile.avatarCrop ?? null,
    coverCrop: baseProfile.coverCrop ?? null,
    highlights: Array.isArray(baseProfile.highlights) ? [...baseProfile.highlights] : [],
    tags: Array.isArray(baseProfile.tags) ? [...baseProfile.tags] : [],
    avatarUrl: baseProfile.avatarUrl ?? null,
    coverImage: baseProfile.coverImage ?? null,
    avatarPreview: baseProfile.avatarUrl ?? null,
    coverPreview: baseProfile.coverImage ?? null,
    avatarFile: null,
    coverFile: null,
  };
};

/**
 * Adds an empty highlight tag draft when the editor has capacity.
 *
 * @param {Object} editableProfile - Current editable profile draft.
 * @returns {{nextProfile: Object, nextIndex: number}|null} Next draft state and tag index.
 */
export const addCoverTagDraft = (editableProfile) => {
  const nextIndex = editableProfile?.tags?.length ?? 0;
  if (nextIndex >= MAX_PROFILE_TAGS) {
    return null;
  }

  return {
    nextProfile: {
      ...editableProfile,
      tags: [...(editableProfile?.tags ?? []), ""],
    },
    nextIndex,
  };
};

/**
 * Commits the active tag draft into the editable profile.
 *
 * @param {Object} editableProfile - Current editable profile draft.
 * @param {number|null} editingTagIndex - Tag index being edited.
 * @param {string} tagDraft - Draft tag text.
 * @returns {Object} Updated editable profile.
 */
export const confirmCoverTagDraft = (editableProfile, editingTagIndex, tagDraft) => {
  if (editingTagIndex == null) {
    return editableProfile;
  }

  const trimmed = tagDraft.trim();
  if (!trimmed) {
    return editableProfile;
  }

  const nextTags = [...(editableProfile?.tags ?? [])];
  if (editingTagIndex < 0 || editingTagIndex >= nextTags.length) {
    return editableProfile;
  }

  nextTags[editingTagIndex] = trimmed;
  return {
    ...editableProfile,
    tags: nextTags,
  };
};

/**
 * Reverts or removes the active tag draft.
 *
 * Empty newly-created tags are removed, while existing tags return to their
 * initial value.
 *
 * @param {Object} editableProfile - Current editable profile draft.
 * @param {number|null} editingTagIndex - Tag index being edited.
 * @param {string} tagInitialValue - Original tag value.
 * @returns {Object} Updated editable profile.
 */
export const cancelCoverTagDraft = (editableProfile, editingTagIndex, tagInitialValue) => {
  if (editingTagIndex == null) {
    return editableProfile;
  }

  const originalValue = tagInitialValue ?? "";
  if (!originalValue.trim()) {
    return {
      ...editableProfile,
      tags: (editableProfile?.tags ?? []).filter((_, tagIndex) => tagIndex !== editingTagIndex),
    };
  }

  const nextTags = [...(editableProfile?.tags ?? [])];
  if (editingTagIndex < 0 || editingTagIndex >= nextTags.length) {
    return editableProfile;
  }

  nextTags[editingTagIndex] = originalValue;
  return {
    ...editableProfile,
    tags: nextTags,
  };
};

/**
 * Removes a highlight tag from the editable profile.
 *
 * @param {Object} editableProfile - Current editable profile draft.
 * @param {number} index - Tag index to remove.
 * @returns {Object} Updated editable profile.
 */
export const removeCoverTag = (editableProfile, index) => ({
  ...editableProfile,
  tags: (editableProfile?.tags ?? []).filter((_, tagIndex) => tagIndex !== index),
});

/**
 * Applies a confirmed crop to the appropriate avatar or cover draft fields.
 *
 * @param {Object} editableProfile - Current editable profile draft.
 * @param {Object} profileCropModal - Active crop modal payload.
 * @param {Object} nextCrop - Confirmed normalized crop geometry.
 * @returns {Object} Updated editable profile.
 */
export const applyConfirmedCrop = (editableProfile, profileCropModal, nextCrop) => {
  if (!profileCropModal?.type || !nextCrop) {
    return editableProfile;
  }

  return {
    ...editableProfile,
    avatarPreview:
      profileCropModal.type === "avatar"
        ? profileCropModal.previewUrl
        : editableProfile.avatarPreview,
    avatarFile:
      profileCropModal.type === "avatar" ? profileCropModal.file : editableProfile.avatarFile,
    avatarCrop:
      profileCropModal.type === "avatar" ? { ...nextCrop } : editableProfile.avatarCrop,
    coverPreview:
      profileCropModal.type === "cover"
        ? profileCropModal.previewUrl
        : editableProfile.coverPreview,
    coverFile: profileCropModal.type === "cover" ? profileCropModal.file : editableProfile.coverFile,
    coverCrop: profileCropModal.type === "cover" ? { ...nextCrop } : editableProfile.coverCrop,
  };
};

/**
 * Ensures preview URLs are available after draft/profile changes.
 *
 * @param {Object} editableProfile - Current editable profile draft.
 * @param {Object} profile - Canonical profile entity.
 * @returns {Object} Editable profile with cover/avatar previews.
 */
export const syncProfilePreviews = (editableProfile, profile) => ({
  ...editableProfile,
  coverPreview: editableProfile.coverPreview ?? profile?.coverImage ?? null,
  avatarPreview: editableProfile.avatarPreview ?? profile?.avatarUrl ?? null,
});
