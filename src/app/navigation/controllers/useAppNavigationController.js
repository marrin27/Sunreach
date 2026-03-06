/** Controlador principal de navegación global (secciones, trends y flujo de búsqueda). */
import { useCallback, useEffect, useState } from "react";

export function useAppNavigationController({
  activeSection,
  setActiveSection = () => {},
  activeTrendId,
  setActiveTrendId,
  rememberViewState,
  resetProfileNavigation,
  navigateToPath,
  getPathFromSection,
  handleOpenOwnProfile,
  resolveDestinationId,
  sectionFromDestination,
  navigationDestinations,
  defaultForosState,
  normalizeProfileHandle,
  activeProfileHandle,
  currentProfileHandle,
  handleOpenProfile,
  getProfileByHandle,
  clearComposerReturnContext,
  clearComposerForumContext,
  setPendingComposer,
  pendingSearchQuery,
  setPendingSearchQuery,
}) {
  const [pendingExploreSearchInput, setPendingExploreSearchInput] = useState(null);
  const [searchReturnInfo, setSearchReturnInfo] = useState(null);

  const clearSearchFlow = useCallback(() => {
    setPendingSearchQuery(null);
    setPendingExploreSearchInput(null);
    setSearchReturnInfo(null);
  }, [setPendingSearchQuery]);

  const handleNavigateSection = useCallback(
    (destinationInput, options = {}) => {
      const destinationId = resolveDestinationId(destinationInput);
      if (!destinationId || destinationId === navigationDestinations.MAS) {
        return;
      }

      const section = sectionFromDestination(destinationId);
      if (!section) {
        return;
      }

      if (section === "Perfil") {
        handleOpenOwnProfile();
        return;
      }

      const destinationTab = options?.initialActiveTab ?? null;

      if (section === "Foros" && destinationTab) {
        rememberViewState("foros", {
          ...defaultForosState,
          activeTab: destinationTab,
        });
      }

      navigateToPath(getPathFromSection(section, destinationTab ? { tab: destinationTab } : {}));
      setActiveSection(section);
      setActiveTrendId(null);
      clearComposerReturnContext();
      clearComposerForumContext();
      clearSearchFlow();
      resetProfileNavigation();
    },
    [
      clearComposerForumContext,
      clearComposerReturnContext,
      clearSearchFlow,
      defaultForosState,
      getPathFromSection,
      handleOpenOwnProfile,
      navigateToPath,
      navigationDestinations.MAS,
      rememberViewState,
      resetProfileNavigation,
      resolveDestinationId,
      sectionFromDestination,
      setActiveSection,
      setActiveTrendId,
    ]
  );

  const handleOpenTrend = useCallback(
    (trendId, stateSnapshot) => {
      if (stateSnapshot) {
        rememberViewState("explore", stateSnapshot);
      }
      navigateToPath(getPathFromSection("Explorar", { trendId }));
      setActiveSection("Explorar");
      setActiveTrendId(trendId);
    },
    [getPathFromSection, navigateToPath, rememberViewState, setActiveSection, setActiveTrendId]
  );

  const handleCloseTrend = useCallback(() => {
    navigateToPath(getPathFromSection("Explorar"));
    setActiveTrendId(null);
  }, [getPathFromSection, navigateToPath, setActiveTrendId]);

  const buildSearchReturnInfo = useCallback(
    ({ originView, originSection, originProfileHandle, originProfileFallback, originTab }) => {
      const resolvedSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      if (!originView) {
        return null;
      }

      const normalizedOriginProfile =
        resolvedSection === "Perfil"
          ? normalizeProfileHandle(
              originProfileHandle ?? activeProfileHandle ?? currentProfileHandle,
              currentProfileHandle
            )
          : null;

      return {
        section: resolvedSection,
        viewId: originView,
        profileHandle: normalizedOriginProfile,
        profileFallback:
          resolvedSection === "Perfil" ? originProfileFallback ?? null : null,
        tab:
          resolvedSection === "Foros" ||
          resolvedSection === "Historial" ||
          resolvedSection === "Notificaciones"
            ? originTab ?? null
            : null,
      };
    },
    [
      activeProfileHandle,
      activeSection,
      currentProfileHandle,
      normalizeProfileHandle,
    ]
  );

  const handleSubmitGlobalSearch = useCallback(
    (query, options = {}) => {
      const normalizedQuery = typeof query === "string" ? query.trim() : "";
      const { originView, stateSnapshot } = options;

      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      setSearchReturnInfo(buildSearchReturnInfo(options));
      setPendingSearchQuery(normalizedQuery);
      setPendingExploreSearchInput(null);
      navigateToPath(getPathFromSection("Explorar"));
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      resetProfileNavigation();
    },
    [
      buildSearchReturnInfo,
      getPathFromSection,
      navigateToPath,
      rememberViewState,
      resetProfileNavigation,
      setActiveSection,
      setActiveTrendId,
      setPendingComposer,
      setPendingSearchQuery,
    ]
  );

  const handlePrefillExploreSearch = useCallback(
    (query, options = {}) => {
      const normalizedQuery = typeof query === "string" ? query.trim() : "";
      const { originView, stateSnapshot } = options;

      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      setSearchReturnInfo(buildSearchReturnInfo(options));
      setPendingExploreSearchInput(normalizedQuery);
      setPendingSearchQuery(null);
      navigateToPath(getPathFromSection("Explorar"));
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      resetProfileNavigation();
    },
    [
      buildSearchReturnInfo,
      getPathFromSection,
      navigateToPath,
      rememberViewState,
      resetProfileNavigation,
      setActiveSection,
      setActiveTrendId,
      setPendingComposer,
      setPendingSearchQuery,
    ]
  );

  const handlePendingSearchHandled = useCallback(() => {
    setPendingSearchQuery(null);
  }, [setPendingSearchQuery]);

  const handlePendingExploreSearchInputHandled = useCallback(() => {
    setPendingExploreSearchInput(null);
  }, []);

  const handleExploreSearchExit = useCallback(() => {
    if (!searchReturnInfo) {
      return;
    }

    const { section, profileHandle, profileFallback, tab } = searchReturnInfo;
    setSearchReturnInfo(null);

    if (section === "Perfil" && profileHandle) {
      handleOpenProfile(profileFallback ?? getProfileByHandle(profileHandle), {
        originSection: "Perfil",
        originProfileHandle: profileHandle,
      });
      return;
    }

    if (section) {
      navigateToPath(getPathFromSection(section, tab ? { tab } : {}));
      setActiveSection(section);
    } else {
      navigateToPath(getPathFromSection("Inicio"));
      setActiveSection("Inicio");
    }
  }, [
    getPathFromSection,
    getProfileByHandle,
    handleOpenProfile,
    navigateToPath,
    searchReturnInfo,
    setActiveSection,
  ]);

  useEffect(() => {
    if (activeSection !== "Explorar" && searchReturnInfo) {
      setSearchReturnInfo(null);
    }
  }, [activeSection, searchReturnInfo]);

  return {
    pendingSearchQuery,
    pendingExploreSearchInput,
    handleNavigateSection,
    handleOpenTrend,
    handleCloseTrend,
    handleSubmitGlobalSearch,
    handlePrefillExploreSearch,
    handlePendingSearchHandled,
    handlePendingExploreSearchInputHandled,
    handleExploreSearchExit,
    setPendingSearchQuery,
    clearSearchFlow,
  };
}
