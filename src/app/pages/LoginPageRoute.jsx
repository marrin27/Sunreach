/**
 * @file Ruta de aplicación para LoginPage.
 */
import LoginPage from "../../interfaces/Login";
import { useUiStore } from "../state/uiStore";
import { resolveAuthFromPath } from "../../shared/navigation/authNavigationContract";

export function LoginPageRouteView({ search = "", stateFrom = null, onNavigatePath } = {}) {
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
  return <LoginPageRouteStandalone />;
}
