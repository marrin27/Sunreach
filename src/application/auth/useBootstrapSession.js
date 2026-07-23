import { useEffect, useState } from "react";
import { bootstrapClientAuthSession } from "@/api/httpClient";
import { fetchAuthenticatedUser } from "@/application/auth/authApi";
import { persistClientAuthUser, clearClientAuthSession } from "@/application/auth/authSession";

/**
 * Tries to recover the session on app startup using the refresh cookie.
 *
 * A successful refresh only yields a new access token — it never includes the
 * user snapshot. This hook fetches `/auth/me` right after so `readClientAuthUser()`
 * is populated before any protected UI (like "my profile" navigation) relies on it.
 *
 * @param {object} [params]
 * @param {Function} [params.onSuccess] Called once the session (token + user) is restored.
 * @returns {boolean} true when the bootstrap attempt has completed (with or without a session).
 */
export function useBootstrapSession({ onSuccess } = {}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const hasValidToken = await bootstrapClientAuthSession();
      if (!hasValidToken || cancelled) return false;

      try {
        const user = await fetchAuthenticatedUser();
        if (cancelled) return false;
        persistClientAuthUser(user);
        return true;
      } catch {
        if (!cancelled) clearClientAuthSession();
        return false;
      }
    }

    bootstrap().then((success) => {
      if (cancelled) return;
      if (success) onSuccess?.();
      setReady(true);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ready;
}