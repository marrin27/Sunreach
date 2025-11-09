import { useCallback, useEffect, useState } from "react";
import NewsComposerModal from "../components/NewsComposerModal";
import HomePage from "../interfaces/Home";
import ExplorePage from "../interfaces/Explore";
import SiguiendoPage from "../interfaces/Siguiendo";
import ProfilePage from "../interfaces/Profile";
// Importamos la vista de detalle perteneciente a Explorar para mantener la
// navegación encapsulada dentro de la misma interfaz.
import TrendDetailPage from "../interfaces/Explore/TrendDetail";
import LoginPage from "../interfaces/Login";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../shared/data/profiles";
import { CURRENT_USER } from "../shared/data/currentUser";
import { createPost } from "../shared/api/posts";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [activeSection, setActiveSection] = useState("Inicio");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [pendingHomePost, setPendingHomePost] = useState(null);
  // Identificador de la tendencia que se mostrará en la interfaz dedicada.
  const [activeTrendId, setActiveTrendId] = useState(null);
  // Manejador del perfil actualmente abierto en la vista dedicada.
  const [activeProfileHandle, setActiveProfileHandle] = useState(null);
  // Información mínima que llega desde la vista origen para reconstruir el perfil.
  const [profileFallbackData, setProfileFallbackData] = useState(null);
  // Consulta pendiente que debe abrir la interfaz de resultados al navegar a Explorar.
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  // Información necesaria para regresar a la vista de origen tras consultar
  // los resultados globales desde cualquier sidebar.
  const [searchReturnInfo, setSearchReturnInfo] = useState(null);
  // Mantiene el destino al que debe regresar la navegación cuando la persona
  // usuaria cierra un perfil. Se almacena la sección de procedencia para
  // restaurar correctamente el estado recordado.
  const [profileReturnInfo, setProfileReturnInfo] = useState(null);
  // Registro general de estados recordados por vista (scroll, pestañas, filtros…).
  const [viewStateRegistry, setViewStateRegistry] = useState({});

  // Estados iniciales con los que se recuperan las vistas cuando aún no tienen historial.
  const defaultHomeState = { scrollTop: 0 };
  const defaultExploreState = { activeTab: "para-ti", scrollTop: 0 };
  const defaultFollowingState = { scrollTop: 0 };
  const defaultTrendState = { scrollTop: 0 };
  // La vista de perfil únicamente necesita recordar la posición del scroll
  // central para restaurarla cuando se navega desde/hacia otras secciones.
  const defaultProfileState = { scrollTop: 0 };

  // Permite que cualquier interfaz almacene su posición de scroll, pestañas u
  // otros filtros antes de navegar a otra vista para que se restauren al volver.
  const rememberViewState = useCallback((viewId, snapshot) => {
    if (!viewId || !snapshot) {
      return;
    }

    setViewStateRegistry((previous) => {
      const previousState = previous[viewId] ?? {};
      return {
        ...previous,
        [viewId]: { ...previousState, ...snapshot },
      };
    });
  }, []);

  // Recupera el estado guardado de la vista indicada o devuelve el valor por
  // defecto cuando todavía no existe ningún registro.
  const getViewState = useCallback(
    (viewId, fallback = {}) => {
      return viewStateRegistry[viewId] ?? fallback;
    },
    [viewStateRegistry]
  );

  useEffect(() => {
    function handleStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveSection("Inicio");
      setIsComposerOpen(false);
      setPendingHomePost(null);
      setActiveTrendId(null);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
      setPendingSearchQuery(null);
    }
  }, [isAuthenticated]);

  // Si la persona usuaria abandona la sección de explorar limpiamos el detalle
  // para evitar que la vista específica permanezca fuera de contexto.
  useEffect(() => {
    if (activeSection !== "Explorar" && activeTrendId) {
      setActiveTrendId(null);
    }
  }, [activeSection, activeTrendId]);

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveSection("Inicio");
    setIsComposerOpen(false);
    setPendingHomePost(null);
    setActiveTrendId(null);
    setPendingSearchQuery(null);
    setViewStateRegistry({});
  };

  const handleNavigateSection = (section) => {
    if (section === "Perfil") {
      // Al acceder desde la barra lateral recuperamos siempre el perfil propio
      // para impedir que se conserve otra cuenta abierta de visitas previas.
      const normalizedCurrent = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
      setActiveSection("Perfil");
      setActiveTrendId(null);
      setActiveProfileHandle(normalizedCurrent);
      setProfileFallbackData(getProfileByHandle(normalizedCurrent));
      setProfileReturnInfo(null);
      return;
    }

    setActiveSection(section);
    setActiveTrendId(null);
    setActiveProfileHandle(null);
    setProfileFallbackData(null);
    setProfileReturnInfo(null);
  };

  const handleRequestAddNews = () => {
    setIsComposerOpen(true);
  };

  const handlePublishNews = useCallback(async (payload) => {
    const result = await createPost(payload);
    if (result) {
      setPendingHomePost(result);
    }
    return result;
  }, []);

  const handleCloseComposer = useCallback(() => {
    setIsComposerOpen(false);
  }, []);

  const handleOpenTrend = useCallback(
    (trendId, stateSnapshot) => {
      if (stateSnapshot) {
        rememberViewState("explore", stateSnapshot);
      }
      setActiveSection("Explorar");
      setActiveTrendId(trendId);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
    },
    [rememberViewState]
  );

  const handleCloseTrend = () => {
    setActiveTrendId(null);
  };

  const handleRememberExploreState = useCallback(
    (stateSnapshot) => {
      rememberViewState("explore", stateSnapshot);
    },
    [rememberViewState]
  );

  const handleOpenProfile = useCallback(
    (profileInput, options = {}) => {
      if (!profileInput) {
        return;
      }

      const normalized = normalizeProfileHandle(
        profileInput.handle,
        profileInput.id ?? CURRENT_PROFILE_HANDLE
      );
      if (!normalized) {
        return;
      }

      const { originView, originSection, stateSnapshot, originProfileHandle } = options;
      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      const resolvedOriginSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;
      // Cuando un perfil abre a otro perfil relacionado guardamos el identificador
      // original para poder volver exactamente al mismo usuario y restaurar su
      // desplazamiento anterior en lugar de regresar a la vista de inicio.
      const resolvedOriginProfileHandle =
        resolvedOriginSection === "Perfil"
          ? normalizeProfileHandle(
              originProfileHandle ?? activeProfileHandle ?? CURRENT_PROFILE_HANDLE
            )
          : null;
      setProfileReturnInfo({
        section: resolvedOriginSection,
        profileHandle: resolvedOriginProfileHandle,
      });

      setActiveSection("Perfil");
      setActiveTrendId(null);
      setActiveProfileHandle(normalized);
      setProfileFallbackData(profileInput);
    },
    [rememberViewState, activeSection, activeProfileHandle]
  );

  const handleCloseProfile = useCallback(() => {
    const returnSection = profileReturnInfo?.section;
    const returnHandle = profileReturnInfo?.profileHandle;

    if (returnSection === "Perfil" && returnHandle) {
      // Al regresar desde un perfil relacionado reabrimos el perfil de origen para
      // mantener el historial y el estado de scroll exactamente como se dejó.
      setActiveProfileHandle(returnHandle);
      setProfileFallbackData(getProfileByHandle(returnHandle));
      setProfileReturnInfo(null);
      return;
    }

    setActiveProfileHandle(null);
    setProfileFallbackData(null);

    if (returnSection) {
      setActiveSection(returnSection);
    } else {
      setActiveSection("Inicio");
    }

    setProfileReturnInfo(null);
  }, [profileReturnInfo]);

  // Permite que cualquier buscador lateral abra directamente la vista de resultados.
  const handleSubmitGlobalSearch = useCallback(
    (query, options = {}) => {
      const rawQuery = typeof query === "string" ? query : "";
      const normalizedQuery = rawQuery.trim();

      const {
        originView,
        originSection,
        stateSnapshot,
        originProfileHandle,
        originProfileFallback,
      } = options;

      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      const resolvedSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      if (originView) {
        const normalizedOriginProfile =
          resolvedSection === "Perfil"
            ? normalizeProfileHandle(
                originProfileHandle ?? activeProfileHandle ?? CURRENT_PROFILE_HANDLE,
                CURRENT_PROFILE_HANDLE
              )
            : null;

        setSearchReturnInfo({
          section: resolvedSection,
          viewId: originView,
          profileHandle: normalizedOriginProfile,
          profileFallback:
            resolvedSection === "Perfil"
              ? originProfileFallback ?? null
              : null,
        });
      } else {
        setSearchReturnInfo(null);
      }

      setPendingSearchQuery(normalizedQuery);
      setActiveSection("Explorar");
      setActiveTrendId(null);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
      setProfileReturnInfo(null);
    },
    [
      rememberViewState,
      activeSection,
      activeProfileHandle,
    ]
  );

  // Handler estable que marca como atendida la consulta reenviada desde otros
  // paneles de búsqueda sin provocar reejecuciones del efecto en Explorar.
  const handlePendingSearchHandled = useCallback(() => {
    setPendingSearchQuery(null);
  }, []);

  const handleExploreSearchExit = useCallback(() => {
    if (!searchReturnInfo) {
      return;
    }

    const { section, profileHandle, profileFallback } = searchReturnInfo;
    setSearchReturnInfo(null);

    if (section === "Perfil" && profileHandle) {
      setActiveProfileHandle(profileHandle);
      setProfileFallbackData(
        profileFallback ?? getProfileByHandle(profileHandle)
      );
      setActiveSection("Perfil");
      return;
    }

    if (section) {
      setActiveSection(section);
    } else {
      setActiveSection("Inicio");
    }
  }, [searchReturnInfo]);

  useEffect(() => {
    if (activeSection !== "Explorar" && searchReturnInfo) {
      setSearchReturnInfo(null);
    }
  }, [activeSection, searchReturnInfo]);

  if (isAuthenticated) {
    const isViewingCurrentProfile =
      activeSection === "Perfil" &&
      normalizeProfileHandle(activeProfileHandle, CURRENT_PROFILE_HANDLE) ===
        normalizeProfileHandle(CURRENT_PROFILE_HANDLE);

    const sharedProps = {
      activeSection,
      onNavigateSection: handleNavigateSection,
      onLogout: handleLogout,
      onOpenProfile: handleOpenProfile,
      onCloseProfile: handleCloseProfile,
      isProfileNavActive: isViewingCurrentProfile,
      // Permite que el botón "Añadir noticia" del sidebar siga disponible en todas
      // las vistas reutilizando el mismo manejador.
      onRequestAddNews: handleRequestAddNews,
      onSubmitGlobalSearch: handleSubmitGlobalSearch,
    };

    if (activeSection === "Explorar") {
      const exploreViewState = getViewState("explore", defaultExploreState);
      if (activeTrendId) {
        const trendStateId = `trend-${activeTrendId}`;
        const trendViewState = getViewState(trendStateId, defaultTrendState);
        return (
          <>
            <TrendDetailPage
              {...sharedProps}
              trendId={activeTrendId}
              onRequestAddNews={handleRequestAddNews}
              onCloseTrend={handleCloseTrend}
              initialScrollTop={trendViewState.scrollTop ?? 0}
              onRememberState={(snapshot) =>
                rememberViewState(trendStateId, snapshot)
              }
            />
            <NewsComposerModal
              isOpen={isComposerOpen}
              onClose={handleCloseComposer}
              onPublish={handlePublishNews}
              currentUser={CURRENT_USER}
            />
          </>
        );
      }

      return (
        <>
          <ExplorePage
            {...sharedProps}
            onRequestAddNews={handleRequestAddNews}
            onOpenTrend={handleOpenTrend}
            initialActiveTab={exploreViewState.activeTab}
            initialScrollTop={exploreViewState.scrollTop}
            onRememberState={handleRememberExploreState}
            pendingSearchQuery={pendingSearchQuery}
            onPendingSearchHandled={handlePendingSearchHandled}
            onExitSearch={handleExploreSearchExit}
          />
          <NewsComposerModal
            isOpen={isComposerOpen}
            onClose={handleCloseComposer}
            onPublish={handlePublishNews}
            currentUser={CURRENT_USER}
          />
        </>
      );
    }

    if (activeSection === "Siguiendo") {
      const followingViewState = getViewState("following", defaultFollowingState);

      return (
        <>
          <SiguiendoPage
            {...sharedProps}
            initialScrollTop={followingViewState.scrollTop ?? 0}
            onRememberState={(snapshot) =>
              rememberViewState("following", snapshot)
            }
          />
          <NewsComposerModal
            isOpen={isComposerOpen}
            onClose={handleCloseComposer}
            onPublish={handlePublishNews}
            currentUser={CURRENT_USER}
          />
        </>
      );
    }

    if (activeSection === "Perfil" && activeProfileHandle) {
      const profileStateId = `profile:${activeProfileHandle}`;
      const profileViewState = getViewState(profileStateId, defaultProfileState);

      return (
        <>
          <ProfilePage
            {...sharedProps}
            profileHandle={activeProfileHandle}
            fallbackProfile={profileFallbackData}
            initialScrollTop={profileViewState.scrollTop ?? 0}
            onRememberState={(snapshot) =>
              rememberViewState(profileStateId, snapshot)
            }
            onCloseProfile={handleCloseProfile}
          />
          <NewsComposerModal
            isOpen={isComposerOpen}
            onClose={handleCloseComposer}
            onPublish={handlePublishNews}
            currentUser={CURRENT_USER}
          />
        </>
      );
    }

    const homeViewState = getViewState("home", defaultHomeState);
    return (
      <>
        <HomePage
          {...sharedProps}
          initialScrollTop={homeViewState.scrollTop ?? 0}
          onRememberState={(snapshot) => rememberViewState("home", snapshot)}
          pendingNewPost={pendingHomePost}
          onPendingNewPostHandled={() => setPendingHomePost(null)}
        />
        <NewsComposerModal
          isOpen={isComposerOpen}
          onClose={handleCloseComposer}
          onPublish={handlePublishNews}
          currentUser={CURRENT_USER}
        />
      </>
    );
  }

  return (
    <>
      <LoginPage
        onLogin={() => {
          setIsAuthenticated(true);
        }}
      />
      <NewsComposerModal
        isOpen={isComposerOpen}
        onClose={handleCloseComposer}
        onPublish={handlePublishNews}
        currentUser={CURRENT_USER}
      />
    </>
  );
}
