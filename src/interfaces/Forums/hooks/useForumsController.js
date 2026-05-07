import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getForoById, getForoByRouteOrId } from "../../../features/forums/repositories";
import { FORUMS_FEATURED_SOURCES, FORUMS_MAIN_TABS, FORUMS_TOPIC_FILTERS } from "../feature-data/forums.config";
import { useAppShell } from "@/application/appRouter/shell/context/AppShellContext";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useDetailSelection from "../../../hooks/useDetailSelection";
import useRememberState from "../../../hooks/useRememberState";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import useViewNavigationActions from "../../../hooks/useViewNavigationActions";
import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { resolveViewStateScopeInitials } from "@/application/state/context/viewStateScope.helpers";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../repositories/profile/normalizers";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import { useI18n } from "../../../contexts/I18nContext";
import useParallelAsideScroll from "../../../hooks/useParallelAsideScroll";
import {
  normalizeForumDetailTab,
  normalizeForumsTab as normalizeForumsOverviewTab,
} from "@/application/navigation/tabs/forumsTabs";
import useForumsDerivedData from "./useForumsDerivedData";
import useForumEditorController from "./useForumEditorController";
import useForumsForumActions from "./useForumsForumActions";
import useForumsNewsActions from "./useForumsNewsActions";
import useForumsHydration from "./useForumsHydration";
import { getForumRoleLabel } from "../model/forumRoleLabels";
import {
  buildForumsTabPath,
  buildForumPath,
  buildForumsSearchPath,
} from "@/application/navigation/viewPaths";
import { appendReturnToQuery } from "@/application/navigation/query";

function logForumsDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forums] " + step, payload);
}

/**
 * Orchestrates the Forums interface state, navigation, repository data, and editor flows.
 *
 * The controller composes route hydration, scroll memory, forum repository
 * projections, feed navigation contracts, forum moderation actions, and the
 * create/edit forum modal into the grouped props consumed by `Forums.page`.
 *
 * @param {Object} config - Forums controller config.
 * @param {Function} config.onNavigatePath - Path navigation callback.
 * @param {string} [config.currentPathForReturn="/forums"] - Return path used by detail routes.
 * @param {string} [config.detailReturnPath="/forums"] - Fallback route when closing forum detail.
 * @param {Function} config.onRememberState - External view-state persistence callback.
 * @param {number} [config.initialScrollTop=0] - Initial scroll position.
 * @param {string} [config.initialActiveTab="inicio"] - Initial Forums overview tab.
 * @param {string|null} [config.initialActiveForumId=null] - Initial active forum id.
 * @param {string|null} [config.initialSelectedOpinionId=null] - Initial selected opinion id.
 * @param {string|null} [config.initialSelectedNewsId=null] - Initial selected news id.
 * @param {string} [config.initialActiveForumTab="opiniones"] - Initial Forum detail tab.
 * @param {string} [config.initialActiveTopicFilter="para-ti"] - Initial topic filter id.
 * @returns {Object} Grouped refs, navigation, filters, detail selection, and editor state.
 */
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
  const { closeFeedDetail, openFeedDetail } = useFeedInteraction();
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

  const routeIdentity = viewStateScope?.routeKey ?? "forums";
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
  const [activeTab, setActiveTab] = useState(normalizeForumsOverviewTab(resolvedInitialActiveTab));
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
    normalizeForumsOverviewTab,
    hydratedTabRef,
    setActiveTab,
    setActiveForumId,
    resolvedInitialActiveTopicFilter,
    setActiveTopicFilter,
    onHydrationDebug: logForumsDebug,
  });


  const currentUserHandle = useMemo(() => normalizeProfileHandle(CURRENT_PROFILE_HANDLE), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => FORUMS_FEATURED_SOURCES, []);
  const localizedMainTabs = useMemo(
    () =>
      FORUMS_MAIN_TABS.map((tab) => ({
        ...tab,
        label: t(tab.labelKey, {}, tab.fallbackLabel ?? tab.label ?? tab.id),
      })),
    [t]
  );
  const localizedTopicFilters = useMemo(
    () =>
      FORUMS_TOPIC_FILTERS.map((topic) => ({
        ...topic,
        label: t(topic.labelKey, {}, topic.fallbackLabel ?? topic.label ?? topic.id),
      })),
    [t]
  );

  const { rememberState: rememberForumsStateHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedNewsId || !!selectedOpinionId,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const {
    forumsHomeForums,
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
      logForumsDebug("active-forum-missing-reset", {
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

  const { remember: rememberForumsState } = useRememberState({
    rememberState: rememberForumsStateHook,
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

  usePersistOnUnmount({ didRememberRef, persist: rememberForumsState });

  const { handleNavigate, handleAddNews, handleLogout, handleAsideSearchSubmit } = useViewNavigationActions({
    rememberState: rememberForumsState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    originView: "forums",
    originSection: "Foros",
    getAddNewsPayload: () => ({ forumId: activeForumId }),
  });

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile) {
        return;
      }

      const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
      const snapshot = rememberForumsState();
      didRememberRef.current = true;
      onOpenProfile?.(
        {
          id: resolvedProfile.id ?? resolvedProfile.handle ?? profile.id,
          displayName: resolvedProfile.displayName,
          handle: resolvedProfile.handle,
        },
        {
          originSection: "Foros",
          originView: "forums",
          stateSnapshot: snapshot,
        }
      );
    },
    [didRememberRef, onOpenProfile, rememberForumsState]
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
    rememberForumsState,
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
    logForumsDebug("handleForumRouteChange:navigate", {
      forumId,
      targetPath,
      routeForumId: targetForum?.routeId ?? null,
      resolvedForumId: targetForum?.id ?? null,
    });
    onNavigatePath?.(targetPath);
  }, [activeForum, currentPathForReturn, detailReturnPath, onNavigatePath]);

  const handleTabRouteChange = useCallback(
    (tabId, topicId = null) => {
      const targetPath = buildForumsTabPath(tabId, {
        topicId: tabId === "suggested" ? topicId ?? activeTopicFilter : null,
      });
      logForumsDebug("handleTabRouteChange:navigate", {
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
        source: "forums",
      },
    });

    logForumsDebug("search:submit", {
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
    rememberForumsState,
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
      rememberForumsState({ activeTopicFilter: topicId }, { markRemembered: true });
      handleTabRouteChange("suggested", topicId);
    },
    [activeTopicFilter, handleTabRouteChange, rememberForumsState]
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
    closeOpinionDetail,
    closeNewsDetail,
    openOpinionDetail,
    openNewsDetail,
    rememberForumsState,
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
        originView: "forums",
        originSection: "Foros",
        stateSnapshot: rememberForumsState(),
        forumId,
        composerMode: "opinion",
        lockComposerMode: true,
        lockForumAudience: true,
      });
    },
    [onRequestAddNews, rememberForumsState]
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
    forumsMainTabs: localizedMainTabs,
    forumsTopicFilters: localizedTopicFilters,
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
      homeFeedBehaviorContract: forumNewsFeedBehaviorContract,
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
      forumsHomeForums,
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
