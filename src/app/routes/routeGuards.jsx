/**
 * @file Utilidad de enrutado y contratos de rutas: routeGuards.
 */
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTE_PATHS } from "./routePaths";
import { useUiStore } from "../state/uiStore";
import { buildLoginPath, resolveAuthFromPath } from "../../shared/navigation/authNavigationContract";

export function RequireAuth() {
  const { isAuthenticated } = useUiStore();
  const location = useLocation();
  if (!isAuthenticated) {
    const fromPath = `${location.pathname}${location.search ?? ""}`;
    return <Navigate to={buildLoginPath(fromPath)} state={{ from: location }} replace />;
  }
  return <Outlet />;
}

export function RedirectIfAuthenticated() {
  const { isAuthenticated } = useUiStore();
  const location = useLocation();
  if (isAuthenticated) {
    const targetPath = resolveAuthFromPath({
      search: location.search ?? "",
      stateFrom: location.state?.from ?? null,
      fallbackPath: ROUTE_PATHS.home,
    });
    return <Navigate to={targetPath} replace />;
  }
  return <Outlet />;
}
