import { useCallback, useMemo, useState } from "react";

import { canCreateOrJoinMoreForums, createForum, getForoById, getForumMemberLimit, updateForum } from "../../../shared/repositories/forum";
import { FORUM_BANNER_ASPECTS, MAX_FORUM_RULES } from "../forums.constants";
import { EMPTY_FORUM_DRAFT } from "./forumsLogic.helpers";

export default function useForumEditorController({
  currentUserHandle,
  forumBannerFileInputRef,
  rememberForosState,
  setActiveForumId,
  setActiveTab,
  setSelectedOpinionId,
  setSelectedNewsId,
  setForumContentVersion,
  showFeedback,
}) {
  const [forumEditorMode, setForumEditorMode] = useState("create");
  const [editingForumId, setEditingForumId] = useState(null);
  const [isForumEditorModalOpen, setIsForumEditorModalOpen] = useState(false);
  const [forumLimitNotice, setForumLimitNotice] = useState("");
  const [createForumCropState, setCreateForumCropState] = useState(null);
  const [createForumDraft, setCreateForumDraft] = useState(EMPTY_FORUM_DRAFT);

  const forumEditorFields = useMemo(
    () => [
      {
        id: "forum-title",
        label: "Nombre",
        type: "text",
        value: createForumDraft.title,
        maxLength: 80,
        onChange: (event) => setCreateForumDraft((current) => ({ ...current, title: event.target.value })),
        layout: "afterMedia",
      },
      {
        id: "forum-description",
        label: "Descripción",
        type: "textarea",
        value: createForumDraft.description,
        maxLength: 280,
        onChange: (event) => setCreateForumDraft((current) => ({ ...current, description: event.target.value })),
      },
    ],
    [createForumDraft.description, createForumDraft.title]
  );

  const handleOpenCreateForumModal = useCallback(() => {
    setForumEditorMode("create");
    setEditingForumId(null);
    if (!canCreateOrJoinMoreForums(currentUserHandle)) {
      setForumLimitNotice(`Has alcanzado el límite de ${getForumMemberLimit()} foros.`);
      return;
    }

    setCreateForumDraft(EMPTY_FORUM_DRAFT);
    setCreateForumCropState(null);
    setIsForumEditorModalOpen(true);
  }, [currentUserHandle]);

  const handleCloseForumEditorModal = useCallback(() => {
    setIsForumEditorModalOpen(false);
    setEditingForumId(null);
    setCreateForumCropState(null);
  }, []);

  const handleRequestForumBannerFile = useCallback(() => {
    forumBannerFileInputRef.current?.click();
  }, [forumBannerFileInputRef]);

  const handleForumBannerFileChange = useCallback(
    (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) {
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      setCreateForumCropState({
        previewUrl,
        name: file.name,
        aspectOptions: FORUM_BANNER_ASPECTS,
        autoOption: "banner",
        initialCrop: createForumDraft.bannerCrop ?? null,
      });
    },
    [createForumDraft.bannerCrop]
  );

  const handleConfirmForumBannerCrop = useCallback((cropResult) => {
    setCreateForumDraft((current) => ({
      ...current,
      bannerPreview: cropResult?.previewUrl ?? current.bannerPreview,
      bannerCrop: cropResult,
    }));
    setCreateForumCropState(null);
  }, []);

  const handleAddForumRule = useCallback(() => {
    setCreateForumDraft((current) => {
      if ((current.rules ?? []).length >= MAX_FORUM_RULES) {
        return current;
      }
      return { ...current, rules: [...(current.rules ?? []), ""] };
    });
  }, []);

  const handleForumRuleChange = useCallback((index, value) => {
    setCreateForumDraft((current) => {
      const nextRules = [...(current.rules ?? [])];
      nextRules[index] = value;
      return { ...current, rules: nextRules };
    });
  }, []);

  const handleRemoveForumRule = useCallback((index) => {
    setCreateForumDraft((current) => ({
      ...current,
      rules: (current.rules ?? []).filter((_, ruleIndex) => ruleIndex !== index),
    }));
  }, []);

  const handleOpenForumEditModal = useCallback(
    (forumId) => {
      const forum = getForoById(forumId);
      if (!forum) {
        showFeedback?.({ message: "No se encontró el foro." });
        return;
      }

      setForumEditorMode("edit");
      setEditingForumId(forum.id);
      setCreateForumDraft({
        title: forum.title ?? "",
        description: forum.description ?? "",
        rules: Array.isArray(forum.rules) ? forum.rules.slice(0, MAX_FORUM_RULES) : [],
        bannerUrl: forum.bannerUrl ?? null,
        bannerPreview: forum.bannerUrl ?? null,
        bannerCrop: null,
      });
      setForumLimitNotice("");
      setIsForumEditorModalOpen(true);
    },
    [showFeedback]
  );

  const handleSaveForum = useCallback(() => {
    const sanitizedTitle = createForumDraft.title.trim();
    const sanitizedRules = (createForumDraft.rules ?? []).map((rule) => rule.trim()).filter(Boolean);

    if (!sanitizedTitle) {
      showFeedback?.({ message: "El nombre del foro no puede estar vacío." });
      return;
    }

    if (forumEditorMode === "edit" && editingForumId) {
      const result = updateForum({
        forumId: editingForumId,
        actorHandle: currentUserHandle,
        patch: {
          title: sanitizedTitle,
          description: createForumDraft.description.trim(),
          bannerUrl: createForumDraft.bannerPreview ?? createForumDraft.bannerUrl,
          rules: sanitizedRules,
        },
      });

      if (!result?.success) {
        showFeedback?.({ message: "No se pudo editar el foro." });
        return;
      }

      setForumContentVersion((current) => current + 1);
      handleCloseForumEditorModal();
      showFeedback?.({ message: "Foro actualizado." });
      return;
    }

    const createdForum = createForum({
      title: sanitizedTitle,
      description: createForumDraft.description.trim(),
      bannerUrl: createForumDraft.bannerPreview ?? createForumDraft.bannerUrl,
      createdBy: currentUserHandle,
      rules: sanitizedRules,
    });

    if (!createdForum) {
      setForumLimitNotice(`Has alcanzado el límite de ${getForumMemberLimit()} foros.`);
      return;
    }

    setForumContentVersion((current) => current + 1);
    handleCloseForumEditorModal();
    setActiveForumId(createdForum.id);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    setActiveTab("inicio");
    rememberForosState({
      activeForumId: createdForum.id,
      activeTab: "inicio",
      selectedPostId: null,
      selectedOpinionId: null,
      selectedNewsId: null,
    });
  }, [
    createForumDraft,
    currentUserHandle,
    editingForumId,
    forumEditorMode,
    handleCloseForumEditorModal,
    rememberForosState,
    setActiveForumId,
    setActiveTab,
    setForumContentVersion,
    setSelectedNewsId,
    setSelectedOpinionId,
    showFeedback,
  ]);

  return {
    forumLimitNotice,
    setForumLimitNotice,
    forumEditorState: {
      maxForumRules: MAX_FORUM_RULES,
      isForumEditorModalOpen,
      forumEditorMode,
      createForumDraft,
      createForumCropState,
      forumEditorFields,
      handleCloseForumEditorModal,
      handleSaveForum,
      handleRequestForumBannerFile,
      handleForumBannerFileChange,
      handleConfirmForumBannerCrop,
      handleAddForumRule,
      handleForumRuleChange,
      handleRemoveForumRule,
      closeCropModal: () => setCreateForumCropState(null),
    },
    handleOpenCreateForumModal,
    handleOpenForumEditModal,
  };
}
