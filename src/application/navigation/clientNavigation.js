import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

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
 * replacement, matching the subset used by feed/detail navigation.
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

      navigate(normalizedTarget, { replace: Boolean(options?.replace) });
    },
    [navigate]
  );
}
