import { useCallback } from "react";
import { useLocation } from "react-router-dom";
import { normalizeDetailOrigin } from "../../shared/navigation/feedNavigationContract";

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
  navigationFacade,
}) {
  const location = useLocation();
  const routeDetailOrigin = normalizeDetailOrigin(location.state?.detailOrigin ?? null);

  const isViewingCurrentProfile =
    resolvedActiveSection === "Perfil" &&
    normalizeProfileHandle(activeProfileHandle, currentProfileHandle) ===
      normalizeProfileHandle(currentProfileHandle);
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
      navigationFacade.openFeed(
        { entityType: "post", entity: post, options },
        { activeSection, activeTrendId, activeProfileHandle }
      );
    },
    [activeProfileHandle, activeSection, activeTrendId, navigationFacade]
  );

  const openOpinionDetail = useCallback(
    (opinion, options = {}) => {
      navigationFacade.openFeed(
        { entityType: "opinion", entity: opinion, options },
        { activeSection, activeTrendId, activeProfileHandle }
      );
    },
    [activeProfileHandle, activeSection, activeTrendId, navigationFacade]
  );

  const closeFeedDetail = useCallback((payload = {}) => {
    const detailOrigin = normalizeDetailOrigin(payload.detailOrigin ?? routeDetailOrigin);
    return navigationFacade.closeFeed({
      ...payload,
      ...(detailOrigin ? { detailOrigin } : {}),
    });
  }, [navigationFacade, routeDetailOrigin]);

  const closeFeedMedia = useCallback((payload = {}) => {
    const detailOrigin = normalizeDetailOrigin(payload.detailOrigin ?? routeDetailOrigin);
    return navigationFacade.closeFeed({
      ...payload,
      ...(detailOrigin ? { detailOrigin } : {}),
    });
  }, [navigationFacade, routeDetailOrigin]);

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
      openFeedDetail: (payload) =>
        navigationFacade.openFeed(payload, {
          activeSection,
          activeTrendId,
          activeProfileHandle,
        }),
      openFeedMedia: (payload) =>
        navigationFacade.openFeed(payload, {
          activeSection,
          activeTrendId,
          activeProfileHandle,
        }),
      closeFeedDetail,
      closeFeedMedia,
      openPostDetail,
      openOpinionDetail,
    },
    shouldRenderComposerHost,
    resolvedActiveSection,
  };
}
