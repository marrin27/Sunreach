import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FOROS_FEATURED_SOURCES, canCreateOrJoinMoreForums, createForum, getForoById, getForoCommunicationItems, getForoNewsItems, getForoOpinionItems, getForoPublications, getForosByMemberHandle, getForosForTab, getForumMemberLimit, getForumRoleForHandle, moderateForumMember, setForumMemberRole, toggleForumMembership, transferForumAdmin, updateForum } from "./Foros.data";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useDetailSelection from "../../shared/hooks/useDetailSelection";
import useRememberState from "../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { CURRENT_PROFILE_HANDLE, getProfileByHandle, normalizeProfileHandle } from "../../shared/data/profiles";
import { formatRelativeTime } from "../../shared/utils/date";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";

export const FOROS_MAIN_TABS = [
  { id: "inicio", label: "Inicio" },
  { id: "mis-foros", label: "Mis foros" },
  { id: "sugeridos", label: "Sugeridos" },
];

export const FOROS_TOPIC_FILTERS = [
  { id: "para-ti", label: "Para ti", sourceTab: "para-ti" },
  { id: "tecnologia", label: "Tecnología ", sourceTab: "tecnologia" },
  { id: "economia", label: "Economía ", sourceTab: "economia" },
  { id: "ciencia", label: "Ciencia", sourceTab: "ciencia" },
  { id: "medioambiente", label: "Medioambiente", sourceTab: "medioambiente" },
  { id: "movilidad", label: "Movilidad", sourceTab: "movilidad" },
  { id: "arte", label: "Arte", sourceTab: "arte" },
  { id: "politica", label: "Política", sourceTab: "politica" },
  { id: "entretenimiento", label: "Entretenimiento", sourceTab: "entretenimiento" },
  { id: "moda", label: "Moda", sourceTab: "moda" },
  { id: "deportes", label: "Deportes", sourceTab: "deportes" },
];

const FORUM_BANNER_ASPECTS = [{ id: "banner", label: "Banner" }];
const MAX_FORUM_RULES = 10;

const normalizeForosTab = (tabId) => {
  if (tabId === "para-ti") {
    return "sugeridos";
  }
  return tabId === "inicio" || tabId === "sugeridos" || tabId === "mis-foros" ? tabId : "inicio";
};

const decorateComment = (comment, nowRef) => ({
  ...comment,
  time: formatRelativeTime(comment.postedAt, { now: nowRef }),
  replies: (comment.replies ?? []).map((reply) => ({
    ...reply,
    time: formatRelativeTime(reply.postedAt, { now: nowRef }),
  })),
});

const decoratePost = (post, nowRef) => ({
  ...post,
  time: formatRelativeTime(post.postedAt, { now: nowRef }),
  comments: (post.comments ?? []).map((comment) => decorateComment(comment, nowRef)),
});

const emptyForumDraft = {
  title: "",
  description: "",
  rules: [],
  bannerUrl: null,
  bannerPreview: null,
  bannerCrop: null,
};

