/**
 * @file Application route for SignUpPage.
 */
import SignUpPage from "@/interfaces/SignUp";
import { useUiStore } from "@/application/state/uiStore";
import { resolveAuthFromPath } from "@/application/auth/authSession";
import { HOME_PATH, LOGIN_PATH } from "@/application/routing/paths";

/**
 * Connects the SignUp interface to the client auth session store.
 *
 * @param {Object} [props={}] - Route props.
 * @param {string} [props.search=""] - SignUp query string containing optional return state.
 * @param {string|null} [props.stateFrom=null] - Return path supplied by legacy navigation state.
 * @param {Function} [props.onNavigatePath] - Fallback navigation callback for non-browser rendering.
 * @returns {import("react").ReactElement} SignUp route view.
 */
export function SignUpViewRouteView({
  search = "",
  stateFrom = null,
  onNavigatePath,
} = {}) {
  const { setIsAuthenticated } = useUiStore();

  const handleSignUp = () => {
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

  const handleNavigateToLogin = () => {
    if (typeof window !== "undefined") {
      window.location.assign(LOGIN_PATH);
    } else if (typeof onNavigatePath === "function") {
      onNavigatePath(LOGIN_PATH);
    }
  };

  return (
    <SignUpPage
      onSignUp={handleSignUp}
      onNavigateToLogin={handleNavigateToLogin}
    />
  );
}

/**
 * Renders SignUp outside the Next route host.
 *
 * @param {Object} [props={}] - Standalone route props.
 * @returns {import("react").ReactElement} SignUp route view.
 */
export function SignUpViewRouteStandalone({
  search = "",
  stateFrom = null,
  onNavigatePath,
} = {}) {
  return (
    <SignUpViewRouteView
      search={search}
      stateFrom={stateFrom}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default SignUpViewRouteView;
