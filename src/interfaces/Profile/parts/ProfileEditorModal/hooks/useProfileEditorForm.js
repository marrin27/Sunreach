import { useCallback, useEffect, useRef, useState } from "react";

import useModalState from "@/hooks/useModalState";
import {
  addCoverTagDraft,
  applyConfirmedCrop,
  buildEditableProfileSnapshot,
  cancelCoverTagDraft,
  confirmCoverTagDraft,
  MAX_PROFILE_TAGS,
  removeCoverTag,
  syncProfilePreviews,
} from "../profileEditorModel";
import { AVATAR_CROP_OPTIONS, COVER_CROP_OPTIONS, PROFILE_EDITOR_LIMITS } from "../profileEditorConfig";
import { uploadMediaFile } from "@/features/media/repositories";

/**
 * Builds the persisted profile payload from the editable draft.
 *
 * Transient preview/file fields are removed and collection values are sanitized
 * before saving back into the in-memory profile repository.
 *
 * @param {Object} profile - Original profile entity.
 * @param {Object} editableProfile - Editable profile draft.
 * @returns {Object} Profile payload ready to save.
 */
function buildSavedUser(profile, editableProfile) {
  const sanitizedHighlights = Array.isArray(editableProfile.highlights)
    ? editableProfile.highlights.map((highlight) => highlight.trim()).filter(Boolean)
    : [];
  const sanitizedTags = Array.isArray(editableProfile.tags)
    ? editableProfile.tags.map((tag) => tag.trim()).filter(Boolean)
    : [];
  const { avatarPreview, coverPreview, avatarFile, coverFile, ...profileFields } = editableProfile;
  const shouldUploadMedia = typeof fetch === "function";
  if (shouldUploadMedia && (avatarFile || coverFile)) {
    // Upload avatar and cover independently and merge their final URLs only
    // after both promises settle, so a later save cannot publish partial media.
    return Promise.all([
      avatarFile ? uploadMediaFile(avatarFile) : Promise.resolve(null),
      coverFile ? uploadMediaFile(coverFile) : Promise.resolve(null),
    ]).then(([avatarMedia, coverMedia]) => ({
      ...profile,
      ...profileFields,
      avatarUrl: avatarMedia?.url ?? avatarPreview ?? null,
      coverImage: coverMedia?.url ?? coverPreview ?? profile?.coverImage ?? null,
      highlights: sanitizedHighlights,
      tags: sanitizedTags,
    }));
  }

  return {
    ...profile,
    ...profileFields,
    avatarUrl: avatarPreview ?? null,
    coverImage: coverPreview ?? profile?.coverImage ?? null,
    highlights: sanitizedHighlights,
    tags: sanitizedTags,
  };
}

/**
 * Converts normalized crop geometry into image CSS.
 *
 * @param {Object} crop - Confirmed crop payload.
 * @returns {Object|undefined} CSS style object for cropped media.
 */
export function buildCropImageStyle(crop) {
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
}

/**
 * Manages profile editor draft state, media uploads, crop modal state, and
 * editable collections.
 *
 * @param {Object} options - Editor form options.
 * @param {boolean} options.isOpen - Whether the editor is open.
 * @param {Function} options.onRequestClose - Modal close callback.
 * @param {Function} [options.onSave] - Save callback; absent while profile updates have no backend endpoint.
 * @param {Object} options.profile - Profile being edited.
 * @param {Function} options.t - Translation function.
 * @returns {Object} Editor state grouped by media, collections, crop, fields, and actions.
 */
