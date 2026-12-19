import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getForumByRouteOrId } from "@/features/forums/repositories";
import { FORUMS_MAIN_TABS, FORUMS_TOPIC_FILTERS } from "../feature-data/forums.config";
import { useFeaturedSources } from "@/features/user";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import useRememberState from "@/hooks/useRememberState";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";
import { useFeedback } from "@/components/feedback/contexts";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { resolveViewStateScopeInitials } from "@/application/state/context/viewStateScope.helpers";
import { usePostInteraction } from "@/components/posts/contexts";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { resolveUserByHandle, normalizeUserHandle } from "@/features/user/repositories";
import useTopExploreTrends from "@/features/explore/hooks/useTopExploreTrends";
import { useI18n } from "@/i18n/I18nContext";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import {
  normalizeForumDetailTab,
  normalizeForumsTab as normalizeForumsOverviewTab,
} from "@/application/routing/tabs/forumsTabs";
import useForumsDerivedData from "./useForumsDerivedData";
import useForumEditorController from "./useForumEditorController";
import useForumsForumActions from "./useForumsForumActions";
import useForumsNewsActions from "./useForumsNewsActions";
import useForumsRouteState from "./useForumsRouteState";
import { getForumRoleLabel } from "../model/forumRoleLabels";
import {
  buildForumsTabPath,
  buildForumPath,
} from "@/application/routing/viewPaths";
import { appendReturnToQuery } from "@/application/routing/query";

/**
 * Orchestrates the Forums interface state, navigation, repository data, and editor flows.
 *
 * The controller composes route hydration, scroll memory, forum repository
 * projections, post navigation contracts, forum moderation actions, and the
 * create/edit forum modal into the grouped props consumed by `Forums.page`.
 *
 * @param {Object} config - Forums controller config.
 * @param {Function} config.onNavigatePath - Path navigation callback.
 * @param {string} [config.currentPathForReturn="/forums"] - Return path used by detail routes.
 * @param {string} [config.detailReturnPath="/forums"] - Fallback route when closing forum detail.
 * @param {Function} config.onRememberState - External view-state persistence callback.
 * @param {number} [config.initialScrollTop=0] - Initial scroll position.
 * @param {string} [config.initialActiveTab="home"] - Initial Forums overview tab.
 * @param {string|null} [config.initialActiveForumId=null] - Initial active forum id.
 * @param {string} [config.initialActiveForumTab="opinions"] - Initial Forum detail tab.
 * @param {string} [config.initialActiveTopicFilter="for-you"] - Initial topic filter id.
 * @returns {Object} Grouped refs, navigation, filters, detail selection, and editor state.
 */
