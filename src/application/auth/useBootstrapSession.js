import { useEffect, useState } from "react";
import { bootstrapClientAuthSession } from "@/api/httpClient";

/**
 * Tries to recover the session on app startup using the refresh cookie.
 * 
 * @param {object} [params]
 * @param {Function} [params.onSuccess] It is called "silent refresh" if it works.
 * @returns {boolean} true when the bootstrap attempt has completed (with or without a session).
 */
export function useBootstrapSession({ onSuccess } = {}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    bootstrapClientAuthSession().then((success) => {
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