export default function useProfileEditorForm({ isOpen, onRequestClose, onSave, profile, t }) {
  const avatarFileInputRef = useRef(null);
  const coverFileInputRef = useRef(null);
  const coverTagInputRef = useRef(null);
  const [editableProfile, setEditableProfile] = useState(() =>
    buildEditableProfileSnapshot(profile)
  );
  const [editingTagIndex, setEditingTagIndex] = useState(null);
  const [tagDraft, setTagDraft] = useState("");
  const [tagInitialValue, setTagInitialValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const {
    preset: profileCropModal,
    openModal: openProfileCropModalState,
    closeModal: closeProfileCropModalState,
  } = useModalState();

  const currentCoverPreview = editableProfile.coverPreview ?? profile?.coverImage ?? null;
  const currentAvatarPreview = editableProfile.avatarPreview ?? profile?.avatarUrl ?? null;
  const currentCoverTags = editableProfile.tags ?? [];
  const canAddMoreCoverTags = currentCoverTags.length < MAX_PROFILE_TAGS;
  const canAddMoreHighlights =
    (editableProfile.highlights ?? []).length < PROFILE_EDITOR_LIMITS.highlightsMax;

  useEffect(() => {
    if (!isOpen) {
      // Reset drafts after closing so the next open starts from the latest
      // canonical profile state rather than stale unsaved edits.
      setEditableProfile(buildEditableProfileSnapshot(profile));
    }
  }, [profile, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    // Keep previews available when the modal opens with a profile that lacks
    // draft preview fields, without overwriting explicit user-selected previews.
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

  const handleOpenProfileCropModal = useCallback(
    (type, previewUrl, name, file) => {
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
    },
    [openProfileCropModalState]
  );

  const handleImageFileChange = useCallback(
    (type, event) => {
      const inputNode = event.target;
      const file = inputNode?.files?.[0] ?? null;
      if (!file) {
        return;
      }
      if (!file.type.startsWith("image/")) {
        // Reject non-images early; composer media validation is a different
        // contract and should not be reused for profile crops.
        inputNode.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          // Read as a data URL so the crop modal can preview immediately without
          // introducing temporary object URL lifecycle management.
          handleOpenProfileCropModal(type, reader.result, file.name, file);
        }
      };
      reader.readAsDataURL(file);
      inputNode.value = "";
    },
    [handleOpenProfileCropModal]
  );

  const handleAvatarFileChange = useCallback(
    (event) => handleImageFileChange("avatar", event),
    [handleImageFileChange]
  );

  const handleCoverFileChange = useCallback(
    (event) => handleImageFileChange("cover", event),
    [handleImageFileChange]
  );

  const handleSave = useCallback(async () => {
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const nextProfile = buildSavedUser(profile, editableProfile);
      onSave?.(typeof nextProfile?.then === "function" ? await nextProfile : nextProfile);
      onRequestClose();
    }  finally {
      setIsSaving(false);
    }
  }, [editableProfile, isSaving, onRequestClose, onSave, profile]);

  const handleAddHighlight = useCallback(() => {
    setEditableProfile((prev) => {
      const nextHighlights = prev.highlights ?? [];
      if (nextHighlights.length >= PROFILE_EDITOR_LIMITS.highlightsMax) {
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
      highlights: (prev.highlights ?? []).filter(
        (_, highlightIndex) => highlightIndex !== index
      ),
    }));
  }, []);

  const handleAddCoverTag = useCallback(() => {
    setEditableProfile((prev) => {
      const result = addCoverTagDraft(prev);
      if (!result) {
        return prev;
      }
      // Newly-added tags enter edit mode immediately so empty placeholder tags
      // are either confirmed or removed by the cancel path.
      setEditingTagIndex(result.nextIndex);
      setTagDraft("");
      setTagInitialValue("");
      return result.nextProfile;
    });
  }, []);

  const handleStartEditingCoverTag = useCallback(
    (index) => {
      const currentTags = editableProfile.tags ?? [];
      if (index < 0 || index >= currentTags.length) {
        return;
      }
      setEditingTagIndex(index);
      setTagDraft(currentTags[index] ?? "");
      setTagInitialValue(currentTags[index] ?? "");
    },
    [editableProfile.tags]
  );

  const handleConfirmCoverTag = useCallback(() => {
    setEditableProfile((prev) => confirmCoverTagDraft(prev, editingTagIndex, tagDraft));
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [editingTagIndex, tagDraft]);

  const handleCancelCoverTagEditing = useCallback(() => {
    setEditableProfile((prev) =>
      cancelCoverTagDraft(prev, editingTagIndex, tagInitialValue)
    );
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

  const handleConfirmProfileCrop = useCallback(
    (nextCrop) => {
      setEditableProfile((prev) => applyConfirmedCrop(prev, profileCropModal, nextCrop));
      closeProfileCropModalState();
    },
    [closeProfileCropModalState, profileCropModal]
  );

  const handleClose = useCallback(() => {
    onRequestClose();
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [onRequestClose]);

  const profileFields = [
    // Field descriptors keep EntityEditorForm generic while this hook owns the
    // profile-specific labels, limits, and draft mutations.
    {
      id: "profile-display-name",
      label: t("profile.fieldName", {}, "Name"),
      type: "text",
      value: editableProfile.displayName,
      maxLength: PROFILE_EDITOR_LIMITS.nameMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, displayName: event.target.value })),
      layout: "afterMedia",
    },
    {
      id: "profile-bio",
      label: t("profile.fieldBio", {}, "Bio"),
      type: "textarea",
      value: editableProfile.bio,
      rows: 4,
      maxLength: PROFILE_EDITOR_LIMITS.bioMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, bio: event.target.value })),
    },
    {
      id: "profile-location",
      label: t("profile.fieldLocation", {}, "Location"),
      type: "text",
      value: editableProfile.location,
      maxLength: PROFILE_EDITOR_LIMITS.locationMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, location: event.target.value })),
    },
    {
      id: "profile-website",
      label: t("profile.fieldWebsite", {}, "Website"),
      type: "url",
      value: editableProfile.website,
      maxLength: PROFILE_EDITOR_LIMITS.websiteMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, website: event.target.value })),
    },
    {
      id: "profile-email",
      label: t("profile.fieldEmail", {}, "Email"),
      type: "email",
      value: editableProfile.email,
      maxLength: PROFILE_EDITOR_LIMITS.emailMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, email: event.target.value })),
    },
  ];

  return {
    editableProfile,
    media: {
      avatarFileInputRef,
      coverFileInputRef,
      currentAvatarPreview,
      currentCoverPreview,
      handleAvatarFileChange,
      handleCoverFileChange,
    },
    collections: {
      canAddMoreCoverTags,
      canAddMoreHighlights,
      coverTagInputRef,
      currentCoverTags,
      editingTagIndex,
      handleAddCoverTag,
      handleAddHighlight,
      handleCancelCoverTagEditing,
      handleConfirmCoverTag,
      handleHighlightChange,
      handleRemoveCoverTag,
      handleRemoveHighlight,
      handleStartEditingCoverTag,
      tagDraft,
      setTagDraft,
    },
    crop: {
      profileCropModal,
      handleConfirmProfileCrop,
      closeProfileCropModalState,
    },
    profileFields,
    isSaving,
    handleClose,
    handleSave,
  };
}

