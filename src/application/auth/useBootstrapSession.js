import { useEffect, useState, useRef } from "react";
import { bootstrapClientAuthSession } from "@/api/httpClient";
import { fetchAuthenticatedUser } from "@/application/auth/authApi";
import { persistClientAuthUser, clearClientAuthSession } from "@/application/auth/authSession";

let refreshPromise = null;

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
 * @returns {boolean} true when the bootstrap attempt has completed (with or without a session).
 */
export function useBootstrapSession({ onSuccess } = {}) {
  const [ready, setReady] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const hasValidToken = await bootstrapClientAuthSession();
          if (!hasValidToken) return false;

          try {
            const user = await fetchAuthenticatedUser();
            persistClientAuthUser(user);
            return true;
          } catch {
            clearClientAuthSession();
            return false;
          }
        } catch {
          clearClientAuthSession();
          return false;
        } finally {
          if (mountedRef.current) {
            refreshPromise = null;
          }
        }
      })();
    }

    refreshPromise.then((success) => {
      if (!mountedRef.current) return;
      if (success) onSuccess?.();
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