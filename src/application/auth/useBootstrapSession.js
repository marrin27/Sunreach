import { useEffect, useState, useRef } from "react";
import { HttpRequestError, bootstrapClientAuthSession } from "@/api/httpClient";
import { fetchAuthenticatedUser } from "@/application/auth/authApi";
import { persistClientAuthUser, clearClientAuthSession } from "@/application/auth/authSession";

let refreshPromise = null;

const BOOTSTRAP_RESULT = {
  authenticated: "authenticated",
  anonymous: "anonymous",
  unreachable: "unreachable",
};

/**
 * Tells "the server answered and refused" (no session) apart from "the server
 * could not be reached" (network error, timeout or a 5xx answer).
 *
 * @param {unknown} error Error thrown by a bootstrap request.
 * @returns {boolean} Whether the backend looks unreachable.
 */
function isBackendUnreachable(error) {
  if (!(error instanceof HttpRequestError)) {
    return true;
  }

  return error.status === 0 || error.status >= 500;
}

/**
 * Tries to recover the session on app startup using the refresh cookie.
 *
 * A successful refresh only yields a new access token - it never includes the
 * user snapshot. This hook fetches `/auth/me` right after so `readClientAuthUser()`
 * is populated before any protected UI (like "my profile" navigation) relies on it.
 *
 * Bootstrap is deduped via a module-level `refreshPromise` so React StrictMode
 * double-mounting does not trigger duplicate `/auth/refresh` + `/auth/me` calls.
 *
 * @param {object} [params]
 * @param {Function} [params.onSuccess] Called once the session (token + user) is restored.
 * @param {Function} [params.onUnreachable] Called when the backend could not be reached,
 * so the app can show a connection error instead of a login screen or a blank page.
 * @returns {boolean} true when the bootstrap attempt has completed (with or without a session).
 */
export function useBootstrapSession({ onSuccess, onUnreachable } = {}) {
  const [ready, setReady] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          await bootstrapClientAuthSession();
        } catch (error) {
          clearClientAuthSession();
          return isBackendUnreachable(error)
            ? BOOTSTRAP_RESULT.unreachable
            : BOOTSTRAP_RESULT.anonymous;
        }

        try {
          const user = await fetchAuthenticatedUser();
          persistClientAuthUser(user);
          return BOOTSTRAP_RESULT.authenticated;
        } catch (error) {
          clearClientAuthSession();
          return isBackendUnreachable(error)
            ? BOOTSTRAP_RESULT.unreachable
            : BOOTSTRAP_RESULT.anonymous;
        }
      })().finally(() => {
        if (mountedRef.current) {
          refreshPromise = null;
        }
      });
    }

    refreshPromise.then((result) => {
      if (!mountedRef.current) return;
      if (result === BOOTSTRAP_RESULT.authenticated) onSuccess?.();
      if (result === BOOTSTRAP_RESULT.unreachable) onUnreachable?.();
      setReady(true);
    }).catch(() => {
      if (!mountedRef.current) return;
      clearClientAuthSession();
      setReady(true);
    });

    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ready;
}
 