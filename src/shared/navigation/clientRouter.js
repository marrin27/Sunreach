import { useCallback, useSyncExternalStore } from "react";

const CLIENT_LOCATION_EVENT = "app:client-location-change";
const HISTORY_PATCH_FLAG = "__appClientRouterHistoryPatched__";
const SERVER_LOCATION_SNAPSHOT = { pathname: "/", search: "", state: null };
let cachedClientSnapshot = null;
let isLocationEventQueued = false;
const scheduleNavigation = (callback) => {
  setTimeout(callback, 0);
};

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

function emitClientLocationChange() {
  if (typeof window === "undefined") return;
  if (isLocationEventQueued) return;

  isLocationEventQueued = true;
  setTimeout(() => {
    isLocationEventQueued = false;
    window.dispatchEvent(new Event(CLIENT_LOCATION_EVENT));
  }, 0);
}

function patchHistoryEvents() {
  if (typeof window === "undefined") return;
  if (window[HISTORY_PATCH_FLAG]) return;

  const wrapMethod = (methodName) => {
    const originalMethod = window.history[methodName];
    if (typeof originalMethod !== "function") return;

    window.history[methodName] = function patchedHistoryMethod(...args) {
      const result = originalMethod.apply(this, args);
      emitClientLocationChange();
      return result;
    };
  };

  wrapMethod("pushState");
  wrapMethod("replaceState");
  window[HISTORY_PATCH_FLAG] = true;
}

function subscribeToClientLocation(onStoreChange) {
  if (typeof window === "undefined") {
    return () => {};
  }

  patchHistoryEvents();
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("hashchange", onStoreChange);
  window.addEventListener(CLIENT_LOCATION_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("hashchange", onStoreChange);
    window.removeEventListener(CLIENT_LOCATION_EVENT, onStoreChange);
  };
}

function getClientLocationSnapshot() {
  const nextSnapshot = readClientLocation();

  if (
    cachedClientSnapshot &&
    cachedClientSnapshot.pathname === nextSnapshot.pathname &&
    cachedClientSnapshot.search === nextSnapshot.search &&
    cachedClientSnapshot.state === nextSnapshot.state
  ) {
    return cachedClientSnapshot;
  }

  cachedClientSnapshot = nextSnapshot;
  return cachedClientSnapshot;
}

function getServerLocationSnapshot() {
  return SERVER_LOCATION_SNAPSHOT;
}

export function useClientLocation() {
  return useSyncExternalStore(
    subscribeToClientLocation,
    getClientLocationSnapshot,
    getServerLocationSnapshot
  );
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

    const resolvedUrl = new URL(normalizedTarget, window.location.href);
    const isSameOrigin = resolvedUrl.origin === window.location.origin;
    const relativeTarget = `${resolvedUrl.pathname}${resolvedUrl.search}${resolvedUrl.hash}`;
    const nextState = options?.state ?? window.history.state ?? null;

    if (isSameOrigin) {
      scheduleNavigation(() => {
        patchHistoryEvents();
        if (options?.replace) {
          window.history.replaceState(nextState, "", relativeTarget);
          return;
        }

        window.history.pushState(nextState, "", relativeTarget);
      });
      return;
    }

    if (options?.replace) {
      window.location.replace(resolvedUrl.toString());
      return;
    }

    window.location.assign(resolvedUrl.toString());
  }, []);
}
