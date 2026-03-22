/**
 * @file Utilidad de enrutado y contratos de rutas: routeGuards.
 */
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTE_PATHS } from "./routePaths";
import { useUiStore } from "../state/uiStore";

export function RequireAuth() {
  const { isAuthenticated } = useUiStore();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.login} state={{ from: location }} replace />;
  }
  return <Outlet />;
}

export function RedirectIfAuthenticated() {
  const { isAuthenticated } = useUiStore();
  if (isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.home} replace />;
  }
  return <Outlet />;
}
