/** Controla la navegación de retorno al cerrar el compositor de publicaciones. */
import { useCallback, useState } from "react";

export function useComposerReturnController({
  activeSection,
  activeProfileHandle,
  activeTrendId,
  rememberViewState,
  navigateToPath,
  getPathFromSection,
  setActiveSection = () => {},
  setActiveTrendId,
  setPendingSearchQuery,
  resetProfileNavigation,
  handleOpenProfile,
  getProfileByHandle,
  normalizeProfileHandle,
  currentProfileHandle,
}) {
  const [pendingComposer, setPendingComposer] = useState(false);
  const [composerPresetPost, setComposerPresetPost] = useState(null);
  const [composerReturnInfo, setComposerReturnInfo] = useState(null);
  const [composerForumContext, setComposerForumContext] = useState(null);

  const handleComposerIntentHandled = useCallback(() => {
    setPendingComposer(false);
    setComposerPresetPost(null);
  }, []);

  const handleRequestAddNews = useCallback(
    (options = {}) => {
      const {
        originView,
        originSection,
        stateSnapshot,
        originProfileHandle,
        originProfileFallback,
        originTrendId,
        originTab,
        searchQuery,
        presetPost,
        forumId,
        composerMode,
        lockComposerMode,
        lockForumAudience,
      } = options ?? {};

      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      const resolvedSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      if (resolvedSection && resolvedSection !== "Inicio") {
        const resolvedProfileHandle =
          resolvedSection === "Perfil"
            ? normalizeProfileHandle(
                originProfileHandle ?? activeProfileHandle ?? currentProfileHandle,
                currentProfileHandle
              )
            : null;

        const resolvedProfileFallback =
          resolvedSection === "Perfil"
            ? originProfileFallback ??
              (resolvedProfileHandle
                ? getProfileByHandle(resolvedProfileHandle)
                : null)
            : null;

        const resolvedTrendId =
          resolvedSection === "Explorar"
            ? originTrendId ??
              (originView?.startsWith("trend-")
                ? originTrendId ?? activeTrendId
                : null)
            : null;

        const resolvedSearchQuery =
          resolvedSection === "Explorar" ? searchQuery ?? null : null;

        setComposerReturnInfo({
          section: resolvedSection,
          profileHandle: resolvedProfileHandle,
          profileFallback: resolvedProfileFallback,
          trendId: resolvedTrendId,
          searchQuery: resolvedSearchQuery,
          tab:
            resolvedSection === "Foros" ||
            resolvedSection === "Historial" ||
            resolvedSection === "Notificaciones"
              ? originTab ?? null
              : null,
        });
      } else {
        setComposerReturnInfo(null);
        setComposerForumContext(null);
      }

      setComposerPresetPost(presetPost ?? null);
      setComposerForumContext(
        forumId
          ? {
              forumId,
              composerMode: composerMode ?? null,
              lockComposerMode: Boolean(lockComposerMode),
              lockForumAudience: Boolean(lockForumAudience),
            }
          : null
      );
      setPendingComposer(true);
    },
    [
      activeProfileHandle,
      activeSection,
      activeTrendId,
      currentProfileHandle,
      getProfileByHandle,
      normalizeProfileHandle,
      rememberViewState,
    ]
  );

  const handleComposerClosed = useCallback(() => {
    if (!composerReturnInfo) {
      setComposerForumContext(null);
      setComposerPresetPost(null);
      return;
    }

    const { section, profileHandle, profileFallback, trendId, searchQuery, tab } =
      composerReturnInfo;

    setComposerReturnInfo(null);
    setComposerForumContext(null);
    resetProfileNavigation();
    setComposerPresetPost(null);

    if (section === "Perfil" && profileHandle) {
      setActiveTrendId(null);
      handleOpenProfile(profileFallback ?? getProfileByHandle(profileHandle), {
        originSection: "Perfil",
        originProfileHandle: profileHandle,
      });
      setActiveSection("Perfil");
      return;
    }

    if (section === "Explorar") {
      setActiveTrendId(trendId ?? null);
      navigateToPath(getPathFromSection("Explorar", { trendId }));
      setActiveSection("Explorar");
      if (searchQuery != null) {
        setPendingSearchQuery(searchQuery);
      }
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
    composerReturnInfo,
    getPathFromSection,
    getProfileByHandle,
    handleOpenProfile,
    navigateToPath,
    resetProfileNavigation,
    setActiveSection,
    setActiveTrendId,
    setPendingSearchQuery,
  ]);

  const resetComposerState = useCallback(() => {
    setPendingComposer(false);
    setComposerPresetPost(null);
    setComposerReturnInfo(null);
    setComposerForumContext(null);
  }, []);

  return {
    pendingComposer,
    composerPresetPost,
    composerReturnInfo,
    composerForumContext,
    handleComposerIntentHandled,
    handleRequestAddNews,
    handleComposerClosed,
    resetComposerState,
  };
}
