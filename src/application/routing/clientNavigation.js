import { useCallback, useMemo } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

/**
 * Adapts browser navigation hooks to the app's location contract.
 *
 * @returns {Object} Current pathname, search string, and null state placeholder.
 */
export function useClientLocation() {
  const location = useLocation();

  return useMemo(
    () => ({
      pathname: location.pathname || "/",
      search: location.search || "",
      state: location.state ?? null,
    }),
    [location.pathname, location.search, location.state]
  );
}

/**
 * Adapts React Router navigation to the app's navigate callback contract.
 *
 * Supports `navigate(-1)` for back navigation and `{ replace: true }` for route
 * replacement, matching the subset used by post/detail navigation.
 *
 * @returns {Function} Navigation callback.
 */
export function useClientNavigate() {
  const navigate = useNavigate();

  return useCallback(
    (target, options = {}) => {
      if (typeof target === "number") {
        navigate(target);
        return;
      }

      const normalizedTarget = String(target ?? "").trim();
      if (!normalizedTarget) return;

      const navigateOptions = { replace: Boolean(options?.replace) };
      if (options?.state !== undefined) {
        navigateOptions.state = options.state;
      }

      navigate(normalizedTarget, navigateOptions);
    },
    [navigate]
  );
}

/**
 * Adapts React Router's dynamic route params to the app's navigation contract.
 *
 * @returns {Object} Route params keyed by segment name (e.g. { ownerSlug, postType, publicId }).
 */
export function useClientParams() {
  return useParams();
}

/**
 * Adapts React Router's URL search params to the app's navigation contract.
 *
 * Returns the underlying URLSearchParams instance (get/has/entries), matching
 * what post route consumers already read it as.
 *
 * @returns {URLSearchParams} Current URL search params.
 */
export function useClientSearchParams() {
  const [searchParams] = useSearchParams();
  return searchParams;
}