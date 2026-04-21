import { useCallback, useSyncExternalStore } from "react";
import { logFeedDebug } from "./feedDebug";

const CLIENT_LOCATION_EVENT = "app:client-location-change";
const HISTORY_PATCH_FLAG = "__appClientRouterHistoryPatched__";
const SERVER_LOCATION_SNAPSHOT = { pathname: "/", search: "", state: null };
let cachedClientSnapshot = null;
let isLocationEventQueued = false;
const scheduleNavigation = (callback) => {
  setTimeout(callback, 0);
};
const logClientRouterDebug = (step, payload) => {
  logFeedDebug("client-router", step, payload);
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

  logClientRouterDebug("emit:queue", {
    pathname: window.location.pathname ?? "/",
    search: window.location.search ?? "",
    historyLength: window.history.length ?? null,
  });
  isLocationEventQueued = true;
  setTimeout(() => {
    isLocationEventQueued = false;
    logClientRouterDebug("emit:dispatch", {
      pathname: window.location.pathname ?? "/",
      search: window.location.search ?? "",
      historyLength: window.history.length ?? null,
    });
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
      logClientRouterDebug("history:before", {
        methodName,
        args,
        pathname: window.location.pathname ?? "/",
        search: window.location.search ?? "",
        historyLength: window.history.length ?? null,
      });
      const result = originalMethod.apply(this, args);
      logClientRouterDebug("history:after", {
        methodName,
        args,
        pathname: window.location.pathname ?? "/",
        search: window.location.search ?? "",
        historyLength: window.history.length ?? null,
      });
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
  const handleStoreChange = (event) => {
    logClientRouterDebug("subscribe:event", {
      type: event?.type ?? "unknown",
      pathname: window.location.pathname ?? "/",
      search: window.location.search ?? "",
      historyState: window.history.state ?? null,
      historyLength: window.history.length ?? null,
    });
    onStoreChange();
  };
  window.addEventListener("popstate", handleStoreChange);
  window.addEventListener("hashchange", handleStoreChange);
  window.addEventListener(CLIENT_LOCATION_EVENT, handleStoreChange);

  return () => {
    window.removeEventListener("popstate", handleStoreChange);
    window.removeEventListener("hashchange", handleStoreChange);
    window.removeEventListener(CLIENT_LOCATION_EVENT, handleStoreChange);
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
  logClientRouterDebug("snapshot:update", cachedClientSnapshot);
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
    logClientRouterDebug("navigate:request", {
      target: normalizedTarget,
      isSameOrigin,
      replace: Boolean(options?.replace),
      relativeTarget,
      nextState,
      pathname: window.location.pathname ?? "/",
      search: window.location.search ?? "",
      historyLength: window.history.length ?? null,
    });

    if (isSameOrigin) {
      scheduleNavigation(() => {
        patchHistoryEvents();
        logClientRouterDebug("navigate:scheduled", {
          target: relativeTarget,
          replace: Boolean(options?.replace),
          nextState,
          pathname: window.location.pathname ?? "/",
          search: window.location.search ?? "",
          historyLength: window.history.length ?? null,
        });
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
