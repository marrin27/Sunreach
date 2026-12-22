import { resolveSafeReturnPath } from "@/application/routing/query";
import { ROUTE_PATHS } from "@/application/routing/paths";

/**
 * Resolves the back path for post detail and media routes.
 *
 * Non-media return paths win over generic return paths so closing media returns
 * to detail before returning to the originating list view.
 *
 * @param {Object} config - Back path config.
 * @param {string} config.nonMediaReturnTo - Non-media return candidate.
 * @param {string} config.returnTo - Generic return candidate.
 * @param {string} [config.fallbackPath=ROUTE_PATHS.home] - Fallback route.
 * @returns {string} Safe back path.
 */
export function resolveDetailBackPath({ nonMediaReturnTo, returnTo, fallbackPath = ROUTE_PATHS.home }) {
  return resolveSafeReturnPath(nonMediaReturnTo, resolveSafeReturnPath(returnTo, fallbackPath));
}

/**
 * Resolves a post detail back path from route search params.
 *
 * @param {Object|null} [searchParams=null] - Route search params (e.g. from useSearchParams)
 * @param {string} [fallbackPath=ROUTE_PATHS.home] - Fallback route.
 * @returns {string} Safe back path.
 */
export function resolveDetailBackPathFromSearchParams(searchParams = null, fallbackPath = ROUTE_PATHS.home) {
  const nonMediaReturnTo =
    searchParams && typeof searchParams.get === "function"
      ? searchParams.get("nonMediaReturnTo")
      : searchParams?.nonMediaReturnTo;
  const returnTo =
    searchParams && typeof searchParams.get === "function"
      ? searchParams.get("returnTo")
      : searchParams?.returnTo;

  return resolveDetailBackPath({
    nonMediaReturnTo,
    returnTo,
    fallbackPath,
  });
}
