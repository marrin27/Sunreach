/**
 * @file Ruta de aplicación para LoginPage.
 */
import { useLocation, useNavigate } from "react-router-dom";
import LoginPage from "../../interfaces/Login";
import { useUiStore } from "../state/uiStore";
import { resolveAuthFromPath } from "../../shared/navigation/authNavigationContract";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

export function LoginPageRouteView({ search = "", stateFrom = null, onNavigatePath } = {}) {
  const { setIsAuthenticated } = useUiStore();

  const handleLogin = () => {
    setIsAuthenticated(true);
    const targetPath = resolveAuthFromPath({
      search,
      stateFrom,
      fallbackPath: "/home",
    });
    onNavigatePath?.(targetPath);
  };

  return <LoginPage onLogin={handleLogin} />;
}

export function LoginPageRouteStandalone({ search = "", stateFrom = null, onNavigatePath } = {}) {
  return (
    <LoginPageRouteView
      search={search}
      stateFrom={stateFrom}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function LoginPageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/login",
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <LoginPageRouteView
      search={location.search}
      stateFrom={location.state?.from ?? null}
      onNavigatePath={(targetPath) => navigate(targetPath, { replace: true })}
    />
  );
}
