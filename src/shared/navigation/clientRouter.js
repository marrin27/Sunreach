import { useCallback, useMemo } from "react";

function readClientLocation() {
  if (typeof window === "undefined") {
    return { pathname: "/", search: "", state: null };
  }

  return {
    pathname: window.location.pathname ?? "/",
    search: window.location.search ?? "",
    state: window.history.state ?? null,
  };
}

export function useClientLocation() {
  return useMemo(() => readClientLocation(), []);
}

export function useClientNavigate() {
  return useCallback((target, options = {}) => {
    if (typeof window === "undefined") return;

    if (typeof target === "number") {
      window.history.go(target);
      return;
    }

    const normalizedTarget = String(target ?? "").trim();
    if (!normalizedTarget) return;

    if (options?.replace) {
      window.location.replace(normalizedTarget);
      return;
    }

    window.location.assign(normalizedTarget);
  }, []);
}
