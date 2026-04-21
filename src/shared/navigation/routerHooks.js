"use client";

import { useCallback, useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams, useParams as useNextParams } from "next/navigation";
import Link from "next/link";

function readRouteState() {
  if (typeof window === "undefined") return null;
  return window.history?.state?.__appState ?? null;
}

function writeRouteState(state) {
  if (typeof window === "undefined") return;
  const current = window.history.state ?? {};
  window.history.replaceState({ ...current, __appState: state ?? null }, "");
}

export function useLocation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString();

  return useMemo(() => ({
    pathname: pathname || "/",
    search: search ? `?${search}` : "",
    state: readRouteState(),
  }), [pathname, search]);
}

export function useNavigate() {
  const router = useRouter();

  return useCallback((to, options = {}) => {
    if (typeof to === "number") {
      if (to < 0) {
        router.back();
      } else {
        router.forward();
      }
      return;
    }

    if (!to) return;
    const method = options?.replace ? "replace" : "push";
    router[method](to);
    if (Object.prototype.hasOwnProperty.call(options, "state")) {
      requestAnimationFrame(() => writeRouteState(options.state));
    }
  }, [router]);
}

export function useParams() {
  return useNextParams();
}

export function Navigate({ to, replace = false, state = null }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace, state });
  }, [navigate, replace, state, to]);
  return null;
}

export { Link };
