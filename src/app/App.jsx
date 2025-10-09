import { useEffect, useState } from "react";
import HomePage from "../interfaces/Home";
import ExplorePage from "../interfaces/Explore";
import LoginPage from "../interfaces/Login";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [activeSection, setActiveSection] = useState("Inicio");
  const [pendingComposer, setPendingComposer] = useState(false);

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
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveSection("Inicio");
    setPendingComposer(false);
  };

  const handleNavigateSection = (section) => {
    setActiveSection(section);
  };

  const handleRequestAddNews = () => {
    setActiveSection("Inicio");
    setPendingComposer(true);
  };

  if (isAuthenticated) {
    const sharedProps = {
      activeSection,
      onNavigateSection: handleNavigateSection,
      onLogout: handleLogout,
    };

    if (activeSection === "Explorar") {
      return (
        <ExplorePage
          {...sharedProps}
          onRequestAddNews={handleRequestAddNews}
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
