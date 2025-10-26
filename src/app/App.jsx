import { useEffect, useState } from "react";
import HomePage from "../interfaces/Home";
import ExplorePage from "../interfaces/Explore";
// Importamos la vista de detalle perteneciente a Explorar para mantener la
// navegación encapsulada dentro de la misma interfaz.
import TrendDetailPage from "../interfaces/Explore/TrendDetail";
import LoginPage from "../interfaces/Login";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [activeSection, setActiveSection] = useState("Inicio");
  const [pendingComposer, setPendingComposer] = useState(false);
  // Identificador de la tendencia que se mostrará en la interfaz dedicada.
  const [activeTrendId, setActiveTrendId] = useState(null);
  // Estado recordado de la vista de explorar para restaurar pestaña y posición.
  const [exploreReturnState, setExploreReturnState] = useState({
    activeTab: "para-ti",
    scrollTop: 0,
  });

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
    setExploreReturnState({ activeTab: "para-ti", scrollTop: 0 });
  };

  const handleNavigateSection = (section) => {
    setActiveSection(section);
  };

  const handleRequestAddNews = () => {
    setActiveSection("Inicio");
    setPendingComposer(true);
    setActiveTrendId(null);
  };

  const handleOpenTrend = (trendId, stateSnapshot) => {
    if (stateSnapshot) {
      setExploreReturnState((previous) => ({ ...previous, ...stateSnapshot }));
    }
    setActiveSection("Explorar");
    setActiveTrendId(trendId);
  };

  const handleCloseTrend = () => {
    setActiveTrendId(null);
  };

  const handleRememberExploreState = (stateSnapshot) => {
    if (!stateSnapshot) {
      return;
    }

    setExploreReturnState((previous) => ({ ...previous, ...stateSnapshot }));
  };

  if (isAuthenticated) {
    const sharedProps = {
      activeSection,
      onNavigateSection: handleNavigateSection,
      onLogout: handleLogout,
    };

    if (activeSection === "Explorar") {
      if (activeTrendId) {
        return (
          <TrendDetailPage
            {...sharedProps}
            trendId={activeTrendId}
            onRequestAddNews={handleRequestAddNews}
            onCloseTrend={handleCloseTrend}
          />
        );
      }

      return (
        <ExplorePage
          {...sharedProps}
          onRequestAddNews={handleRequestAddNews}
          onOpenTrend={handleOpenTrend}
          initialActiveTab={exploreReturnState.activeTab}
          initialScrollTop={exploreReturnState.scrollTop}
          onRememberState={handleRememberExploreState}
        />
      );
    }

    return (
      <HomePage
        {...sharedProps}
        shouldOpenComposer={pendingComposer}
        onComposerIntentHandled={() => setPendingComposer(false)}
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
