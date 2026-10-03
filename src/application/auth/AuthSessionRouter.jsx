import { useEffect, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { useUiStore } from "@/application/state/uiStore";
import { LOGIN_PATH } from "@/application/routing/paths";
import AppBootSplash from "@/application/AppBootSplash";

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
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(LOGIN_PATH, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return <AppBootSplash />;
  }

  const RoutedApp = lazy(() => import("@/application/AppRouter"));

  return (
    <Suspense fallback={<AppBootSplash />}>
      <RoutedApp />
    </Suspense>
  );
}