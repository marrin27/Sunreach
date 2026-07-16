/**
 * @file Application route for LoginPage.
 */
import LoginPage from "@/interfaces/Login";
import { useNavigate } from "react-router-dom";
import { useUiStore } from "@/application/state/uiStore";
import { resolveAuthFromPath } from "@/application/auth/authSession";
import { HOME_PATH } from "@/application/routing/paths";

/**
 * Connects the Login interface to the client auth session store.
 *
 * @param {Object} [props={}] - Route props.
 * @param {string} [props.search=""] - Login query string containing optional return state.
 * @param {string|null} [props.stateFrom=null] - Return path supplied by legacy navigation state.
 * @param {Function} [props.onNavigatePath] - Fallback navigation callback for non-browser rendering.
 * @returns {import("react").ReactElement} Login route view.
 */
export function LoginViewRouteView({ search = "", stateFrom = null, onNavigatePath } = {}) {
  const { setIsAuthenticated } = useUiStore();
  const navigate = useNavigate();

  const handleLogin = () => {
    setIsAuthenticated(true);
    const targetPath = resolveAuthFromPath({
      search,
      stateFrom,
      fallbackPath: HOME_PATH,
    });

    navigate(targetPath, { replace: true });
  };

  return <LoginPage onLogin={handleLogin} />;
}

/**
 * Renders Login outside the Next route host.
 *
 * @param {Object} [props={}] - Standalone route props.
 * @returns {import("react").ReactElement} Login route view.
 */
export function LoginViewRouteStandalone({ search = "", stateFrom = null, onNavigatePath } = {}) {
  return (
    <LoginViewRouteView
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
export default function LoginRoute() {
  return <LoginViewRouteStandalone />;
}
