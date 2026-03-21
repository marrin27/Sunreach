// ProfileEditorModal.logic: lógica exclusiva del part ProfileEditorModal.
import { LIMITS } from "../../../../shared/constants/constants";

export const MAX_PROFILE_TAGS = LIMITS.profileHighlightTagsMax;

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

export const removeCoverTag = (editableProfile, index) => ({
  ...editableProfile,
  tags: (editableProfile?.tags ?? []).filter((_, tagIndex) => tagIndex !== index),
});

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

export const syncProfilePreviews = (editableProfile, profile) => ({
  ...editableProfile,
  coverPreview: editableProfile.coverPreview ?? profile?.coverImage ?? null,
  avatarPreview: editableProfile.avatarPreview ?? profile?.avatarUrl ?? null,
});
