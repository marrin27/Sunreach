import { useCallback } from "react";
import { useClientNavigate } from "@/application/routing/clientNavigation";

import useHomeComposer from "./useHomeComposer";
import useHomeFeedState from "./useHomePostState";
import useHomeInteractions from "./useHomeInteractions";
import useHomeNavigationState from "./useHomeNavigationState";
import { buildHomeFeedPath } from "@/application/routing/viewPaths";
import { isMockApiMode } from "@/api/httpClient";
import { buildHomeSourcesFromFeed, HOME_SOURCES } from "../feature-data";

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
  composerPresetFeed = null,
  composerForumContext = null,
  initialActiveFeedTab = "following",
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

  const feedState = useHomeFeedState({
    shouldRenderFullLayout,
    initialActiveFeedTab,
    routeIdentity,
  });

  const interactions = useHomeInteractions({
    initialSelectedNewsId,
    initialSelectedOpinionId,
    shouldRenderFullLayout,
    news: feedState.news,
    rememberHomeState: navigation.rememberHomeState,
    latestScrollTopRef: navigation.latestScrollTopRef,
    scrollContainerRef: navigation.scrollContainerRef,
    updateNewsInCollection: feedState.updateNewsInCollection,
  });

  const composer = useHomeComposer({
    shouldOpenComposer,
    onComposerIntentHandled,
    onComposerClosed,
    composerPresetFeed,
    appendPublishedNews: feedState.appendPublishedNews,
  });

  const handleToggleSubscription = useCallback((subscriptionId) => {
    feedState.setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  }, [feedState]);
  const handleSelectFeedTab = useCallback(
    (tabId) => {
      if (!tabId || tabId === feedState.activeFeedTab) {
        return;
      }
      feedState.setActiveFeedTab(tabId);
      navigation.rememberHomeState({ activeFeedTab: tabId }, { markRemembered: true });
      navigate(buildHomeFeedPath(tabId));
    },
    [feedState, navigate, navigation]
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
  : buildHomeSourcesFromFeed(feedState.timelineNews);

  return {
    shouldRenderFullLayout,
    composerForumContext,
    scrollContainerRef: navigation.scrollContainerRef,
    asideRef: navigation.asideRef,
    selectedNews: interactions.selectedNews,
    selectedFeedEntity: interactions.selectedFeedEntity,
    selectedFeedEntityType: interactions.selectedFeedEntityType,
    detailConversationMode: interactions.detailConversationMode,
    isLoadingNews: feedState.isLoadingNews,
    newsError: feedState.newsError,
    subscriptions: feedState.subscriptions,
    activeSubscription: feedState.activeSubscription,
    activeSubscriptionId: feedState.activeSubscriptionId,
    timelineNews: feedState.timelineNews,
    activeFeedTab: feedState.activeFeedTab,
    activeForumFeed: feedState.activeForumFeed,
    activeForumFeedId: feedState.activeForumFeedId,
    feedForumItems: feedState.feedForumItems,
    homeFeedNews: feedState.homeFeedNews,
    featuredSources,
    topExploreTrends: navigation.topExploreTrends,
    isModalOpen: composer.isModalOpen,
    activeComposerPreset: composer.activeComposerPreset,
    availableForumTargets: composer.availableForumTargets,
    feedItemType: interactions.feedItemType,
    homeFeedBehaviorContract: interactions.homeFeedBehaviorContract,
    createNewsComment: interactions.createNewsComment,
    handleNavClick: navigation.handleNavClick,
    handleOpenModal,
    handleLogout: navigation.handleLogout,
    handleCloseNewsDetail: interactions.handleCloseNewsDetail,
    handleDetailNewsUpdate: interactions.handleDetailNewsUpdate,
    handleEditNews,
    handleToggleSubscription,
    handleSelectFeedTab,
    setActiveForumFeedId: feedState.setActiveForumFeedId,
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
