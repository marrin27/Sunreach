import { lazy, Suspense, useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";

const LoginPage = lazy(() => import("../interfaces/Login"));
const HomePage = lazy(() => import("../interfaces/Home"));
const ExplorePage = lazy(() => import("../interfaces/Explore"));

const LoadingFallback = <div className="page-loading">Cargando…</div>;

export default function AppRoutes() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [shouldOpenComposer, setShouldOpenComposer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const handleStorage = () => {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setShouldOpenComposer(false);
    }
  }, [isAuthenticated]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    navigate("/home", { replace: true });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setShouldOpenComposer(false);
    navigate("/login", { replace: true });
  };

  const handleComposerIntentHandled = () => {
    setShouldOpenComposer(false);
  };

  const handleRequestAddNews = () => {
    setShouldOpenComposer(true);
    navigate("/home");
  };

  const HomeRouteElement = () => {
    const { postId } = useParams();
    return (
      <HomePage
        onLogout={handleLogout}
        shouldOpenComposer={shouldOpenComposer}
        onComposerIntentHandled={handleComposerIntentHandled}
        activePostId={postId ?? null}
      />
    );
  };

  const ExploreRouteElement = () => (
    <ExplorePage onLogout={handleLogout} onRequestAddNews={handleRequestAddNews} />
  );

  return (
    <Suspense fallback={LoadingFallback}>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={isAuthenticated ? "/home" : "/login"}
              replace
            />
          }
        />
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/home" replace />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/home"
          element={
            isAuthenticated ? (
              <HomeRouteElement />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/home/post/:postId"
          element={
            isAuthenticated ? (
              <HomeRouteElement />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/explore"
          element={
            isAuthenticated ? (
              <ExploreRouteElement />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<div style={{ padding: 24 }}>404</div>} />
      </Routes>
    </Suspense>
  );
}
