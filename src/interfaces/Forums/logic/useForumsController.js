import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FOROS_FEATURED_SOURCES, getForoById, getForoByRouteOrId } from "../../../features/forums/repositories/forum";
import { FOROS_MAIN_TABS, FOROS_TOPIC_FILTERS } from "../forums.constants";
import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import useRememberState from "../../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";
import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import { resolveViewStateScopeInitials } from "../../../shared/contexts/viewStateScope.helpers";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../shared/repositories/profile/normalizers";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import { useI18n } from "../../../shared/contexts/I18nContext";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import { normalizeForosTab, normalizeForumDetailTab } from "./forumsLogic.helpers";
import useForumsDerivedData from "./useForumsDerivedData";
import useForumEditorController from "./useForumEditorController";
import useForumsForumActions from "./useForumsForumActions";
import useForumsNewsActions from "./useForumsNewsActions";
import useForumsHydration from "./useForumsHydration";
import { getForumRoleLabel } from "./forumRoleLabels";
import {
  buildForosTabPath,
  buildForumPath,
  buildForumsSearchPath,
} from "../../../app/next/routing/helpers/viewRouteHelpers";
import { appendReturnToQuery } from "../../../app/next/navigation/nextNavigationContract";

function logForosDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][foros] " + step, payload);
}

