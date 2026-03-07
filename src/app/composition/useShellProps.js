import { useCallback } from "react";
import {
  createFeedNavigationContract,
} from "../../shared/navigation/feedNavigationContract";

export function useShellProps({
  activeSection,
  resolvedActiveSection,
  activeTrendId,
  activeProfileHandle,
  profileFallbackData,
  profileReturnInfo,
  normalizeProfileHandle,
  currentProfileHandle,
  composerController,
  navigationController,
  handleLogout,
  handleOpenOwnProfile,
  handleOpenProfile,
  handleCloseProfile,
  resetProfileNavigation,
  navigateToPath,
  rememberViewState,
  getViewState,
}) {
  const isViewingCurrentProfile =
    resolvedActiveSection === "Perfil" &&
    normalizeProfileHandle(activeProfileHandle, currentProfileHandle) ===
      normalizeProfileHandle(currentProfileHandle);
  const feedNavigationContract = useCallback(
    () =>
      createFeedNavigationContract({
        activeSection,
        activeTrendId,
        activeProfileHandle,
        getViewState,
        rememberViewState,
        navigateToPath,
      }),
    [activeProfileHandle, activeSection, activeTrendId, getViewState, navigateToPath, rememberViewState]
  );

  const appShellValue = {
    activeSection: resolvedActiveSection,
    onNavigateSection: navigationController.handleNavigateSection,
    onLogout: handleLogout,
    onOpenProfile: handleOpenProfile,
    onCloseProfile: handleCloseProfile,
    isProfileNavActive: isViewingCurrentProfile,
    onRequestAddNews: composerController.handleRequestAddNews,
    onSubmitGlobalSearch: navigationController.handleSubmitGlobalSearch,
    onPrefillExploreSearch: navigationController.handlePrefillExploreSearch,
    pendingSearchQuery: navigationController.pendingSearchQuery,
    pendingSearchInput: navigationController.pendingExploreSearchInput,
    onPendingSearchHandled: navigationController.handlePendingSearchHandled,
    onPendingSearchInputHandled:
      navigationController.handlePendingExploreSearchInputHandled,
    onExitExploreSearch: navigationController.handleExploreSearchExit,
  };

  const openPostDetail = useCallback(
    (post, options = {}) => {
      feedNavigationContract().openFeedDetail({ entityType: "post", entity: post, options });
    },
    [feedNavigationContract]
  );

  const openOpinionDetail = useCallback(
    (opinion, options = {}) => {
      feedNavigationContract().openFeedDetail({ entityType: "opinion", entity: opinion, options });
    },
    [feedNavigationContract]
  );

  const closeFeedDetail = useCallback((payload = {}) => {
    return feedNavigationContract().closeFeedDetail(payload);
  }, [feedNavigationContract]);

  const closeFeedMedia = useCallback((payload = {}) => {
    return feedNavigationContract().closeFeedMedia(payload);
  }, [feedNavigationContract]);

  const shouldRenderComposerHost =
    composerController.pendingComposer || Boolean(composerController.composerReturnInfo);

  return {
    appShellValue,
    profileNavigationValue: {
      activeProfileHandle,
      profileFallbackData,
      profileReturnInfo,
      openOwnProfile: handleOpenOwnProfile,
      openProfile: handleOpenProfile,
      closeProfile: handleCloseProfile,
      resetProfileNavigation,
    },
    interactionHandlers: {
      openFeedDetail: (payload) => feedNavigationContract().openFeedDetail(payload),
      openFeedMedia: (payload) => feedNavigationContract().openFeedMedia(payload),
      closeFeedDetail,
      closeFeedMedia,
      openPostDetail,
      openOpinionDetail,
    },
    shouldRenderComposerHost,
    resolvedActiveSection,
  };
}
