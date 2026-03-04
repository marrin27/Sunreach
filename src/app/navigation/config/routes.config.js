/** Re-exporta configuración de rutas y expone APP_ROUTES listo para React Router. */
import {
  ROUTE_IDS,
  ROUTE_KEY_BY_SECTION,
  ROUTE_REGISTRY,
  ROUTE_REGISTRY_BY_ID,
  ROUTE_SECTION_IDS,
  SECTION_ROOT_PATH_BY_SECTION,
} from "./routeRegistry";

export {
  ROUTE_IDS,
  ROUTE_KEY_BY_SECTION,
  ROUTE_REGISTRY,
  ROUTE_REGISTRY_BY_ID,
  ROUTE_SECTION_IDS,
  SECTION_ROOT_PATH_BY_SECTION,
};

export const APP_ROUTES = ROUTE_REGISTRY.map((route) => ({
  ...route,
  path: route.pathPattern,
}));
