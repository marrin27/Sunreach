import { resolveSafeReturnPath } from "@/application/navigation/query";
import { ROUTE_PATHS } from "@/application/navigation/paths";

/**
 * Resolves the back path for feed detail and media routes.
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
 * Resolves a feed detail back path from Next search params.
 *
 * @param {Object|null} [searchParams=null] - Next route search params.
 * @param {string} [fallbackPath=ROUTE_PATHS.home] - Fallback route.
 * @returns {string} Safe back path.
 */
export function resolveDetailBackPathFromSearchParams(searchParams = null, fallbackPath = ROUTE_PATHS.home) {
  return resolveDetailBackPath({
    nonMediaReturnTo: searchParams?.nonMediaReturnTo,
    returnTo: searchParams?.returnTo,
    fallbackPath,
  });
}

/**
 * Reads the best non-media return target from search params.
 *
 * @param {Object|null} [searchParams=null] - Next route search params.
 * @returns {string|null} Non-media or generic return candidate.
 */
export function resolveNonMediaReturnTo(searchParams = null) {
  if (!searchParams || typeof searchParams !== "object") {
    return null;
  }

  return searchParams.nonMediaReturnTo ?? searchParams.returnTo ?? null;
}
