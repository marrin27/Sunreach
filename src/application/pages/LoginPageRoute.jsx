/**
 * @file Ruta de aplicación para LoginPage.
 */
import LoginPage from "@/interfaces/Login";
import { useUiStore } from "@/application/state/uiStore";
import { resolveAuthFromPath } from "@/application/auth/authSession";
import { HOME_PATH } from "@/application/navigation/paths";

/**
 * Connects the Login interface to the client auth session store.
 *
 * @param {Object} [props={}] - Route props.
 * @param {string} [props.search=""] - Login query string containing optional return state.
 * @param {string|null} [props.stateFrom=null] - Return path supplied by legacy navigation state.
 * @param {Function} [props.onNavigatePath] - Fallback navigation callback for non-browser rendering.
 * @returns {import("react").ReactElement} Login route view.
 */
export function LoginPageRouteView({ search = "", stateFrom = null, onNavigatePath } = {}) {
  const { setIsAuthenticated } = useUiStore();

  const handleLogin = () => {
    setIsAuthenticated(true);
    const targetPath = resolveAuthFromPath({
      search,
      stateFrom,
      fallbackPath: HOME_PATH,
    });
    
    // Force a server request so middleware can verify the auth cookie.
    if (typeof window !== "undefined") {
      window.location.assign(targetPath);
    } else if (typeof onNavigatePath === "function") {
      onNavigatePath(targetPath);
    }
  };

  return <LoginPage onLogin={handleLogin} />;
}

/**
 * Renders Login outside the Next route host.
 *
 * @param {Object} [props={}] - Standalone route props.
 * @returns {import("react").ReactElement} Login route view.
 */
export function LoginPageRouteStandalone({ search = "", stateFrom = null, onNavigatePath } = {}) {
  return (
    <LoginPageRouteView
      search={search}
      stateFrom={stateFrom}
      onNavigatePath={onNavigatePath}
    />
  );
}

/**
 * Default Login route entry.
 *
 * @returns {import("react").ReactElement} Login route.
 */
export default function LoginPageRoute() {
  return <LoginPageRouteStandalone />;
}
