import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { FOROS_FEATURED_SOURCES } from "../data";
import { FOROS_MAIN_TABS, FOROS_TOPIC_FILTERS } from "../Foros.constants";
import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import useRememberState from "../../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";
import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { CURRENT_PROFILE_HANDLE, getProfileByHandle, normalizeProfileHandle } from "../../../shared/data/profiles";
import { getExploreParaTiTopTrends } from "../../../shared/data/explore";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import { normalizeForosTab } from "./forosLogic.helpers";
import useForosDerivedData from "./useForosDerivedData";
import useForumEditorController from "./useForumEditorController";
import useForosForumActions from "./useForosForumActions";
import useForosPostActions from "./useForosPostActions";
import {
  buildForosTabPath,
  buildForumPath,
  buildNewsPath,
  buildOpinionPath,
  buildPostPath,
} from "../../../app/navigation/config/detailRoutes.config";

export function useForosController({
  onRememberState,
  initialScrollTop = 0,
  initialActiveTab = "inicio",
  initialActiveForumId = null,
  initialSelectedOpinionId = null,
  initialSelectedNewsId = null,
  initialSelectedPostId = null,
}) {
  const navigate = useNavigate();
  const { onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } = useAppShell();
  const { showFeedback } = useFeedback();
  const { registerInteractionHandlers, closeFeedDetail } = usePostInteraction();
  const viewStateScope = useViewStateScope();
  const routeIdentity = viewStateScope?.routeKey ?? "foros";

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
    setSelectedId: setSelectedPostId,
    detailConversationMode: postDetailConversationMode,
    openDetail: openPostDetail,
    closeDetail: closePostDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedPostId });

  const [selectedNewsId, setSelectedNewsId] = useState(initialSelectedNewsId);
  const [activeTab, setActiveTab] = useState(normalizeForosTab(initialActiveTab));

  const hydratedRouteRef = useRef(null);

  useEffect(() => {
    if (hydratedRouteRef.current === routeIdentity) {
      return;
    }

    hydratedRouteRef.current = routeIdentity;
    setSelectedOpinionId(initialSelectedOpinionId ?? null);
    setSelectedPostId(initialSelectedPostId ?? null);
    setSelectedNewsId(initialSelectedNewsId ?? null);
  }, [
    initialSelectedNewsId,
    initialSelectedOpinionId,
    initialSelectedPostId,
    routeIdentity,
    setSelectedOpinionId,
    setSelectedPostId,
  ]);

  const [searchValue, setSearchValue] = useState("");
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState("");
  const [activeTopicFilter, setActiveTopicFilter] = useState("para-ti");
  const [activeForumFeedId, setActiveForumFeedId] = useState(null);
  const [activeForumId, setActiveForumId] = useState(initialActiveForumId);
  const [forumContentVersion, setForumContentVersion] = useState(0);

  const currentUserHandle = useMemo(() => normalizeProfileHandle(CURRENT_PROFILE_HANDLE), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => FOROS_FEATURED_SOURCES, []);

  const { rememberState: rememberForosStateHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen: !!selectedPostId || !!selectedOpinionId || !!selectedNewsId,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const {
    forosHomeForums,
    activeForumFeed,
    feedForumItems,
    homeFeedPosts,
    selectedHomePost,
    suggestedForums,
    searchedForums,
    activeForum,
    activeForumOpinionItems,
    activeForumNews,
    activeForumCommunications,
    currentForumRole,
    activeForumRules,
  } = useForosDerivedData({
    currentUserHandle,
    forumContentVersion,
    activeForumFeedId,
    activeTopicFilter,
    activeTab,
    submittedSearchQuery,
    selectedPostId,
    activeForumId,
  });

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

  const {
    forumLimitNotice,
    setForumLimitNotice,
    forumEditorState,
    handleOpenCreateForumModal,
    handleOpenForumEditModal,
  } = useForumEditorController({
    currentUserHandle,
    forumBannerFileInputRef,
    rememberForosState,
    setActiveForumId,
    setActiveTab,
    setSelectedOpinionId,
    setSelectedNewsId,
    setForumContentVersion,
    showFeedback,
  });

  const handleForumRouteChange = useCallback((forumId) => {
    navigate(forumId ? buildForumPath(forumId) : "/foros");
  }, [navigate]);

  const handleTabRouteChange = useCallback(
    (tabId) => {
      navigate(buildForosTabPath(tabId));
    },
    [navigate]
  );

  const handlePostRouteChange = useCallback((postId) => {
    navigate(postId ? buildPostPath(postId) : "/foros");
  }, [navigate]);

  const handleOpinionRouteChange = useCallback((opinionId) => {
    navigate(opinionId ? buildOpinionPath(opinionId) : "/foros");
  }, [navigate]);

  const handleNewsRouteChange = useCallback((newsId) => {
    navigate(newsId ? buildNewsPath(newsId) : "/foros");
  }, [navigate]);

  const {
    handleOpenForumDetail,
    handleToggleForumMembership,
    handleUpdateMemberRole,
    handleTransferAdmin,
    handleModerateMember,
    handleCloseForumDetail,
    handleSelectTab: onSelectTab,
    handleSearchSubmit: onSearchSubmit,
  } = useForosForumActions({
    currentUserHandle,
    rememberForosState,
    setActiveForumId,
    setActiveTab,
    setForumContentVersion,
    setForumLimitNotice,
    setSearchValue,
    setSelectedNewsId,
    setSelectedOpinionId,
    setSubmittedSearchQuery,
    onForumRouteChange: handleForumRouteChange,
    onTabRouteChange: handleTabRouteChange,
  });

  const handleSelectTab = useCallback((tabId) => onSelectTab(tabId, activeTab), [activeTab, onSelectTab]);
  const handleSearchSubmit = useCallback((event) => onSearchSubmit(event, searchValue), [onSearchSubmit, searchValue]);

  const {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleCloseHomeFeedPostDetail,
    handleSelectNews,
    handleCloseNewsDetail,
  } = useForosPostActions({
    activeForum,
    activeTab,
    closeOpinionDetail,
    closePostDetail,
    openOpinionDetail,
    openPostDetail,
    registerInteractionHandlers,
    rememberForosState,
    setSelectedNewsId,
    setSelectedOpinionId,
    onPostRouteChange: handlePostRouteChange,
    onOpinionRouteChange: handleOpinionRouteChange,
    onNewsRouteChange: handleNewsRouteChange,
    closeFeedDetail,
  });

  const handleRequestForumCommunication = useCallback(
    (forumId) => {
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
    },
    [onRequestAddNews, rememberForosState]
  );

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

  const getCurrentRoleLabel = useCallback(
    (forum) => {
      const role = forum?.members?.find((member) => member.handle === currentUserHandle)?.role;
      if (!role) {
        return null;
      }
      return role.charAt(0).toUpperCase() + role.slice(1);
    },
    [currentUserHandle]
  );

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
    editorState: forumEditorState,
  };
}