export default function useForumsController({
  onNavigatePath,
  currentPathForReturn = "/forums",
  detailReturnPath = "/forums",
  onRememberState,
  initialScrollTop = 0,
  initialActiveTab = "inicio",
  initialActiveForumId = null,
  initialSelectedOpinionId = null,
  initialSelectedNewsId = null,
  initialActiveForumTab = "opiniones",
  initialActiveTopicFilter = "para-ti",
}) {
  const { onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } = useAppShell();
  const { t } = useI18n();
  const { showFeedback } = useFeedback();
  const { registerInteractionHandlers, closeFeedDetail, openFeedDetail } = useFeedInteraction();
  const viewStateScope = useViewStateScope();

  const scopedInitials = resolveViewStateScopeInitials(viewStateScope, {
    initialScrollTop,
    initialActiveTab,
    initialActiveForumId,
    initialSelectedOpinionId,
    initialSelectedNewsId,
    initialActiveForumTab,
    initialActiveTopicFilter,
    onRememberState,
  });

  const resolvedInitialScrollTop = scopedInitials.initialScrollTop;
  const resolvedInitialActiveTab = scopedInitials.initialActiveTab;
  const resolvedInitialActiveForumId = scopedInitials.initialActiveForumId;
  const resolvedInitialSelectedOpinionId = scopedInitials.initialSelectedOpinionId;
  const resolvedInitialSelectedNewsId = scopedInitials.initialSelectedNewsId;
  const resolvedInitialActiveForumTab = normalizeForumDetailTab(scopedInitials.initialActiveForumTab);
  const resolvedInitialActiveTopicFilter = scopedInitials.initialActiveTopicFilter ?? "para-ti";
  const resolvedRememberState = scopedInitials.onRememberState;

  const routeIdentity = viewStateScope?.routeKey ?? "foros";
  const hydratedTabRef = useRef(null);

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const forumBannerFileInputRef = useRef(null);

  const {
    selectedId: selectedOpinionId,
    setSelectedId: setSelectedOpinionId,
    openDetail: openOpinionDetail,
    closeDetail: closeOpinionDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedOpinionId });

  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode: newsDetailConversationMode,
    openDetail: openNewsDetail,
    closeDetail: closeNewsDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedNewsId });
  const [activeTab, setActiveTab] = useState(normalizeForosTab(resolvedInitialActiveTab));
  const [activeForumId, setActiveForumId] = useState(resolvedInitialActiveForumId);
  const [searchValue, setSearchValue] = useState("");
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState("");
  const [activeTopicFilter, setActiveTopicFilter] = useState(resolvedInitialActiveTopicFilter);
  const [activeForumFeedId, setActiveForumFeedId] = useState(null);
  const [forumContentVersion, setForumContentVersion] = useState(0);

  const hydratedRouteRef = useRef(null);

  useForumsHydration({
    routeIdentity,
    resolvedInitialSelectedOpinionId,
    resolvedInitialSelectedNewsId,
    setSelectedOpinionId,
    setSelectedNewsId,
    hydratedRouteRef,
    resolvedInitialActiveTab,
    resolvedInitialActiveForumId,
    normalizeForosTab,
    hydratedTabRef,
    setActiveTab,
    setActiveForumId,
    resolvedInitialActiveTopicFilter,
    setActiveTopicFilter,
    onHydrationDebug: logForosDebug,
  });


  const currentUserHandle = useMemo(() => normalizeProfileHandle(CURRENT_PROFILE_HANDLE), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => FOROS_FEATURED_SOURCES, []);
  const localizedMainTabs = useMemo(
    () =>
      FOROS_MAIN_TABS.map((tab) => ({
        ...tab,
        label: t(tab.labelKey, {}, tab.fallbackLabel ?? tab.label ?? tab.id),
      })),
    [t]
  );
  const localizedTopicFilters = useMemo(
    () =>
      FOROS_TOPIC_FILTERS.map((topic) => ({
        ...topic,
        label: t(topic.labelKey, {}, topic.fallbackLabel ?? topic.label ?? topic.id),
      })),
    [t]
  );

  const { rememberState: rememberForosStateHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedNewsId || !!selectedOpinionId,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const {
    forosHomeForums,
    activeForumFeed,
    feedForumItems,
    homeFeedNews,
    selectedHomeNews,
    suggestedForums,
    searchedForums,
    activeForum,
    activeForumOpinionItems,
    activeForumNews,
    activeForumCommunications,
    currentForumRole,
    activeForumRules,
  } = useForumsDerivedData({
    currentUserHandle,
    forumContentVersion,
    activeForumFeedId,
    activeTopicFilter,
    activeTab,
    submittedSearchQuery,
    selectedNewsId,
    activeForumId,
  });

  useEffect(() => {
    if (activeForumId && !activeForum) {
      logForosDebug("active-forum-missing-reset", {
        activeForumId,
        routeIdentity,
      });
      setActiveForumId(null);
    }
  }, [activeForum, activeForumId, routeIdentity]);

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
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      activeTab,
      activeForumId,
      activeTopicFilter,
      activeForumTab: resolvedInitialActiveForumTab,
      selectedNewsId,
      selectedOpinionId,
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
    const targetForum = forumId ? getForoByRouteOrId(forumId) ?? activeForum ?? null : null;
    const targetPath = targetForum
      ? appendReturnToQuery(buildForumPath(targetForum.routeId ?? targetForum.id), currentPathForReturn)
      : detailReturnPath;
    logForosDebug("handleForumRouteChange:navigate", {
      forumId,
      targetPath,
      routeForumId: targetForum?.routeId ?? null,
      resolvedForumId: targetForum?.id ?? null,
    });
    onNavigatePath?.(targetPath);
  }, [activeForum, currentPathForReturn, detailReturnPath, onNavigatePath]);

  const handleTabRouteChange = useCallback(
    (tabId, topicId = null) => {
      const targetPath = buildForosTabPath(tabId, {
        topicId: tabId === "suggested" ? topicId ?? activeTopicFilter : null,
      });
      logForosDebug("handleTabRouteChange:navigate", {
        tabId,
        targetPath,
      });
      if (targetPath) {
        onNavigatePath?.(targetPath);
      }
    },
    [activeTopicFilter, onNavigatePath]
  );

  const handleForumDetailTabRouteChange = useCallback(
    (forumTab) => {
      if (!activeForumId) {
        return;
      }

      const targetPath = activeForum ? buildForumPath(activeForum.routeId ?? activeForum.id, forumTab) : null;
      if (targetPath) {
        onNavigatePath?.(targetPath);
      }
    },
    [activeForum, activeForumId, onNavigatePath]
  );

  const handleSearchRouteChange = useCallback((query) => {
    const targetPath = buildForumsSearchPath(query, {
      queryParams: {
        source: "foros",
      },
    });

    logForosDebug("search:submit", {
      query,
      targetPath,
    });

    onNavigatePath?.(targetPath);
  }, [onNavigatePath]);


  const {
    handleOpenForumDetail,
    handleToggleForumMembership,
    handleUpdateMemberRole,
    handleTransferAdmin,
    handleModerateMember,
    handleCloseForumDetail,
    handleSelectTab: onSelectTab,
    handleSearchSubmit: onSearchSubmit,
  } = useForumsForumActions({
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
    onSearchRouteChange: handleSearchRouteChange,
  });

  const handleSelectTab = useCallback((tabId) => onSelectTab(tabId, activeTab), [activeTab, onSelectTab]);
  const handleSearchSubmit = useCallback((event) => onSearchSubmit(event, searchValue), [onSearchSubmit, searchValue]);
  const handleSelectTopicFilter = useCallback(
    (topicId) => {
      if (!topicId || topicId === activeTopicFilter) {
        return;
      }
      setActiveTopicFilter(topicId);
      rememberForosState({ activeTopicFilter: topicId }, { markRemembered: true });
      handleTabRouteChange("suggested", topicId);
    },
    [activeTopicFilter, handleTabRouteChange, rememberForosState]
  );

  const {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleCloseHomeFeedNewsDetail,
    handleSelectNews,
    handleCloseNewsDetail,
    forumOpinionFeedBehaviorContract,
    forumNewsFeedBehaviorContract,
  } = useForumsNewsActions({
    activeForum,
    activeTab,
    closeOpinionDetail,
    closeNewsDetail,
    openOpinionDetail,
    openNewsDetail,
    registerInteractionHandlers,
    rememberForosState,
    setSelectedNewsId,
    setSelectedOpinionId,
    closeFeedDetail,
    openFeedDetail,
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
        opinionFeedBehaviorContract: forumOpinionFeedBehaviorContract,
        onCloseOpinionDetail: handleCloseOpinionDetail,
        onSelectNews: handleSelectNews,
        newsFeedBehaviorContract: forumNewsFeedBehaviorContract,
        onCloseNewsDetail: handleCloseNewsDetail,
        visibilityRootRef: scrollContainerRef,
        onToggleMembership: handleToggleForumMembership,
        onRequestForumCommunication: handleRequestForumCommunication,
        onRequestEditForum: handleOpenForumEditModal,
        onShowFeedback: showFeedback,
        onUpdateMemberRole: handleUpdateMemberRole,
        onTransferAdmin: handleTransferAdmin,
        onModerateMember: handleModerateMember,
        initialActiveTab: resolvedInitialActiveForumTab,
        onTabRouteChange: handleForumDetailTabRouteChange,
      }
    : null;

  const getCurrentRoleLabel = useCallback(
    (forum) => {
      const role = forum?.members?.find(
        (member) => normalizeProfileHandle(member.handle) === currentUserHandle
      )?.role;
      return getForumRoleLabel(role, t);
    },
    [currentUserHandle, t]
  );

  return {
    refs: { scrollContainerRef, asideRef, forumBannerFileInputRef },
    topExploreTrends,
    featuredSources,
    forosMainTabs: localizedMainTabs,
    forosTopicFilters: localizedTopicFilters,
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
      setActiveTopicFilter: handleSelectTopicFilter,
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
      homeFeedNews,
      selectedHomeNews,
      newsDetailConversationMode,
      forumDetailContextValue,
      handleOpenForumDetail,
      handleCloseHomeFeedNewsDetail,
      handleOpenCreateForumModal,
    },
    editorState: forumEditorState,
  };
}
