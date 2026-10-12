import { useCallback } from "react";

/**
 * Standardizes navigation actions across views with state persistence.
 * 
 * Orchestrates navigation, news creation, logout, search, profile opens, and
 * view closes with optional state snapshot persistence and completion marking.
 * 
 * @param {Object} config - Configuration object
 * @param {Function} [config.rememberState] - Function to build state snapshot
 * @param {React.MutableRefObject<boolean>} [config.didRememberRef] - Ref tracking state save status
 * @param {Function} [config.onNavigateSection] - Handler for section navigation
 * @param {Function} [config.onRequestAddNews] - Handler for news creation request
 * @param {Function} [config.onLogout] - Handler for logout action
 * @param {Function} [config.onSubmitGlobalSearch] - Handler for global search
 * @param {Function} [config.onOpenProfile] - Handler for profile navigation
 * @param {Function} [config.onCloseView] - Handler for closing the current view
 * @param {Function} [config.getOpenProfilePayload] - Builds the view-specific
 * portion of the profile-navigation payload (e.g. originUserHandle).
 * @returns {Object} Navigation action handlers
 */
export function useViewNavigationActions({
  rememberState,
  didRememberRef,
  onNavigateSection,
  onRequestAddNews,
  onLogout,
  onSubmitGlobalSearch,
  onOpenProfile,
  onCloseView,
  originView,
  originSection,
  markRememberOnNavigate = true,
  markRememberOnAddNews = true,
  markRememberOnLogout = true,
  markRememberOnSearch = true,
  markRememberOnOpenProfile = true,
  markRememberOnCloseView = true,
  rememberOnNavigate = true,
  rememberOnAddNews = true,
  rememberOnSearch = true,
  rememberOnOpenProfile = true,
  rememberOnCloseView = true,
  getNavigatePayload,
  getAddNewsPayload,
  getSearchPayload,
  getOpenProfilePayload,
  resolveOpenProfile,
  skipFalsyNavigate = true,
} = {}) {
  const markRemembered = useCallback(() => {
    if (!didRememberRef) {
      return;
    }

    didRememberRef.current = true;
  }, [didRememberRef]);

  const buildSnapshot = useCallback(() => {
    if (typeof rememberState !== "function") {
      return undefined;
    }

    try {
      return rememberState();
    } catch {
      return undefined;
    }
  }, [rememberState]);

  const handleNavigate = useCallback(
    (destinationId) => {
      if (skipFalsyNavigate && !destinationId) {
        return;
      }

      const snapshot = rememberOnNavigate ? buildSnapshot() : undefined;
      if (markRememberOnNavigate) {
        markRemembered();
      }

      const payload = getNavigatePayload?.({ destinationId, snapshot });
      onNavigateSection?.(destinationId, payload);
    },
    [
      buildSnapshot,
      getNavigatePayload,
      markRememberOnNavigate,
      markRemembered,
      onNavigateSection,
      rememberOnNavigate,
      skipFalsyNavigate,
    ]
  );

  const handleAddNews = useCallback((options = {}) => {
    const snapshot = rememberOnAddNews ? buildSnapshot() : undefined;
    if (markRememberOnAddNews) {
      markRemembered();
    }

    onRequestAddNews?.({
      originView,
      originSection,
      stateSnapshot: snapshot,
      ...(getAddNewsPayload?.({ snapshot }) ?? {}),
      ...options,
    });
  }, [
    buildSnapshot,
    getAddNewsPayload,
    markRememberOnAddNews,
    markRemembered,
    onRequestAddNews,
    originSection,
    originView,
    rememberOnAddNews,
  ]);

  const handleLogout = useCallback(() => {
    if (markRememberOnLogout) {
      markRemembered();
    }

    onLogout?.();
  }, [markRememberOnLogout, markRemembered, onLogout]);

  const handleAsideSearchSubmit = useCallback(
    (query) => {
      const snapshot = rememberOnSearch ? buildSnapshot() : undefined;
      if (markRememberOnSearch) {
        markRemembered();
      }

      onSubmitGlobalSearch?.(query, {
        originView,
        originSection,
        stateSnapshot: snapshot,
        ...(getSearchPayload?.({ query, snapshot }) ?? {}),
      });
    },
    [
      buildSnapshot,
      getSearchPayload,
      markRememberOnSearch,
      markRemembered,
      onSubmitGlobalSearch,
      originSection,
      originView,
      rememberOnSearch,
    ]
  );

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile) {
        return;
      }

      const resolvedProfile = resolveOpenProfile
        ? resolveOpenProfile(profile)
        : profile;
      const snapshot = rememberOnOpenProfile ? buildSnapshot() : undefined;
      if (markRememberOnOpenProfile) {
        markRemembered();
      }

      onOpenProfile?.(resolvedProfile, {
        originView,
        originSection,
        stateSnapshot: snapshot,
        ...(getOpenProfilePayload?.({ snapshot }) ?? {}),
      });
    },
    [
      buildSnapshot,
      getOpenProfilePayload,
      markRememberOnOpenProfile,
      markRemembered,
      onOpenProfile,
      originSection,
      originView,
      rememberOnOpenProfile,
      resolveOpenProfile,
    ]
  );

  const handleCloseView = useCallback(() => {
    const snapshot = rememberOnCloseView ? buildSnapshot() : undefined;
    if (markRememberOnCloseView) {
      markRemembered();
    }

    onCloseView?.(snapshot);
  }, [
    buildSnapshot,
    markRememberOnCloseView,
    markRemembered,
    onCloseView,
    rememberOnCloseView,
  ]);

  return {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleAsideSearchSubmit,
    handleOpenProfile,
    handleCloseView,
    markRemembered,
  };
}

export default useViewNavigationActions;
