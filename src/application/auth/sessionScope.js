/**
 * Registry of per-user state that must not survive a session change.
 *
 * Some state lives outside React (module-level caches, in-memory stores) and
 * some lives in providers mounted above the router. None of it is keyed by
 * user, so after a logout or a switch to another account it would keep showing
 * the previous user's data. Each owner registers a reset callback here and the
 * auth session runs them all whenever the session ends or the user changes.
 */
const sessionResetters = new Set();

/**
 * Registers a callback that drops per-user state.
 *
 * @param {Function} resetState Callback that clears the owner's user-bound state.
 * @returns {Function} Unregister callback.
 */
export function registerSessionReset(resetState) {
  if (typeof resetState !== "function") return () => {};
  sessionResetters.add(resetState);
  return () => {
    sessionResetters.delete(resetState);
  };
}

/**
 * Runs every registered reset callback, isolating failures from each other.
 *
 * @returns {void}
 */
export function runSessionResets() {
  sessionResetters.forEach((resetState) => {
    try {
      resetState();
    } catch {
      // One failing reset must not leave the others (and the session) stale.
    }
  });
}
