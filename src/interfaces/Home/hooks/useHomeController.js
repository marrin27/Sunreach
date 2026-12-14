import { useCallback } from "react";
import { useClientNavigate } from "@/application/routing/clientNavigation";

import useHomeComposer from "./useHomeComposer";
import useHomePostState from "./useHomePostState";
import useHomePostTabState from "./useHomePostTabState";
import useHomeInteractions from "./useHomeInteractions";
import useHomeNavigationState from "./useHomeNavigationState";
import { buildHomePostPath } from "@/application/routing/viewPaths";
import { useFeaturedSources } from "@/features/user";

/**
 * Coordinates the Home interface.
 *
 * This hook composes post loading, post-detail interactions, composer state,
 * route memory, sidebar actions, and tab routing into the controller contract
 * consumed by `Home.page.jsx`.
 *
 * @param {object} [params]
 * @returns {object} Home page state, refs, post data, composer state, and
 * action handlers.
 */
export default function useHomeController({
  shouldOpenComposer = false,
  onComposerIntentHandled,
  onComposerClosed,
  initialScrollTop = 0,
  onRememberState,
  renderOnlyComposer = false,
  composerPresetPost = null,
  composerForumContext = null,
  initialActivePostTab = "following",
  routeIdentity = "home:following",
  onNavigateSection,
  onLogout,
  onOpenProfile,
  onSubmitGlobalSearch,
} = {}) {
  const navigate = useClientNavigate();
  const shouldRenderFullLayout = !renderOnlyComposer;
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();

  const navigation = useHomeNavigationState({
    initialScrollTop,
    onRememberState,
    onOpenProfile,
    onNavigateSection,
    onSubmitGlobalSearch,
    onLogout,
  });

  const postState = useHomePostState({
    shouldRenderFullLayout,
    initialActivePostTab,
    routeIdentity,
  });

  const interactions = useHomeInteractions({
    shouldRenderFullLayout,
    news: postState.news,
    rememberHomeState: navigation.rememberHomeState,
    latestScrollTopRef: navigation.latestScrollTopRef,
    scrollContainerRef: navigation.scrollContainerRef,
    updateNewsInCollection: postState.updateNewsInCollection,
  });

  const composer = useHomeComposer({
    shouldOpenComposer,
    onComposerIntentHandled,
    onComposerClosed,
    composerPresetPost,
    appendPublishedNews: postState.appendPublishedNews,
  });

  const postTabState = useHomePostTabState({
    postState,
    rememberHomeState: navigation.rememberHomeState,
    navigate,
    buildHomePostPath,
  });

  const { handleToggleSubscription, handleSelectPostTab } = postTabState;
  const {
    openComposer,
    openComposerWithPreset,
    closeComposer,
  } = composer;

  const handleOpenComposer = useCallback(() => {
    openComposer();
  }, [openComposer]);

  const handleEditPost = useCallback((newsToEdit) => {
    if (!newsToEdit) {
      return;
    }

    openComposerWithPreset(newsToEdit);
  }, [openComposerWithPreset]);

  const handleCloseModal = useCallback((options = {}) => {
    closeComposer(options);
  }, [closeComposer]);

  return {
    shouldRenderFullLayout,
    composerForumContext,
    scrollContainerRef: navigation.scrollContainerRef,
    asideRef: navigation.asideRef,
    isLoadingNews: postState.isLoadingNews,
    newsError: postState.newsError,
    newsPagination: postState.newsPagination,
    subscriptions: postState.subscriptions,
    activeSubscription: postState.activeSubscription,
    timelineNews: postState.timelineNews,
    activePostTab: postState.activePostTab,
    activeForumPost: postState.activeForumPost,
    activeForumPostId: postState.activeForumPostId,
    postForumItems: postState.postForumItems,
    isLoadingForumItems: postState.isLoadingForumItems,
    isLoadingSubscriptions: postState.isLoadingSubscriptions,
    homePostNews: postState.homePostNews,
    featuredSources,
    featuredSourcesError,
    topExploreTrends: navigation.topExploreTrends,
    isComposerOpen: composer.isComposerOpen,
    activeComposerPreset: composer.activeComposerPreset,
    availableForumTargets: composer.availableForumTargets,
    postItemType: interactions.postItemType,
    homePostBehaviorContract: interactions.homePostBehaviorContract,
    handleNavClick: navigation.handleNavClick,
    handleOpenComposer,
    handleLogout: navigation.handleLogout,
    handleEditPost,
    handleToggleSubscription,
    handleSelectPostTab,
    setActiveForumPostId: postState.setActiveForumPostId,
    handleOpenSubscriptionsPanel: navigation.handleOpenSubscriptionsPanel,
    handleOpenExplore: navigation.handleOpenExplore,
    handleOpenFeaturedSourceProfile: navigation.handleOpenFeaturedSourceProfile,
    handleAsideSearchSubmit: navigation.handleAsideSearchSubmit,
    handleCloseModal,
    publishComposer: composer.publishComposer,
    handleProfileOpen: navigation.handleProfileOpen,
  };
}