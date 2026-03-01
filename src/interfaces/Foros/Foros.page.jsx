import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Foros.module.css";
import shared from "../../shared/styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import { TrendPanel } from "../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import TagChip from "../../components/uiUtils/TagChip";
import { FEED_ITEM_TYPE, FeedItemList, PostDetailPanel } from "../../components/feeds";
import EntityFilterBar from "../../components/uiUtils/EntityFilterBar";
import EntityEditorModal, {
  EntityEditorForm,
  EditorField,
} from "../../components/modals/EntityEditorModal";
import entityEditorPatterns from "../../shared/styles/EntityEditorPatterns.module.css";
import { MediaCropModal } from "../../components/modals/MediaCropModal";
import ContextNoticeBar from "../../components/uiUtils/ContextNoticeBar";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import {
  FOROS_FEATURED_SOURCES,
  getForoById,
  getForoNewsItems,
  getForoOpinionItems,
  getForoPublications,
  getForosByMemberHandle,
  getForosForTab,
  getForumMemberLimit,
  canCreateOrJoinMoreForums,
  toggleForumMembership,
  createForum,
  getForumRoleForHandle,
  setForumMemberRole,
  transferForumAdmin,
  moderateForumMember,
  getForoCommunicationItems,
  updateForum,
} from "./Foros.data";
import { LIMITS } from "../../shared/config/constants";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { formatNumber, formatRelativeTime } from "../../shared/utils/date";
import ForumDetailView from "./ForumDetail";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useRememberState from "../../shared/hooks/useRememberState";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import useDetailSelection from "../../shared/hooks/useDetailSelection";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { ForumProfileProvider } from "../../shared/contexts/ForumProfileContext";
import { ForumDetailProvider } from "../../shared/contexts/ForumDetailContext";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";

const FOROS_MAIN_TABS = [
  { id: "inicio", label: "Inicio" },
  { id: "mis-foros", label: "Mis foros" },
  { id: "sugeridos", label: "Sugeridos" },
];

