import { useCallback } from "react";
import { useClientNavigate } from "@/application/routing/clientNavigation";

import useHomeComposer from "./useHomeComposer";
import useHomePostState from "./useHomePostState";
import useHomeInteractions from "./useHomeInteractions";
import useHomeNavigationState from "./useHomeNavigationState";
import { buildHomePostPath } from "@/application/routing/viewPaths";
import { isMockApiMode } from "@/api/httpClient";
import { buildHomeSourcesFromPost, HOME_SOURCES } from "../feature-data";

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
  initialSelectedNewsId = null,
  initialSelectedOpinionId = null,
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

  const navigation = useHomeNavigationState({
    initialScrollTop,
    selectedNewsId: initialSelectedNewsId,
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
    initialSelectedNewsId,
    initialSelectedOpinionId,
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

  const handleToggleSubscription = useCallback((subscriptionId) => {
    postState.setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  }, [postState]);
  const handleSelectPostTab = useCallback(
    (tabId) => {
      if (!tabId || tabId === postState.activePostTab) {
        return;
      }
      postState.setActivePostTab(tabId);
      navigation.rememberHomeState({ activePostTab: tabId }, { markRemembered: true });
      navigate(buildHomePostPath(tabId));
    },
    [postState, navigate, navigation]
  );

  const handleOpenModal = useCallback(() => {
    composer.openComposer();
  }, [composer]);

  const handleEditNews = useCallback((newsToEdit) => {
    if (!newsToEdit) {
      return;
    }

    composer.openComposerWithPreset(newsToEdit);
  }, [composer]);

  const handleCloseModal = useCallback((options = {}) => {
    composer.closeComposer(options);
  }, [composer]);

  const featuredSources = isMockApiMode()
  ? HOME_SOURCES
  : buildHomeSourcesFromPost(postState.timelineNews);

  return {
    shouldRenderFullLayout,
    composerForumContext,
    scrollContainerRef: navigation.scrollContainerRef,
    asideRef: navigation.asideRef,
    selectedNews: interactions.selectedNews,
    selectedPostEntity: interactions.selectedPostEntity,
    selectedPostEntityType: interactions.selectedPostEntityType,
    detailConversationMode: interactions.detailConversationMode,
    isLoadingNews: postState.isLoadingNews,
    newsError: postState.newsError,
    subscriptions: postState.subscriptions,
    activeSubscription: postState.activeSubscription,
    activeSubscriptionId: postState.activeSubscriptionId,
    timelineNews: postState.timelineNews,
    activePostTab: postState.activePostTab,
    activeForumPost: postState.activeForumPost,
    activeForumPostId: postState.activeForumPostId,
    postForumItems: postState.postForumItems,
    homePostNews: postState.homePostNews,
    featuredSources,
    topExploreTrends: navigation.topExploreTrends,
    isModalOpen: composer.isModalOpen,
    activeComposerPreset: composer.activeComposerPreset,
    availableForumTargets: composer.availableForumTargets,
    postItemType: interactions.postItemType,
    homePostBehaviorContract: interactions.homePostBehaviorContract,
    createNewsComment: interactions.createNewsComment,
    handleNavClick: navigation.handleNavClick,
    handleOpenModal,
    handleLogout: navigation.handleLogout,
    handleCloseNewsDetail: interactions.handleCloseNewsDetail,
    handleDetailNewsUpdate: interactions.handleDetailNewsUpdate,
    handleEditNews,
    handleToggleSubscription,
    handleSelectPostTab,
    setActiveForumPostId: postState.setActiveForumPostId,
    handleOpenSubscriptionsPanel: navigation.handleOpenSubscriptionsPanel,
    handleOpenExplore: navigation.handleOpenExplore,
    handleOpenFeaturedSourceProfile: navigation.handleOpenFeaturedSourceProfile,
    handleOpenContributionShortcut: interactions.handleOpenContributionShortcut,
    handleAsideSearchSubmit: navigation.handleAsideSearchSubmit,
    handleCloseModal,
    publishComposer: composer.publishComposer,
    handleProfileOpen: navigation.handleProfileOpen,
  };
}
