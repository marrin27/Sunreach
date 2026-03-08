/** Controlador principal de navegación global (secciones, trends y flujo de búsqueda). */
import { useCallback, useEffect, useState } from "react";

export function useAppNavigationController({
  activeSection,
  setActiveSection = () => {},
  activeTrendId,
  setActiveTrendId,
  rememberViewState,
  resetProfileNavigation,
  navigationFacade,
  handleOpenOwnProfile,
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
      const destinationTab = options?.initialActiveTab ?? null;
      const navigationResult = navigationFacade.goToSection(destinationInput, {
        ...(destinationTab ? { tab: destinationTab } : {}),
      });

      if (!navigationResult) {
        return;
      }

      const section = navigationResult.sectionId;

      if (section === "Perfil") {
        handleOpenOwnProfile();
        return;
      }

      if (section === "Foros" && destinationTab) {
        rememberViewState("foros", {
          ...defaultForosState,
          activeTab: destinationTab,
        });
      }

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
      handleOpenOwnProfile,
      navigationFacade,
      rememberViewState,
      resetProfileNavigation,
      setActiveSection,
      setActiveTrendId,
    ]
  );

  const handleOpenTrend = useCallback(
    (trendId, stateSnapshot) => {
      if (stateSnapshot) {
        rememberViewState("explore", stateSnapshot);
      }
      navigationFacade.openTrend(trendId);
      setActiveSection("Explorar");
      setActiveTrendId(trendId);
    },
    [navigationFacade, rememberViewState, setActiveSection, setActiveTrendId]
  );

  const handleCloseTrend = useCallback(() => {
    navigationFacade.openTrend(null);
    setActiveTrendId(null);
  }, [navigationFacade, setActiveTrendId]);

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
      navigationFacade.openTrend(null);
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      resetProfileNavigation();
    },
    [
      buildSearchReturnInfo,
      navigationFacade,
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
      navigationFacade.openTrend(null);
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      resetProfileNavigation();
    },
    [
      buildSearchReturnInfo,
      navigationFacade,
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
      navigationFacade.goToSection(section, tab ? { tab } : {});
      setActiveSection(section);
    } else {
      navigationFacade.goToSection("Inicio");
      setActiveSection("Inicio");
    }
  }, [
    getProfileByHandle,
    handleOpenProfile,
    navigationFacade,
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