const FOROS_TOPIC_FILTERS = [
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

const buildCropImageStyle = (crop) => {
  if (!crop?.rect) {
    return undefined;
  }

  const centerX = (crop.rect.x + crop.rect.width / 2) * 100;
  const centerY = (crop.rect.y + crop.rect.height / 2) * 100;
  const style = {
    objectPosition: `${centerX}% ${centerY}%`,
  };

  if (crop.zoom && crop.zoom !== 1) {
    style.transform = `scale(${crop.zoom})`;
  }

  return style;
};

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

export default function ForosPage({
  onRememberState,
  initialScrollTop = 0,
  initialActiveTab = "inicio",
  initialActiveForumId = null,
  initialSelectedOpinionId = null,
  initialSelectedNewsId = null,
  initialSelectedPostId = null,
}) {
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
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
  const { rememberState: rememberForosStateHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen: !!selectedPostId || !!selectedOpinionId || !!selectedNewsId,
  });
  const forumBannerFileInputRef = useRef(null);

  useParallelAsideScroll({ asideRef, scrollContainerRef });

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
  const [createForumDraft, setCreateForumDraft] = useState({
    title: "",
    description: "",
    rules: [],
    bannerUrl: null,
    bannerPreview: null,
    bannerCrop: null,
  });
  const { showFeedback } = useFeedback();
  const { registerInteractionHandlers } = usePostInteraction();
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => FOROS_FEATURED_SOURCES, []);
  const currentUserHandle = useMemo(
    () => normalizeProfileHandle(CURRENT_PROFILE_HANDLE),
    []
  );

  const forosHomeForums = useMemo(() => {
    void forumContentVersion;
    return getForosByMemberHandle(currentUserHandle);
  }, [currentUserHandle, forumContentVersion]);

    // Foro actualmente “filtrando” en el feed (equivalente al filtro por usuario en Home)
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
    const targetForumIds = activeForumFeedId
      ? [activeForumFeedId]
      : forosHomeForums.map((forum) => forum.id);

    const index = new Map();
    targetForumIds.forEach((forumId) => {
      getForoPublications(forumId).forEach((post) => {
        if (!post?.id || index.has(post.id)) {
          return;
        }
        index.set(post.id, decoratePost(post, nowRef));
      });
    });

    return Array.from(index.values()).sort(
      (a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
    );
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
    () => (Array.isArray(activeForum?.rules) ? activeForum.rules.slice(0, 10) : []),
    [activeForum?.rules]
  );

  const forumEditorFields = [
    {
      id: "forum-title",
      label: "Nombre",
      type: "text",
      value: createForumDraft.title,
      maxLength: 80,
      onChange: (event) =>
        setCreateForumDraft((current) => ({ ...current, title: event.target.value })),
      layout: {
        customClassName: entityEditorPatterns.afterMediaEditorField,
      },
    },
    {
      id: "forum-description",
      label: "Descripción",
      type: "textarea",
      value: createForumDraft.description,
      maxLength: 280,
      onChange: (event) =>
        setCreateForumDraft((current) => ({ ...current, description: event.target.value })),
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

  // useScrollRestore maneja la restauración y persistencia del scroll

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

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberForosState,
  });

  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleAsideSearchSubmit,
  } = useViewNavigationActions({
    rememberState: rememberForosState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    originView: "foros",
    originSection: "Foros",
    getAddNewsPayload: () => ({
      forumId: activeForumId,
    }),
  });

  const handleOpenProfile = useCallback(
    (profile) => {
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
    },
    [didRememberRef, onOpenProfile, rememberForosState]
  );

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
    const result = setForumMemberRole({
      forumId,
      actorHandle: currentUserHandle,
      targetHandle,
      nextRole,
    });
    if (result?.success) {
      setForumContentVersion((current) => current + 1);
    }
    return result;
  }, [currentUserHandle]);

  const handleTransferAdmin = useCallback(({ forumId, targetHandle }) => {
    const result = transferForumAdmin({
      forumId,
      actorHandle: currentUserHandle,
      targetHandle,
    });
    if (result?.success) {
      setForumContentVersion((current) => current + 1);
    }
    return result;
  }, [currentUserHandle]);

  const handleModerateMember = useCallback(({ forumId, targetHandle, action }) => {
    const result = moderateForumMember({
      forumId,
      actorHandle: currentUserHandle,
      targetHandle,
      action,
    });
    if (result?.success) {
      setForumContentVersion((current) => current + 1);
    }
    return result;
  }, [currentUserHandle]);


  const handleCloseForumDetail = () => {
    setActiveForumId(null);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    rememberForosState({ activeForumId: null, selectedPostId: null, selectedOpinionId: null, selectedNewsId: null });
  };

  const handleSelectOpinion = useCallback((opinion) => {
    if (!opinion) {
      return;
    }
    openOpinionDetail(opinion.id);
    setSelectedNewsId(null);
    rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
  }, [openOpinionDetail, rememberForosState]);

  useEffect(() => {
    return registerInteractionHandlers({
      openOpinionDetail: (opinion) => {
        if (!opinion?.id) return;
        handleSelectOpinion(opinion);
      },
    });
  }, [handleSelectOpinion, registerInteractionHandlers]);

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
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        handleSelectHomeFeedPost(post);
      },
    });
  }, [activeForum, activeTab, handleSelectHomeFeedPost, registerInteractionHandlers]);

  const handleCloseOpinionDetail = () => {
    closeOpinionDetail();
    rememberForosState({ selectedOpinionId: null });
  };

  const handleSelectNews = (newsItem) => {
    if (!newsItem) {
      return;
    }
    setSelectedNewsId(newsItem.id);
    setSelectedOpinionId(null);
    rememberForosState({ selectedPostId: null, selectedNewsId: newsItem.id, selectedOpinionId: null });
  };

  const handleCloseNewsDetail = () => {
    setSelectedNewsId(null);
    rememberForosState({ selectedNewsId: null });
  };

  const handleSelectTab = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    setActiveTab(tabId);
    setSubmittedSearchQuery("");
    setSearchValue("");
    rememberForosState({ activeTab: tabId });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setSubmittedSearchQuery(searchValue.trim());
  };

  const handleOpenCreateForumModal = () => {
    setForumEditorMode("create");
    setEditingForumId(null);
    if (!canCreateOrJoinMoreForums(currentUserHandle)) {
      setForumLimitNotice(`Has alcanzado el límite de ${getForumMemberLimit()} foros.`);
      return;
    }

    setCreateForumDraft({
      title: "",
      description: "",
      rules: [],
      bannerUrl: null,
      bannerPreview: null,
      bannerCrop: null,
    });
    setCreateForumCropState(null);
    setIsForumEditorModalOpen(true);
  };

  const handleCloseForumEditorModal = () => {
    setIsForumEditorModalOpen(false);
    setEditingForumId(null);
    setCreateForumCropState(null);
  };

  const handleRequestForumBannerFile = () => {
    forumBannerFileInputRef.current?.click();
  };

  const handleForumBannerFileChange = (event) => {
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
  };

  const handleConfirmForumBannerCrop = (cropResult) => {
    setCreateForumDraft((current) => ({
      ...current,
      bannerPreview: cropResult?.previewUrl ?? current.bannerPreview,
      bannerCrop: cropResult,
    }));
    setCreateForumCropState(null);
  };

  const handleAddForumRule = () => {
    setCreateForumDraft((current) => {
      if ((current.rules ?? []).length >= MAX_FORUM_RULES) {
        return current;
      }
      return {
        ...current,
        rules: [...(current.rules ?? []), ""],
      };
    });
  };

  const handleForumRuleChange = (index, value) => {
    setCreateForumDraft((current) => {
      const nextRules = [...(current.rules ?? [])];
      nextRules[index] = value;
      return { ...current, rules: nextRules };
    });
  };

  const handleRemoveForumRule = (index) => {
    setCreateForumDraft((current) => ({
      ...current,
      rules: (current.rules ?? []).filter((_, ruleIndex) => ruleIndex !== index),
    }));
  };

  const handleSaveForum = () => {
    const sanitizedTitle = createForumDraft.title.trim();
    const sanitizedRules = (createForumDraft.rules ?? [])
      .map((rule) => rule.trim())
      .filter(Boolean);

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
  };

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

  const renderForumList = useCallback((forums, { showRoleChip = false } = {}) => (
    <ul className={styles.forumList}>
      {forums.map((forum) => {
        const avatarMembers = forum.members.slice(0, 5);
        const roleLabel = showRoleChip ? getCurrentRoleLabel(forum) : null;
        return (
          <li key={forum.id} className={styles.forumCard}>
            <button
              type="button"
              className={styles.forumCardButton}
              onClick={() => handleOpenForumDetail(forum.id)}
            >
              <div className={styles.forumBanner}>
                <img src={forum.bannerUrl} alt={forum.bannerAlt ?? ""} loading="lazy" />
              </div>
              <div className={styles.forumHeader}>
                <div className={styles.forumTitleBlock}>
                  <div className={styles.forumTitleRow}>
                    <h3 className={styles.forumTitle}>{forum.title}</h3>
                    {roleLabel ? <TagChip label={roleLabel} variant="static" /> : null}
                  </div>
                  <div className={styles.forumMembersRow}>
                    <p className={styles.forumMeta}>{formatNumber(forum.memberCount)} miembros</p>
                    <div className={styles.memberAvatars} role="group">
                      {avatarMembers.map((member) => (
                        <button
                          key={`${forum.id}-${member.handle}`}
                          type="button"
                          className={styles.memberAvatarButton}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleOpenProfile(member.profile);
                          }}
                        >
                          <img
                            className={styles.memberAvatar}
                            src={member.profile?.avatarUrl}
                            alt={member.profile?.displayName ?? ""}
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <p className={styles.forumDescription}>{forum.description}</p>
            </button>
          </li>
        );
      })}
    </ul>
  ), [getCurrentRoleLabel, handleOpenForumDetail, handleOpenProfile]);


  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <div className={`${layoutStyles.page} ${shared.page}`}>
      <div className={`${layoutStyles.layout} ${shared.layout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
        />

        <ForumProfileProvider onOpenProfile={handleOpenProfile}>
          <div
            ref={scrollContainerRef}
            className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
          >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.forosFeed} aria-label="Foros">
              <div className={shared.scrollArea}>
                {activeForum ? (
                  <ForumDetailProvider value={forumDetailContextValue}>
                    <ForumDetailView forum={activeForum} />
                  </ForumDetailProvider>
                ) : (
                  selectedHomePost ? (
                    <PostDetailPanel
                      post={selectedHomePost}
                      backButtonAriaLabel="Volver al inicio de foros"
                      onBack={handleCloseHomeFeedPostDetail}
                        visibilityRootRef={scrollContainerRef}
                      initialConversationMode={postDetailConversationMode}
                      autoFocusComposer={postDetailConversationMode === "discursion"}
                    />
                  ) : (
                    <>
                      <div className={styles.stickyRegion}>
                        <form className={styles.searchRow} onSubmit={handleSearchSubmit}>
                          <button
                            type="button"
                            className={styles.filterButton}
                            aria-label="Abrir filtros de foros"
                          >
                            <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                          </button>
                          <label className={styles.search}>
                            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                            <div className={styles.searchField}>
                              <input
                                type="search"
                                placeholder="Buscar foros"
                                aria-label="Buscar foros"
                                value={searchValue}
                                maxLength={LIMITS.searchMaxLength}
                                onChange={(event) => setSearchValue(event.target.value)}
                                className={styles.searchInput}
                              />
                            </div>
                          </label>
                          <button
                            type="button"
                            className={styles.createForumButton}
                            aria-label="Crear foro"
                            onClick={handleOpenCreateForumModal}
                          >
                            <i className="fa-solid fa-plus" aria-hidden="true"></i>
                          </button>
                        </form>

                        <div className={styles.tablist} role="tablist" aria-label="Secciones de foros">
                          {FOROS_MAIN_TABS.map((tab) => {
                            const isActive = tab.id === activeTab;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`.trim()}
                                onClick={() => handleSelectTab(tab.id)}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>

                        {activeTab === "sugeridos" ? (
                          <div className={styles.topicFilters} aria-label="Temáticas sugeridas">
                            {FOROS_TOPIC_FILTERS.map((topic) => {
                              const isActive = topic.id === activeTopicFilter;
                              return (
                                <button
                                  key={topic.id}
                                  type="button"
                                  className={`${styles.topicChip} ${isActive ? styles.topicChipActive : ""}`.trim()}
                                  onClick={() => setActiveTopicFilter(topic.id)}
                                >
                                  {topic.label}
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>

                      {forumLimitNotice ? (
                        <ContextNoticeBar
                          text={forumLimitNotice}
                          actionLabel="Cerrar"
                          actionAriaLabel="Cerrar aviso"
                          onAction={() => setForumLimitNotice("")}
                        />
                      ) : null}

                      {submittedSearchQuery
                        ? renderForumList(searchedForums, { showRoleChip: activeTab !== "sugeridos" })
                        : activeTab === "inicio"
                          ? (
                            <>
                              <EntityFilterBar
                                items={feedForumItems}
                                activeId={activeForumFeedId}
                                onToggle={(forumId) =>
                                  setActiveForumFeedId((current) => (current === forumId ? null : forumId))
                                }
                                actionLabel="Foros"
                                actionIcon="fa-solid fa-comments"
                                onAction={() => {
                                  setActiveForumFeedId(null);
                                  handleSelectTab("mis-foros");
                                }}
                                emptyLabel="Aún no perteneces a foros."
                                mediaVariant="banner"
                              />

                              {activeForumFeed ? (
                                <ContextNoticeBar
                                  text={
                                    <>
                                      Mostrando publicaciones de <strong>{activeForumFeed.title}</strong>.
                                    </>
                                  }
                                  actionLabel="Quitar filtro"
                                  actionAriaLabel="Quitar filtro de publicaciones"
                                  onAction={() => setActiveForumFeedId(null)}
                                />
                              ) : null}

                              <FeedItemList
                                type={FEED_ITEM_TYPE.post}
                                items={homeFeedPosts}
                                isLoading={false}
                                error={null}
                                emptyMessage="Aún no hay noticias en tus foros."
                                          />
                            </>
                          )
                          : activeTab === "mis-foros"
                            ? renderForumList(forosHomeForums, { showRoleChip: true })
                            : renderForumList(suggestedForums)}
                    </>
                  )
                )}
              </div>
            </section>
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="foro"
          >
            <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
              <AsideSearch onSubmit={handleAsideSearchSubmit} />
              {activeForumRules.length ? (
                <section className={styles.forumRulesCard} aria-label="Normas del foro">
                  <div className={styles.forumRulesCardHeader}>
                    <h2 className={styles.forumRulesCardTitle}>Normas</h2>
                  </div>
                  <ol className={styles.forumRulesList}>
                    {activeForumRules.map((rule, index) => (
                      <li key={`${activeForum.id}-aside-rule-${index}`}>{rule}</li>
                    ))}
                  </ol>
                </section>
              ) : null}
              <TrendPanel title="Tendencias" items={topExploreTrends} />
              <FeaturedSourcesPanel
                title="Fuentes destacadas"
                titleId="foros-featured-sources-title"
                items={featuredSources}
                headerActionLabel="Ver todas las recomendaciones"
                onItemClick={(item) => handleOpenProfile(item)}
              />
            </div>
          </aside>
          </div>
        </ForumProfileProvider>
      </div>
      <EntityEditorModal
        isOpen={isForumEditorModalOpen}
        title={forumEditorMode === "edit" ? "Editar foro" : "Crear foro"}
        titleId="create-forum-title"
        onRequestClose={handleCloseForumEditorModal}
        primaryAction={{
          label: forumEditorMode === "edit" ? "Guardar cambios" : "Crear foro",
          onClick: handleSaveForum,
          disabled: !createForumDraft.title.trim(),
        }}
        secondaryAction={{
          label: "Cancelar",
          onClick: handleCloseForumEditorModal,
        }}
        closeConfirmTitle="Descartar cambios"
        closeConfirmDescription="Si cierras ahora, se perderán los cambios del foro. ¿Quieres continuar?"
      >
        <section className={entityEditorPatterns.mediaEditor}>
          <div className={entityEditorPatterns.mediaPreviewStage}>
            <div
              className={entityEditorPatterns.mediaCoverContainer}
              data-has-image={createForumDraft.bannerPreview ? "true" : "false"}
            >
              <div className={entityEditorPatterns.modalCoverWrapper}>
              {createForumDraft.bannerPreview ? (
                <img
                  src={createForumDraft.bannerPreview}
                  alt="Previsualización del banner del foro"
                  className={entityEditorPatterns.modalCoverImage}
                  style={buildCropImageStyle(createForumDraft.bannerCrop)}
                />
              ) : null}
              <button
                type="button"
                className={entityEditorPatterns.coverActionButton}
                onClick={handleRequestForumBannerFile}
                aria-label="Cambiar banner del foro"
              >
                <span className={entityEditorPatterns.coverCameraBadge} aria-hidden="true">
                  <i className="fa-solid fa-camera"></i>
                </span>
              </button>
            </div>
              <input
                ref={forumBannerFileInputRef}
                type="file"
                accept="image/*"
                className={entityEditorPatterns.hiddenFileInput}
                onChange={handleForumBannerFileChange}
              />
            </div>
          </div>
        </section>

        <EntityEditorForm fields={forumEditorFields} />

        <EditorField>
          <div className={entityEditorPatterns.fieldLabelRow}>
            <span>Normas</span>
            <button
              type="button"
              className={entityEditorPatterns.addItemButton}
              onClick={handleAddForumRule}
              disabled={(createForumDraft.rules ?? []).length >= MAX_FORUM_RULES}
              aria-disabled={(createForumDraft.rules ?? []).length >= MAX_FORUM_RULES || undefined}
            >
              <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
            </button>
          </div>
          <ul className={entityEditorPatterns.editableList}>
            {(createForumDraft.rules ?? []).length === 0 ? (
              <li className={entityEditorPatterns.editableEmpty}>Añade la primera norma del foro.</li>
            ) : (
              createForumDraft.rules.map((rule, index) => (
                <li key={`forum-rule-${index}`} className={entityEditorPatterns.editableItem}>
                  <input
                    type="text"
                    value={rule}
                    onChange={(event) => handleForumRuleChange(index, event.target.value)}
                    placeholder="Norma del foro"
                    className={entityEditorPatterns.editableInput}
                  />
                  <div className={entityEditorPatterns.editableActions}>
                    <button
                      type="button"
                      className={entityEditorPatterns.removeItemButton}
                      onClick={() => handleRemoveForumRule(index)}
                      aria-label="Eliminar norma"
                    >
                      <i className="fa-solid fa-trash" aria-hidden="true"></i>
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </EditorField>
      </EntityEditorModal>

      {createForumCropState ? (
        <MediaCropModal
          isOpen={Boolean(createForumCropState)}
          previewUrl={createForumCropState.previewUrl}
          name={createForumCropState.name}
          aspectOptions={createForumCropState.aspectOptions}
          autoOption={createForumCropState.autoOption}
          initialCrop={createForumCropState.initialCrop}
          onConfirm={handleConfirmForumBannerCrop}
          onClose={() => setCreateForumCropState(null)}
        />
      ) : null}
    </div>
    </SidebarActionsProvider>
  );
}