export function useForosController({
  onRememberState,
  initialScrollTop = 0,
  initialActiveTab = "inicio",
  initialActiveForumId = null,
  initialSelectedOpinionId = null,
  initialSelectedNewsId = null,
  initialSelectedPostId = null,
}) {
  const { onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } = useAppShell();
  const { showFeedback } = useFeedback();
  const { registerInteractionHandlers } = usePostInteraction();

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const forumBannerFileInputRef = useRef(null);

  const {
    selectedId: selectedOpinionId,
    setSelectedId: setSelectedOpinionId,
    openDetail: openOpinionDetail,
    closeDetail: closeOpinionDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedOpinionId });
  const {
    selectedId: selectedPostId,
    detailConversationMode: postDetailConversationMode,
    openDetail: openPostDetail,
    closeDetail: closePostDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedPostId });

  const [selectedNewsId, setSelectedNewsId] = useState(initialSelectedNewsId);
  const [activeTab, setActiveTab] = useState(normalizeForosTab(initialActiveTab));
  const [searchValue, setSearchValue] = useState("");
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState("");
  const [activeTopicFilter, setActiveTopicFilter] = useState("para-ti");
  const [activeForumFeedId, setActiveForumFeedId] = useState(null);
  const [activeForumId, setActiveForumId] = useState(initialActiveForumId);
  const [forumContentVersion, setForumContentVersion] = useState(0);
  const [forumEditorMode, setForumEditorMode] = useState("create");
  const [editingForumId, setEditingForumId] = useState(null);
  const [isForumEditorModalOpen, setIsForumEditorModalOpen] = useState(false);
  const [forumLimitNotice, setForumLimitNotice] = useState("");
  const [createForumCropState, setCreateForumCropState] = useState(null);
  const [createForumDraft, setCreateForumDraft] = useState(emptyForumDraft);

  const currentUserHandle = useMemo(() => normalizeProfileHandle(CURRENT_PROFILE_HANDLE), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => FOROS_FEATURED_SOURCES, []);

  const { rememberState: rememberForosStateHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen: !!selectedPostId || !!selectedOpinionId || !!selectedNewsId,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const forosHomeForums = useMemo(() => {
    void forumContentVersion;
    return getForosByMemberHandle(currentUserHandle);
  }, [currentUserHandle, forumContentVersion]);

  const activeForumFeed = useMemo(() => {
    if (!activeForumFeedId) {
      return null;
    }
    return forosHomeForums.find((forum) => forum.id === activeForumFeedId) ?? null;
  }, [activeForumFeedId, forosHomeForums]);

  const feedForumItems = useMemo(
    () =>
      forosHomeForums.map((forum) => ({
        id: forum.id,
        displayName: forum.title,
        initials: forum.title
          .split(" ")
          .slice(0, 2)
          .map((token) => token[0])
          .join("")
          .toUpperCase(),
        avatarUrl: forum.bannerUrl,
      })),
    [forosHomeForums]
  );

  const homeFeedPosts = useMemo(() => {
    const nowRef = Date.now();
    const targetForumIds = activeForumFeedId ? [activeForumFeedId] : forosHomeForums.map((forum) => forum.id);

    const index = new Map();
    targetForumIds.forEach((forumId) => {
      getForoPublications(forumId).forEach((post) => {
        if (!post?.id || index.has(post.id)) {
          return;
        }
        index.set(post.id, decoratePost(post, nowRef));
      });
    });

    return Array.from(index.values()).sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
  }, [activeForumFeedId, forosHomeForums]);

  const selectedHomePost = useMemo(
    () => homeFeedPosts.find((post) => post.id === selectedPostId) ?? null,
    [homeFeedPosts, selectedPostId]
  );

  const suggestedForums = useMemo(() => {
    const selectedTopic = FOROS_TOPIC_FILTERS.find((topic) => topic.id === activeTopicFilter);
    return getForosForTab(selectedTopic?.sourceTab ?? "para-ti");
  }, [activeTopicFilter]);

  const forumsForSearch = activeTab === "inicio" || activeTab === "mis-foros" ? forosHomeForums : suggestedForums;

  const searchedForums = useMemo(() => {
    const normalizedQuery = submittedSearchQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return [];
    }

    return forumsForSearch.filter((forum) => {
      const title = forum.title?.toLowerCase() ?? "";
      const description = forum.description?.toLowerCase() ?? "";
      return title.includes(normalizedQuery) || description.includes(normalizedQuery);
    });
  }, [forumsForSearch, submittedSearchQuery]);

  const activeForum = useMemo(() => getForoById(activeForumId), [activeForumId]);
  const activeForumOpinionItems = getForoOpinionItems(activeForumId);
  const activeForumNews = getForoNewsItems(activeForumId);
  const activeForumCommunications = getForoCommunicationItems(activeForumId);
  const currentForumRole = getForumRoleForHandle(activeForumId, currentUserHandle);
  const activeForumRules = useMemo(
    () => (Array.isArray(activeForum?.rules) ? activeForum.rules.slice(0, MAX_FORUM_RULES) : []),
    [activeForum?.rules]
  );

  const forumEditorFields = [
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
  ];

  useEffect(() => {
    if (activeForumId && !activeForum) {
      setActiveForumId(null);
    }
  }, [activeForum, activeForumId]);

  useEffect(() => {
    const handleForumContentPublished = () => {
      setForumContentVersion((current) => current + 1);
    };

    window.addEventListener("foro-content-published", handleForumContentPublished);
    return () => {
      window.removeEventListener("foro-content-published", handleForumContentPublished);
    };
  }, []);

  const { remember: rememberForosState } = useRememberState({
    rememberState: rememberForosStateHook,
    didRememberRef,
    onRememberState,
    getBasePayload: () => ({
      activeTab,
      activeForumId,
      selectedPostId,
      selectedOpinionId,
      selectedNewsId,
    }),
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberForosState });

  const { handleNavigate, handleAddNews, handleLogout, handleAsideSearchSubmit } = useViewNavigationActions({
    rememberState: rememberForosState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    originView: "foros",
    originSection: "Foros",
    getAddNewsPayload: () => ({ forumId: activeForumId }),
  });

  const handleOpenProfile = useCallback((profile) => {
    if (!profile) {
      return;
    }

    const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
    const snapshot = rememberForosState();
    didRememberRef.current = true;
    onOpenProfile?.(
      {
        id: resolvedProfile.id ?? resolvedProfile.handle ?? profile.id,
        displayName: resolvedProfile.displayName,
        handle: resolvedProfile.handle,
      },
      {
        originSection: "Foros",
        originView: "foros",
        stateSnapshot: snapshot,
      }
    );
  }, [didRememberRef, onOpenProfile, rememberForosState]);

  const handleOpenForumDetail = useCallback((forumId) => {
    if (!forumId) {
      return;
    }

    setActiveForumId(forumId);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    rememberForosState({ activeForumId: forumId, selectedPostId: null, selectedOpinionId: null, selectedNewsId: null });
  }, [rememberForosState, setSelectedOpinionId]);

  const handleToggleForumMembership = useCallback((forumId) => {
    const result = toggleForumMembership({ forumId, handle: currentUserHandle });
    if (!result?.success && result?.reason === "limit") {
      setForumLimitNotice(`Has alcanzado el límite de ${result.limit} foros.`);
      return result;
    }
    if (result?.success) {
      setForumContentVersion((current) => current + 1);
      setForumLimitNotice("");
    }
    return result;
  }, [currentUserHandle]);

  const handleUpdateMemberRole = useCallback(({ forumId, targetHandle, nextRole }) => {
    const result = setForumMemberRole({ forumId, actorHandle: currentUserHandle, targetHandle, nextRole });
    if (result?.success) {
      setForumContentVersion((current) => current + 1);
    }
    return result;
  }, [currentUserHandle]);

  const handleTransferAdmin = useCallback(({ forumId, targetHandle }) => {
    const result = transferForumAdmin({ forumId, actorHandle: currentUserHandle, targetHandle });
    if (result?.success) {
      setForumContentVersion((current) => current + 1);
    }
    return result;
  }, [currentUserHandle]);

  const handleModerateMember = useCallback(({ forumId, targetHandle, action }) => {
    const result = moderateForumMember({ forumId, actorHandle: currentUserHandle, targetHandle, action });
    if (result?.success) {
      setForumContentVersion((current) => current + 1);
    }
    return result;
  }, [currentUserHandle]);

  const handleCloseForumDetail = useCallback(() => {
    setActiveForumId(null);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    rememberForosState({ activeForumId: null, selectedPostId: null, selectedOpinionId: null, selectedNewsId: null });
  }, [rememberForosState, setSelectedOpinionId]);

  const handleSelectOpinion = useCallback((opinion) => {
    if (!opinion) {
      return;
    }
    openOpinionDetail(opinion.id);
    setSelectedNewsId(null);
    rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
  }, [openOpinionDetail, rememberForosState]);

  useEffect(() => registerInteractionHandlers({
    openOpinionDetail: (opinion) => {
      if (!opinion?.id) return;
      handleSelectOpinion(opinion);
    },
  }), [handleSelectOpinion, registerInteractionHandlers]);

  const handleSelectHomeFeedPost = useCallback((post) => {
    if (!post?.id) {
      return;
    }
    openPostDetail(post.id);
    rememberForosState({ selectedPostId: post.id, selectedOpinionId: null, selectedNewsId: null });
  }, [openPostDetail, rememberForosState]);

  const handleCloseHomeFeedPostDetail = useCallback(() => {
    closePostDetail();
    rememberForosState({ selectedPostId: null });
  }, [closePostDetail, rememberForosState]);

  useEffect(() => {
    if (activeForum || activeTab !== "inicio") {
      return undefined;
    }

    return registerInteractionHandlers({
      openPostDetail: (post) => {
        if (!post?.id) return;
        handleSelectHomeFeedPost(post);
      },
    });
  }, [activeForum, activeTab, handleSelectHomeFeedPost, registerInteractionHandlers]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForosState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForosState]);

  const handleSelectNews = useCallback((newsItem) => {
    if (!newsItem) {
      return;
    }
    setSelectedNewsId(newsItem.id);
    setSelectedOpinionId(null);
    rememberForosState({ selectedPostId: null, selectedNewsId: newsItem.id, selectedOpinionId: null });
  }, [rememberForosState, setSelectedOpinionId]);

  const handleCloseNewsDetail = useCallback(() => {
    setSelectedNewsId(null);
    rememberForosState({ selectedNewsId: null });
  }, [rememberForosState]);

  const handleSelectTab = useCallback((tabId) => {
    if (tabId === activeTab) {
      return;
    }

    setActiveTab(tabId);
    setSubmittedSearchQuery("");
    setSearchValue("");
    rememberForosState({ activeTab: tabId });
  }, [activeTab, rememberForosState]);

  const handleSearchSubmit = useCallback((event) => {
    event.preventDefault();
    setSubmittedSearchQuery(searchValue.trim());
  }, [searchValue]);

  const handleOpenCreateForumModal = useCallback(() => {
    setForumEditorMode("create");
    setEditingForumId(null);
    if (!canCreateOrJoinMoreForums(currentUserHandle)) {
      setForumLimitNotice(`Has alcanzado el límite de ${getForumMemberLimit()} foros.`);
      return;
    }

    setCreateForumDraft(emptyForumDraft);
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
  }, []);

  const handleForumBannerFileChange = useCallback((event) => {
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
  }, [createForumDraft.bannerCrop]);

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

  const handleOpenForumEditModal = useCallback((forumId) => {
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
  }, [showFeedback]);

  const handleRequestForumCommunication = useCallback((forumId) => {
    if (!forumId) {
      return;
    }

    onRequestAddNews?.({
      originView: "foros",
      originSection: "Foros",
      stateSnapshot: rememberForosState(),
      forumId,
      composerMode: "opinion",
      lockComposerMode: true,
      lockForumAudience: true,
    });
  }, [onRequestAddNews, rememberForosState]);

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
  }, [createForumDraft, currentUserHandle, editingForumId, forumEditorMode, handleCloseForumEditorModal, rememberForosState, setSelectedOpinionId, showFeedback]);

  const forumDetailContextValue = activeForum
    ? {
        opinionItems: activeForumOpinionItems,
        newsItems: activeForumNews,
        communicationItems: activeForumCommunications,
        currentUserForumRole: currentForumRole,
        onBack: handleCloseForumDetail,
        selectedOpinionId,
        selectedNewsId,
        onSelectOpinion: handleSelectOpinion,
        onCloseOpinionDetail: handleCloseOpinionDetail,
        onSelectNews: handleSelectNews,
        onCloseNewsDetail: handleCloseNewsDetail,
        visibilityRootRef: scrollContainerRef,
        onToggleMembership: handleToggleForumMembership,
        onRequestForumCommunication: handleRequestForumCommunication,
        onRequestEditForum: handleOpenForumEditModal,
        onShowFeedback: showFeedback,
        onUpdateMemberRole: handleUpdateMemberRole,
        onTransferAdmin: handleTransferAdmin,
        onModerateMember: handleModerateMember,
      }
    : null;

  const getCurrentRoleLabel = useCallback((forum) => {
    const role = forum?.members?.find((member) => member.handle === currentUserHandle)?.role;
    if (!role) {
      return null;
    }
    return role.charAt(0).toUpperCase() + role.slice(1);
  }, [currentUserHandle]);

  return {
    refs: { scrollContainerRef, asideRef, forumBannerFileInputRef },
    topExploreTrends,
    featuredSources,
    forosMainTabs: FOROS_MAIN_TABS,
    forosTopicFilters: FOROS_TOPIC_FILTERS,
    navigation: {
      handleNavigate,
      handleAddNews,
      handleLogout,
      handleAsideSearchSubmit,
      handleOpenProfile,
    },
    filters: {
      activeTab,
      activeTopicFilter,
      searchValue,
      forumLimitNotice,
      submittedSearchQuery,
      activeForumFeed,
      activeForumFeedId,
      feedForumItems,
      setSearchValue,
      setActiveTopicFilter,
      setActiveForumFeedId,
      clearForumLimitNotice: () => setForumLimitNotice(""),
      handleSearchSubmit,
      handleSelectTab,
      getCurrentRoleLabel,
    },
    detailSelection: {
      activeForum,
      activeForumRules,
      forosHomeForums,
      suggestedForums,
      searchedForums,
      homeFeedPosts,
      selectedHomePost,
      postDetailConversationMode,
      forumDetailContextValue,
      handleOpenForumDetail,
      handleCloseHomeFeedPostDetail,
      handleOpenCreateForumModal,
    },
    editorState: {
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
  };
}
