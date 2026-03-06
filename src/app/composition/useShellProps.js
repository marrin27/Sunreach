import { useCallback } from "react";
import {
  buildFeedMediaViewerPath,
  buildOpinionPath,
  buildPostPath,
} from "../navigation/config/detailRoutes.config";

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
}) {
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
      const postId = post?.routeId ?? post?.id ?? null;
      if (!postId) return;

      const mediaId = options?.mediaId ?? null;
      const basePath = buildPostPath(postId);
      navigateToPath(mediaId ? buildFeedMediaViewerPath(basePath, mediaId) : basePath);

      if (activeSection === "Explorar" && activeTrendId) {
        rememberViewState(`trend-${activeTrendId}`, { selectedPostId: postId });
        return;
      }
      if (activeSection === "Explorar") {
        rememberViewState("explore-search", { selectedPostId: postId });
        return;
      }
      if (activeSection === "Historial") {
        rememberViewState("history", { selectedPostId: postId });
        return;
      }
      if (activeSection === "Listas") {
        rememberViewState("lists", { selectedPostId: postId });
        return;
      }
      if (activeSection === "Perfil" && activeProfileHandle) {
        rememberViewState(`profile:${activeProfileHandle}`, { selectedPostId: postId });
        return;
      }
      if (activeSection === "Foros") {
        rememberViewState("foros", {
          selectedPostId: postId,
          selectedOpinionId: null,
          selectedNewsId: null,
        });
        return;
      }
      rememberViewState("home", { selectedPostId: postId });
    },
    [activeProfileHandle, activeSection, activeTrendId, navigateToPath, rememberViewState]
  );

  const openOpinionDetail = useCallback(
    (opinion, options = {}) => {
      const opinionId = opinion?.routeId ?? opinion?.id ?? null;
      if (!opinionId) return;

      const mediaId = options?.mediaId ?? null;
      const basePath = buildOpinionPath(opinionId);
      navigateToPath(mediaId ? buildFeedMediaViewerPath(basePath, mediaId) : basePath);

      if (activeSection === "Foros") {
        rememberViewState("foros", { selectedOpinionId: opinionId, selectedNewsId: null });
        return;
      }

      if (activeSection === "Perfil" && activeProfileHandle) {
        rememberViewState(`profile:${activeProfileHandle}`, { selectedOpinionId: opinionId });
      }
    },
    [activeProfileHandle, activeSection, navigateToPath, rememberViewState]
  );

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
      openPostDetail,
      openOpinionDetail,
    },
    shouldRenderComposerHost,
    resolvedActiveSection,
  };
}
