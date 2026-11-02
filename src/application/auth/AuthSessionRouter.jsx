import { lazy, Suspense } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useUiStore } from "@/application/state/uiStore";
import { ROUTE_PATHS } from "@/application/routing/paths";
import AppBootSplash from "@/application/AppBootSplash";

const PUBLIC_PATHS = new Set([ROUTE_PATHS.login, ROUTE_PATHS.signup]);
const RoutedApp = lazy(() => import("@/application/AppRouter"));

/**
 * Gates the entire routed application behind the resolved auth session.
 *
 * The bootstrap hook in `AppProviders` resolves the refresh cookie and marks
 * the store authenticated. This component mounts the router only once that
 * flag is true, and redirects to login otherwise — so a route never renders
 * before its auth state is known.
 *
 * @returns {import("react").ReactElement} Splash, redirect, or the routed app.
 */
export default function AuthSessionRouter() {
  const { isAuthenticated } = useUiStore();
  const location = useLocation();

  const isPublicPath = PUBLIC_PATHS.has(location.pathname);

  if (!isAuthenticated && !isPublicPath) {
    return <Navigate to={ROUTE_PATHS.login} replace />;
  }

  return (
    <Suspense fallback={<AppBootSplash />}>
      <RoutedApp />
    </Suspense>
  );
}