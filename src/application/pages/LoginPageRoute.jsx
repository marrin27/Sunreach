/**
 * @file Ruta de aplicación para LoginPage.
 */
import LoginPage from "@/interfaces/Login";
import { useUiStore } from "@/shared/state/uiStore";
import { resolveAuthFromPath } from "@/shared/navigation/authNavigationContract";
import { HOME_PATH } from "@/shared/routing/routePaths";

export function LoginPageRouteView({ search = "", stateFrom = null, onNavigatePath } = {}) {
  const { setIsAuthenticated } = useUiStore();

  const handleLogin = () => {
    setIsAuthenticated(true);
    const targetPath = resolveAuthFromPath({
      search,
      stateFrom,
      fallbackPath: HOME_PATH,
    });
    
    // Use window.location.assign to force server request where middleware can verify cookie
    if (typeof window !== "undefined") {
      window.location.assign(targetPath);
    } else if (typeof onNavigatePath === "function") {
      onNavigatePath(targetPath);
    }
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
