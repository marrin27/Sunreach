import { useCallback, useMemo, useState } from "react";

import { canCreateOrJoinMoreForums, createForum, getForoById, getForumMemberLimit, MAX_FORUM_RULES, updateForum } from "../../../features/forums/repositories";
import { useI18n } from "@/i18n/I18nContext";
import { EMPTY_FORUM_DRAFT, FORUM_BANNER_ASPECTS } from "../feature-data/forums.config";
import { isMockApiMode } from "@/api/httpClient";
import { uploadMediaFile } from "@/features/media/repositories";

/**
 * Manages create/edit forum modal state and persistence actions.
 *
 * The hook owns forum draft fields, banner crop handoff, rules editing,
 * repository create/update calls, limit messaging, and controller invalidation
 * after successful saves.
 *
 * @param {Object} config - Forum editor dependencies.
 * @param {string} config.currentUserHandle - Current profile handle.
 * @param {React.RefObject<HTMLInputElement>} config.forumBannerFileInputRef - Hidden banner input ref.
 * @param {Function} config.rememberForumsState - Persists Forums state after creation.
 * @param {Function} config.setActiveForumId - Active forum setter.
 * @param {Function} config.setActiveTab - Active tab setter.
 * @param {Function} config.setSelectedOpinionId - Selected opinion setter.
 * @param {Function} config.setSelectedNewsId - Selected news setter.
 * @param {Function} config.setForumContentVersion - Forum content version setter.
 * @param {Function} config.showFeedback - Feedback toast handler.
 * @returns {Object} Limit notice, editor modal state, and open handlers.
 */
export default function useForumEditorController({
  currentUserHandle,
  forumBannerFileInputRef,
  rememberForumsState,
  setActiveForumId,
  setActiveTab,
  setSelectedOpinionId,
  setSelectedNewsId,
  setForumContentVersion,
  showFeedback,
}) {
  const { t } = useI18n();
  const [forumEditorMode, setForumEditorMode] = useState("create");
  const [editingForumId, setEditingForumId] = useState(null);
  const [isForumEditorModalOpen, setIsForumEditorModalOpen] = useState(false);
  const [forumLimitNotice, setForumLimitNotice] = useState("");
  const [isSavingForum, setIsSavingForum] = useState(false);
  const [createForumCropState, setCreateForumCropState] = useState(null);
  const [createForumDraft, setCreateForumDraft] = useState(EMPTY_FORUM_DRAFT);

  const forumEditorFields = useMemo(
    () => [
      {
        id: "forum-title",
        label: t("forums.name", {}, "Nombre"),
        type: "text",
        value: createForumDraft.title,
        maxLength: 80,
        onChange: (event) => setCreateForumDraft((current) => ({ ...current, title: event.target.value })),
        layout: "afterMedia",
      },
      {
        id: "forum-description",
        label: t("forums.description", {}, "Descripción"),
        type: "textarea",
        value: createForumDraft.description,
        maxLength: 280,
        onChange: (event) => setCreateForumDraft((current) => ({ ...current, description: event.target.value })),
      },
    ],
    [createForumDraft.description, createForumDraft.title, t]
  );

  const handleOpenCreateForumModal = useCallback(() => {
    setForumEditorMode("create");
    setEditingForumId(null);
    if (!canCreateOrJoinMoreForums(currentUserHandle)) {
      setForumLimitNotice(t("forums.limitReached", { limit: getForumMemberLimit() }, `Has alcanzado el límite de ${getForumMemberLimit()} foros.`));
      return;
    }

    setCreateForumDraft(EMPTY_FORUM_DRAFT);
    setCreateForumCropState(null);
    setIsForumEditorModalOpen(true);
  }, [currentUserHandle, t]);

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
        file,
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
      bannerFile: createForumCropState?.file ?? current.bannerFile,
      bannerCrop: cropResult,
    }));
    setCreateForumCropState(null);
  }, [createForumCropState?.file]);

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
        showFeedback?.({ message: t("forums.notFound", {}, "No se encontró el foro.") });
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
    [showFeedback, t]
  );

  const handleSaveForum = useCallback(async () => {
    if (isSavingForum) {
      return;
    }

    const sanitizedTitle = createForumDraft.title.trim();
    const sanitizedRules = (createForumDraft.rules ?? []).map((rule) => rule.trim()).filter(Boolean);

    if (!sanitizedTitle) {
      showFeedback?.({ message: t("forums.emptyNameError", {}, "El nombre del foro no puede estar vacío.") });
      return;
    }

    setIsSavingForum(true);
    let persistedBannerUrl = createForumDraft.bannerPreview ?? createForumDraft.bannerUrl;
    try {
      if (!isMockApiMode() && typeof fetch === "function" && createForumDraft.bannerFile) {
        const media = await uploadMediaFile(createForumDraft.bannerFile);
        persistedBannerUrl = media?.url ?? persistedBannerUrl;
      }
    } catch (error) {
      console.error("No se pudo subir el banner del foro", error);
      showFeedback?.({ message: t("forums.updateError", {}, "No se pudo editar el foro.") });
      setIsSavingForum(false);
      return;
    }

    if (forumEditorMode === "edit" && editingForumId) {
      const result = updateForum({
        forumId: editingForumId,
        actorHandle: currentUserHandle,
        patch: {
          title: sanitizedTitle,
          description: createForumDraft.description.trim(),
          bannerUrl: persistedBannerUrl,
          rules: sanitizedRules,
        },
      });

      if (!result?.success) {
        showFeedback?.({ message: t("forums.updateError", {}, "No se pudo editar el foro.") });
        setIsSavingForum(false);
        return;
      }

      setForumContentVersion((current) => current + 1);
      handleCloseForumEditorModal();
      showFeedback?.({ message: t("forums.updated", {}, "Foro actualizado.") });
      setIsSavingForum(false);
      return;
    }

    const createdForum = createForum({
      title: sanitizedTitle,
      description: createForumDraft.description.trim(),
      bannerUrl: persistedBannerUrl,
      createdBy: currentUserHandle,
      rules: sanitizedRules,
    });

    if (!createdForum) {
      setIsSavingForum(false);
      setForumLimitNotice(t("forums.limitReached", { limit: getForumMemberLimit() }, `Has alcanzado el límite de ${getForumMemberLimit()} foros.`));
      return;
    }

    setForumContentVersion((current) => current + 1);
    handleCloseForumEditorModal();
    setActiveForumId(createdForum.id);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    setActiveTab("inicio");
    rememberForumsState({
      activeForumId: createdForum.id,
      activeTab: "inicio",
      selectedNewsId: null,
      selectedOpinionId: null,
    });
    setIsSavingForum(false);
  }, [
    createForumDraft,
    currentUserHandle,
    editingForumId,
    forumEditorMode,
    handleCloseForumEditorModal,
    isSavingForum,
    rememberForumsState,
    setActiveForumId,
    setActiveTab,
    setForumContentVersion,
    setSelectedNewsId,
    setSelectedOpinionId,
    showFeedback,
    t,
  ]);

  return {
    forumLimitNotice,
    setForumLimitNotice,
    forumEditorState: {
      maxForumRules: MAX_FORUM_RULES,
      isForumEditorModalOpen,
      isSavingForum,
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
