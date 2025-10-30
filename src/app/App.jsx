import { useCallback, useEffect, useState } from "react";
import HomePage from "../interfaces/Home";
import ExplorePage from "../interfaces/Explore";
import ProfilePage from "../interfaces/Profile";
// Importamos la vista de detalle perteneciente a Explorar para mantener la
// navegación encapsulada dentro de la misma interfaz.
import TrendDetailPage from "../interfaces/Explore/TrendDetail";
import LoginPage from "../interfaces/Login";
import {
  CURRENT_PROFILE_HANDLE,
  normalizeProfileHandle,
} from "../shared/data/profiles";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [activeSection, setActiveSection] = useState("Inicio");
  const [pendingComposer, setPendingComposer] = useState(false);
  // Identificador de la tendencia que se mostrará en la interfaz dedicada.
  const [activeTrendId, setActiveTrendId] = useState(null);
  // Manejador del perfil actualmente abierto en la vista dedicada.
  const [activeProfileHandle, setActiveProfileHandle] = useState(null);
  // Información mínima que llega desde la vista origen para reconstruir el perfil.
  const [profileFallbackData, setProfileFallbackData] = useState(null);
  // Registro general de estados recordados por vista (scroll, pestañas, filtros…).
  const [viewStateRegistry, setViewStateRegistry] = useState({});

  // Estados iniciales con los que se recuperan las vistas cuando aún no tienen historial.
  const defaultHomeState = { scrollTop: 0 };
  const defaultExploreState = { activeTab: "para-ti", scrollTop: 0 };
  const defaultTrendState = { scrollTop: 0 };
  const defaultProfileState = { scrollTop: 0, filter: "tweets" };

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
      setPendingComposer(false);
      setActiveTrendId(null);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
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
    setPendingComposer(false);
    setActiveTrendId(null);
    setViewStateRegistry({});
  };

  const handleNavigateSection = (section) => {
    setActiveSection(section);
    if (section !== "Perfil") {
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
    }
  };

  const handleRequestAddNews = () => {
    setActiveSection("Inicio");
    setPendingComposer(true);
    setActiveTrendId(null);
  };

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

      const { originView, stateSnapshot } = options;
      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      setActiveSection("Perfil");
      setActiveTrendId(null);
      setActiveProfileHandle(normalized);
      setProfileFallbackData(profileInput);
    },
    [rememberViewState]
  );

  if (isAuthenticated) {
    const sharedProps = {
      activeSection,
      onNavigateSection: handleNavigateSection,
      onLogout: handleLogout,
      onOpenProfile: handleOpenProfile,
    };

    if (activeSection === "Explorar") {
      const exploreViewState = getViewState("explore", defaultExploreState);
      if (activeTrendId) {
        const trendStateId = `trend-${activeTrendId}`;
        const trendViewState = getViewState(trendStateId, defaultTrendState);
        return (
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
        );
      }

      return (
        <ExplorePage
          {...sharedProps}
          onRequestAddNews={handleRequestAddNews}
          onOpenTrend={handleOpenTrend}
          initialActiveTab={exploreViewState.activeTab}
          initialScrollTop={exploreViewState.scrollTop}
          onRememberState={handleRememberExploreState}
        />
      );
    }

    if (activeSection === "Perfil" && activeProfileHandle) {
      const profileStateId = `profile:${activeProfileHandle}`;
      const profileViewState = getViewState(profileStateId, defaultProfileState);

      return (
        <ProfilePage
          {...sharedProps}
          profileHandle={activeProfileHandle}
          fallbackProfile={profileFallbackData}
          initialScrollTop={profileViewState.scrollTop ?? 0}
          initialFilter={profileViewState.filter ?? "tweets"}
          onRememberState={(snapshot) => rememberViewState(profileStateId, snapshot)}
        />
      );
    }

    const homeViewState = getViewState("home", defaultHomeState);
    return (
      <HomePage
        {...sharedProps}
        shouldOpenComposer={pendingComposer}
        onComposerIntentHandled={() => setPendingComposer(false)}
        initialScrollTop={homeViewState.scrollTop ?? 0}
        onRememberState={(snapshot) => rememberViewState("home", snapshot)}
      />
    );
  }

  return (
    <LoginPage
      onLogin={() => {
        setIsAuthenticated(true);
      }}
    />
  );
}
