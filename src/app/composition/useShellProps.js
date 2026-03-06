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
  getViewState,
}) {
  const isViewingCurrentProfile =
    resolvedActiveSection === "Perfil" &&
    normalizeProfileHandle(activeProfileHandle, currentProfileHandle) ===
      normalizeProfileHandle(currentProfileHandle);



  const buildPostDetailOrigin = useCallback(
    (postId, mediaId = null) => {
      if (activeSection === "Explorar" && activeTrendId) {
        const originViewKey = `trend-${activeTrendId}`;
        const originSnapshot = {
          ...getViewState(originViewKey, { scrollTop: 0, selectedPostId: null }),
          selectedPostId: postId,
        };

        return {
          originViewKey,
          originSnapshot,
          postId,
          ...(mediaId ? { mediaId } : {}),
        };
      }

      if (activeSection === "Explorar") {
        const originViewKey = "explore-search";
        const originSnapshot = {
          ...getViewState(originViewKey, {
            activeTab: "top",
            scrollTop: 0,
            selectedPostId: null,
            searchQuery: "",
          }),
          selectedPostId: postId,
        };

        return {
          originViewKey,
          originSnapshot,
          postId,
          ...(mediaId ? { mediaId } : {}),
        };
      }

      if (activeSection === "Historial") {
        const originViewKey = "history";
        const originSnapshot = {
          ...getViewState(originViewKey, { activeTab: "posts", scrollTop: 0, selectedPostId: null }),
          selectedPostId: postId,
        };

        return {
          originViewKey,
          originSnapshot,
          postId,
          ...(mediaId ? { mediaId } : {}),
        };
      }

      if (activeSection === "Listas") {
        const originViewKey = "lists";
        const originSnapshot = {
          ...getViewState(originViewKey, {
            scrollTop: 0,
            activeListId: null,
            selectedPostId: null,
          }),
          selectedPostId: postId,
        };

        return {
          originViewKey,
          originSnapshot,
          postId,
          ...(mediaId ? { mediaId } : {}),
        };
      }

      if (activeSection === "Perfil" && activeProfileHandle) {
        const originViewKey = `profile:${activeProfileHandle}`;
        const originSnapshot = {
          ...getViewState(originViewKey, {
            scrollTop: 0,
            selectedPostId: null,
            selectedOpinionId: null,
            activeTab: "posts",
          }),
          selectedPostId: postId,
        };

        return {
          originViewKey,
          originSnapshot,
          postId,
          ...(mediaId ? { mediaId } : {}),
        };
      }

      if (activeSection === "Foros") {
        const originViewKey = "foros";
        const originSnapshot = {
          ...getViewState(originViewKey, {
            activeTab: "inicio",
            scrollTop: 0,
            activeForumId: null,
            selectedOpinionId: null,
            selectedNewsId: null,
            selectedPostId: null,
          }),
          selectedPostId: postId,
          selectedOpinionId: null,
          selectedNewsId: null,
        };

        return {
          originViewKey,
          originSnapshot,
          postId,
          ...(mediaId ? { mediaId } : {}),
        };
      }

      const originViewKey = "home";
      const originSnapshot = {
        ...getViewState(originViewKey, { scrollTop: 0, selectedPostId: null, selectedMediaId: null }),
        selectedPostId: postId,
        selectedMediaId: mediaId,
      };

      return {
        originViewKey,
        originSnapshot,
        postId,
        ...(mediaId ? { mediaId } : {}),
      };
    },
    [activeProfileHandle, activeSection, activeTrendId, getViewState]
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
      const postId = post?.routeId ?? post?.id ?? null;
      if (!postId) return;

      const mediaId = options?.mediaId ?? null;
      const basePath = buildPostPath(postId);
      const detailOrigin = buildPostDetailOrigin(postId, mediaId);

      navigateToPath(mediaId ? buildFeedMediaViewerPath(basePath, mediaId) : basePath, {
        state: { detailOrigin },
      });

      rememberViewState(detailOrigin.originViewKey, detailOrigin.originSnapshot);
    },
    [buildPostDetailOrigin, navigateToPath, rememberViewState]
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
