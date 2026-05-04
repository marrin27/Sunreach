import { useCallback, useEffect, useRef, useState } from "react";

import useModalState from "../../../../../hooks/useModalState";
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

function buildSavedProfile(profile, editableProfile) {
  const sanitizedHighlights = Array.isArray(editableProfile.highlights)
    ? editableProfile.highlights.map((highlight) => highlight.trim()).filter(Boolean)
    : [];
  const sanitizedTags = Array.isArray(editableProfile.tags)
    ? editableProfile.tags.map((tag) => tag.trim()).filter(Boolean)
    : [];
  const { avatarPreview, coverPreview, avatarFile, coverFile, ...profileFields } = editableProfile;

  return {
    ...profile,
    ...profileFields,
    avatarUrl: avatarPreview ?? null,
    coverImage: coverPreview ?? profile?.coverImage ?? null,
    highlights: sanitizedHighlights,
    tags: sanitizedTags,
  };
}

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
        inputNode.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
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

  const handleSave = useCallback(() => {
    onSave(buildSavedProfile(profile, editableProfile));
    onRequestClose();
  }, [editableProfile, onRequestClose, onSave, profile]);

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
    {
      id: "profile-display-name",
      label: t("profile.fieldName", {}, "Nombre"),
      type: "text",
      value: editableProfile.displayName,
      maxLength: PROFILE_EDITOR_LIMITS.nameMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, displayName: event.target.value })),
      layout: "afterMedia",
    },
    {
      id: "profile-bio",
      label: t("profile.fieldBio", {}, "Biografía"),
      type: "textarea",
      value: editableProfile.bio,
      rows: 4,
      maxLength: PROFILE_EDITOR_LIMITS.bioMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, bio: event.target.value })),
    },
    {
      id: "profile-location",
      label: t("profile.fieldLocation", {}, "Ubicación"),
      type: "text",
      value: editableProfile.location,
      maxLength: PROFILE_EDITOR_LIMITS.locationMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, location: event.target.value })),
    },
    {
      id: "profile-website",
      label: t("profile.fieldWebsite", {}, "Sitio web"),
      type: "url",
      value: editableProfile.website,
      maxLength: PROFILE_EDITOR_LIMITS.websiteMaxLength,
      onChange: (event) =>
        setEditableProfile((prev) => ({ ...prev, website: event.target.value })),
    },
    {
      id: "profile-email",
      label: t("profile.fieldEmail", {}, "Correo"),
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
    handleClose,
    handleSave,
  };
}