export default function useForumsController({
  onNavigatePath,
  currentPathForReturn = "/forums",
  detailReturnPath = "/forums",
  onRememberState,
  initialScrollTop = 0,
  initialActiveTab = "home",
  initialActiveForumId = null,
  initialActiveForumTab = "opinions",
  initialActiveTopicFilter = "for-you",
}) {
  const { onNavigateSection, onLogout, onRequestAddPost, onOpenProfile, onSubmitGlobalSearch } = useAppShell();
  const { t } = useI18n();
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();
  const { showFeedback } = useFeedback();
  const { openPostDetail } = usePostInteraction();
  const viewStateScope = useViewStateScope();

  const scopedInitials = resolveViewStateScopeInitials(viewStateScope, {
    initialScrollTop,
    initialActiveTab,
    initialActiveForumId,
    initialActiveForumTab,
    initialActiveTopicFilter,
    onRememberState,
  });

  const resolvedInitialScrollTop = scopedInitials.initialScrollTop;
  const resolvedInitialActiveTab = scopedInitials.initialActiveTab;
  const resolvedInitialActiveForumId = scopedInitials.initialActiveForumId;
  const resolvedInitialActiveForumTab = normalizeForumDetailTab(scopedInitials.initialActiveForumTab);
  const resolvedInitialActiveTopicFilter = scopedInitials.initialActiveTopicFilter ?? "for-you";
  const resolvedRememberState = scopedInitials.onRememberState;

  const routeIdentity = viewStateScope?.routeKey ?? "forums";

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const forumBannerFileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState(normalizeForumsOverviewTab(resolvedInitialActiveTab));
  const [activeForumId, setActiveForumId] = useState(resolvedInitialActiveForumId);
  const [searchValue, setSearchValue] = useState("");
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState("");
  const [activeTopicFilter, setActiveTopicFilter] = useState(resolvedInitialActiveTopicFilter);
  const [activeForumPostId, setActiveForumPostId] = useState(null);
  // Tab of the open forum; ForumDetail reports changes, the route re-seeds it.
  const [activeForumDetailTab, setActiveForumDetailTab] = useState(resolvedInitialActiveForumTab);

  useEffect(() => {
    setActiveForumDetailTab(resolvedInitialActiveForumTab);
  }, [activeForumId, resolvedInitialActiveForumTab]);
  const [, setForumContentVersion] = useState(0);

  const currentUserHandle = useMemo(() => normalizeUserHandle(getCurrentUser()?.handle), []);
  const topExploreTrends = useTopExploreTrends();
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
    isDetailOpen: false,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const {
    forumsHomeForums,
    activeForumPost,
    postForumItems,
    homePostNews,
    suggestedForums,
    searchedForums,
    activeForum,
    activeForumOpinionItems,
    activeForumNews,
    activeForumCommunications,
    forumNewsPagination,
    forumOpinionsPagination,
    currentForumRole,
    activeForumRules,
    isResolvingActiveForum,
    isLoadingForums,
    isSearchingForums,
    isLoadingForumPosts,
    isLoadingHomePosts,
  } = useForumsDerivedData({
    activeForumPostId,
    submittedSearchQuery,
    activeForumId,
    activeForumTab: activeForumDetailTab,
  });

  useEffect(() => {
    if (activeForumId && !activeForum && !isResolvingActiveForum) {
      // A route with an obsolete resolved id must not permanently turn the panel
      // into an empty state. Clear the selection but preserve the rest of the view.
      setActiveForumId(null);
    }
  }, [activeForum, activeForumId, isResolvingActiveForum, routeIdentity]);

  useEffect(() => {
    const handleForumContentPublished = () => {
      setForumContentVersion((current) => current + 1);
    };

    window.addEventListener("forum-content-published", handleForumContentPublished);
    return () => {
      window.removeEventListener("forum-content-published", handleForumContentPublished);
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
    }),
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberForumsState });

  const {
    handleNavigate,
    handleAddPost,
    handleLogout,
    handleOpenProfile,
    handleAsideSearchSubmit,
  } = useViewNavigationActions({
    rememberState: rememberForumsState,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
    originView: "forums",
    originSection: "Forums",
    getAddNewsPayload: () => ({ forumId: activeForumId }),
    resolveOpenProfile: (profile) => {
      const resolvedUser = resolveUserByHandle(profile.handle, { allowFallback: true, fallbackUser: profile }) ?? profile;
      return {
        id: resolvedUser.id ?? resolvedUser.handle ?? profile.id,
        displayName: resolvedUser.displayName,
        handle: resolvedUser.handle,
      };
    },
  });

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
    setForumContentVersion,
    showFeedback,
  });

  const handleForumRouteChange = useCallback((forumId) => {
    const targetForum = forumId ? getForumByRouteOrId(forumId) ?? activeForum ?? null : null;
    const targetPath = targetForum
      ? appendReturnToQuery(buildForumPath(targetForum.routeId ?? targetForum.id), currentPathForReturn)
      : detailReturnPath;
    if (typeof onNavigatePath !== "function") {
      return false;
    }

    onNavigatePath(targetPath);
    return true;
  }, [activeForum, currentPathForReturn, detailReturnPath, onNavigatePath]);

  const handleTabRouteChange = useCallback(
    (tabId, topicId = null) => {
      const targetPath = buildForumsTabPath(tabId, {
        topicId: tabId === "suggested" ? topicId ?? activeTopicFilter : null,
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

      setActiveForumDetailTab(forumTab);

      const targetPath = activeForum ? buildForumPath(activeForum.routeId ?? activeForum.id, forumTab) : null;
      if (targetPath) {
        onNavigatePath?.(targetPath);
      }
    },
    [activeForum, activeForumId, onNavigatePath]
  );

const {
    handleOpenForumDetail,
    handleCloseForumDetail,
    handleSelectTab: onSelectTab,
    handleSearchSubmit: onSearchSubmit,
    handleSelectTopicFilter,
  } = useForumsRouteState({
    setActiveForumId,
    setActiveTab,
    setSearchValue,
    setSubmittedSearchQuery,
    setActiveTopicFilter,
    rememberForumsState,
    onForumRouteChange: handleForumRouteChange,
    onTabRouteChange: handleTabRouteChange,
    activeForum,
    activeTopicFilter,
  });

  const {
    handleToggleForumMembership,
    handleUpdateMemberRole,
    handleTransferAdmin,
    handleModerateMember,
  } = useForumsForumActions({
    currentUserHandle,
    setForumContentVersion,
    setForumLimitNotice,
  });

  const handleSelectTab = useCallback((tabId) => onSelectTab(tabId, activeTab), [activeTab, onSelectTab]);
  const handleSearchSubmit = useCallback((event) => onSearchSubmit(event, searchValue), [onSearchSubmit, searchValue]);

  const {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleSelectNews,
    forumOpinionPostBehaviorContract,
    forumNewsPostBehaviorContract,
  } = useForumsNewsActions({
    activeForum,
    openPostDetail,
    rememberForumsState,
  });

  const handleRequestForumCommunication = useCallback(
    (forumId) => {
      if (!forumId) {
        return;
      }

      handleAddPost({
        forumId,
        composerMode: "opinion",
        lockComposerMode: true,
        lockForumAudience: true,
      });
    },
    [handleAddPost]
  );

  const forumDetailContextValue = activeForum
    ? {
        opinionItems: activeForumOpinionItems,
        newsItems: activeForumNews,
        isLoadingPosts: isLoadingForumPosts,
        newsLoadMore: forumNewsPagination,
        opinionLoadMore: forumOpinionsPagination,
        communicationItems: activeForumCommunications,
        currentUserForumRole: currentForumRole,
        onBack: handleCloseForumDetail,
        onSelectOpinion: handleSelectOpinion,
        opinionPostBehaviorContract: forumOpinionPostBehaviorContract,
        onCloseOpinionDetail: handleCloseOpinionDetail,
        onSelectNews: handleSelectNews,
        newsPostBehaviorContract: forumNewsPostBehaviorContract,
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
        onActiveTabChange: setActiveForumDetailTab,
      }
    : null;

  const getCurrentRoleLabel = useCallback(
    (forum) => {
      // `myRole` comes from the backend: the members list is only a preview.
      const role =
        forum?.myRole ??
        forum?.members?.find(
          (member) => normalizeUserHandle(member.handle) === currentUserHandle
        )?.role;
      return getForumRoleLabel(role, t);
    },
    [currentUserHandle, t]
  );

  return {
    refs: { scrollContainerRef, asideRef, forumBannerFileInputRef },
    topExploreTrends,
    featuredSources,
    featuredSourcesError,
    forumsMainTabs: localizedMainTabs,
    forumsTopicFilters: localizedTopicFilters,
    navigation: {
      handleNavigate,
      handleAddPost,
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
      activeForumPost,
      activeForumPostId,
      postForumItems,
      homePostBehaviorContract: forumNewsPostBehaviorContract,
      setSearchValue,
      setActiveTopicFilter: handleSelectTopicFilter,
      setActiveForumPostId,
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
      homePostNews,
      isLoadingForums,
      isSearchingForums,
      isLoadingHomePosts,
      isResolvingActiveForum,
      forumDetailContextValue,
      handleOpenForumDetail,
      handleOpenCreateForumModal,
    },
    editorState: forumEditorState,
  };
}