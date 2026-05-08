import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Adapts Next navigation hooks to the app's location contract.
 *
 * @returns {Object} Current pathname, search string, and null state placeholder.
 */
export function useClientLocation() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();

  const search = useMemo(() => {
    const query = searchParams?.toString() ?? "";
    return query ? `?${query}` : "";
  }, [searchParams]);

  return useMemo(
    () => ({
      pathname,
      search,
      state: null,
    }),
    [pathname, search]
  );
}

/**
 * Adapts Next router navigation to the app's navigate callback contract.
 *
 * Supports `navigate(-1)` for back navigation and `{ replace: true }` for route
 * replacement, matching the subset used by feed/detail navigation.
 *
 * @returns {Function} Navigation callback.
 */
export function useClientNavigate() {
  const router = useRouter();

  return useCallback(
    (target, options = {}) => {
      if (typeof target === "number") {
        if (target === -1) {
          router.back();
        }
        return;
      }

      const normalizedTarget = String(target ?? "").trim();
      if (!normalizedTarget) return;

      if (options?.replace) {
        router.replace(normalizedTarget);
        return;
      }

      router.push(normalizedTarget);
    },
    [router]
  );
}
