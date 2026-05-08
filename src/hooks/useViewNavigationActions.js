import { useCallback } from "react";

/**
 * Standardizes navigation actions across views with state persistence.
 * 
 * Orchestrates navigation, news creation, logout, and search with optional
 * state snapshot persistence and completion marking.
 * 
 * @param {Object} config - Configuration object
 * @param {Function} [config.rememberState] - Function to build state snapshot
 * @param {React.MutableRefObject<boolean>} [config.didRememberRef] - Ref tracking state save status
 * @param {Function} [config.onNavigateSection] - Handler for section navigation
 * @param {Function} [config.onRequestAddNews] - Handler for news creation request
 * @param {Function} [config.onLogout] - Handler for logout action
 * @param {Function} [config.onSubmitGlobalSearch] - Handler for global search
 * @returns {Object} Navigation action handlers
 */
export function useViewNavigationActions({
  rememberState,
  didRememberRef,
  onNavigateSection,
  onRequestAddNews,
  onLogout,
  onSubmitGlobalSearch,
  originView,
  originSection,
  markRememberOnNavigate = true,
  markRememberOnAddNews = true,
  markRememberOnLogout = true,
  markRememberOnSearch = true,
  rememberOnNavigate = true,
  rememberOnAddNews = true,
  rememberOnSearch = true,
  getNavigatePayload,
  getAddNewsPayload,
  getSearchPayload,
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
    } catch (error) {
      console.error("No se pudo guardar el snapshot de navegación.", error);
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

  return {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleAsideSearchSubmit,
    markRemembered,
  };
}

export default useViewNavigationActions;
