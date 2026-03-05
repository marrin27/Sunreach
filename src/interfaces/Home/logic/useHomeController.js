import { useCallback } from "react";

import useHomeComposer from "./useHomeComposer";
import useHomeFeedState from "./useHomeFeedState";
import useHomeInteractions from "./useHomeInteractions";
import useHomeNavigationState from "./useHomeNavigationState";

export default function useHomeController({
  shouldOpenComposer = false,
  onComposerIntentHandled,
  onComposerClosed,
  initialScrollTop = 0,
  initialSelectedPostId = null,
  initialSelectedMediaId = null,
  onRememberState,
  renderOnlyComposer = false,
  composerPresetPost = null,
  composerForumContext = null,
  onNavigateSection,
  onLogout,
  onOpenProfile,
  onSubmitGlobalSearch,
} = {}) {
  const shouldRenderFullLayout = !renderOnlyComposer;

  const navigation = useHomeNavigationState({
    initialScrollTop,
    selectedPostId: initialSelectedPostId,
    onRememberState,
    onOpenProfile,
    onNavigateSection,
    onSubmitGlobalSearch,
    onLogout,
  });

  const feedState = useHomeFeedState({ shouldRenderFullLayout });

  const interactions = useHomeInteractions({
    initialSelectedPostId,
    initialSelectedMediaId,
    shouldRenderFullLayout,
    posts: feedState.posts,
    rememberHomeState: navigation.rememberHomeState,
    latestScrollTopRef: navigation.latestScrollTopRef,
    scrollContainerRef: navigation.scrollContainerRef,
    updatePostInCollection: feedState.updatePostInCollection,
  });

  const composer = useHomeComposer({
    shouldOpenComposer,
    onComposerIntentHandled,
    onComposerClosed,
    composerPresetPost,
    appendPublishedPost: feedState.appendPublishedPost,
  });

  const handleToggleSubscription = useCallback((subscriptionId) => {
    feedState.setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  }, [feedState]);

  const handleOpenModal = useCallback(() => {
    composer.openComposer();
  }, [composer]);

  const handleEditPost = useCallback((postToEdit) => {
    if (!postToEdit) {
      return;
    }

    composer.openComposerWithPreset(postToEdit);
  }, [composer]);

  const handleCloseModal = useCallback((options = {}) => {
    composer.closeComposer(options);
  }, [composer]);

  return {
    shouldRenderFullLayout,
    composerForumContext,
    scrollContainerRef: navigation.scrollContainerRef,
    asideRef: navigation.asideRef,
    selectedPost: interactions.selectedPost,
    detailConversationMode: interactions.detailConversationMode,
    selectedMediaId: interactions.selectedMediaId,
    isLoadingPosts: feedState.isLoadingPosts,
    postsError: feedState.postsError,
    subscriptions: feedState.subscriptions,
    activeSubscription: feedState.activeSubscription,
    activeSubscriptionId: feedState.activeSubscriptionId,
    timelinePosts: feedState.timelinePosts,
    topExploreTrends: navigation.topExploreTrends,
    isModalOpen: composer.isModalOpen,
    activeComposerPreset: composer.activeComposerPreset,
    availableForumTargets: composer.availableForumTargets,
    feedItemType: interactions.feedItemType,
    createPostComment: interactions.createPostComment,
    handleNavClick: navigation.handleNavClick,
    handleOpenModal,
    handleLogout: navigation.handleLogout,
    handleClosePostDetail: interactions.handleClosePostDetail,
    handleMediaViewerRouteChange: interactions.handleMediaViewerRouteChange,
    handleMediaViewerRouteClose: interactions.handleMediaViewerRouteClose,
    handleDetailPostUpdate: interactions.handleDetailPostUpdate,
    handleEditPost,
    handleToggleSubscription,
    handleOpenSubscriptionsPanel: navigation.handleOpenSubscriptionsPanel,
    handleOpenExplore: navigation.handleOpenExplore,
    handleOpenFeaturedSourceProfile: navigation.handleOpenFeaturedSourceProfile,
    handleOpenDiscussionShortcut: interactions.handleOpenDiscussionShortcut,
    handleAsideSearchSubmit: navigation.handleAsideSearchSubmit,
    handleCloseModal,
    publishComposer: composer.publishComposer,
    handleProfileOpen: navigation.handleProfileOpen,
  };
}
