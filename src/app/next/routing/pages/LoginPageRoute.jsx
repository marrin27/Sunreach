/**
 * @file Ruta de aplicación para LoginPage.
 */
import LoginPage from "../../../../interfaces/Login";
import { useUiStore } from "../../state/uiStore";
import { resolveAuthFromPath } from "../../navigation/authNavigationContract";

export function LoginPageRouteView({ search = "", stateFrom = null, onNavigatePath } = {}) {
  const { setIsAuthenticated } = useUiStore();

  const handleLogin = () => {
    console.log("handleLogin called in LoginPageRouteView");
    setIsAuthenticated(true);
    const targetPath = resolveAuthFromPath({
      search,
      stateFrom,
      fallbackPath: "/home",
    });
    console.log("Redirecting to:", targetPath);
    
    // Use window.location.assign to force server request where middleware can verify cookie
    if (typeof window !== "undefined") {
      console.log("Using window.location.assign");
      window.location.assign(targetPath);
    } else if (typeof onNavigatePath === "function") {
      console.log("Using onNavigatePath callback (server-side)");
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
