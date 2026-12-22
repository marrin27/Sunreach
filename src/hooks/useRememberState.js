import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * Builds and persists state snapshots with normalized payload construction.
 *
 * Combines base payload (common state) with overrides and handles persistence
 * through a provided callback. Tracks whether state was remembered via ref.
 *
 * The returned callbacks keep one identity for the whole life of the component
 * and always call the latest closures, so callers can pass inline
 * `getBasePayload` / `onRememberState` functions without invalidating every
 * memoized value built on top of `remember`.
 *
 * @param {Object} config - Configuration object
 * @param {Function} [config.rememberState] - State persistence function
 * @param {React.MutableRefObject<boolean>} [config.didRememberRef] - Ref tracking if state was saved
 * @param {Function} [config.onRememberState] - Handler called after rememberState
 * @param {Function} [config.getBasePayload] - Function returning base payload properties
 * @returns {Object} State management helpers
 */
export function useRememberState({
  rememberState,
  didRememberRef,
  onRememberState,
  getBasePayload,
} = {}) {
  const latestRef = useRef({ rememberState, onRememberState, getBasePayload });

  // Refreshed on every commit so the stable callbacks below never read stale closures.
  useLayoutEffect(() => {
    latestRef.current = { rememberState, onRememberState, getBasePayload };
  });

  const remember = useCallback(
    (overrides = {}, options = {}) => {
      const latest = latestRef.current;
      const payload = {
        ...(typeof latest.getBasePayload === "function" ? latest.getBasePayload() : {}),
        ...overrides,
      };

      if (options.markRemembered && didRememberRef) {
        didRememberRef.current = true;
      }

      return latest.rememberState?.(payload, latest.onRememberState);
    },
    [didRememberRef]
  );

  const markRemembered = useCallback(() => {
    if (!didRememberRef) {
      return;
    }
    didRememberRef.current = true;
  }, [didRememberRef]);

  return {
    remember,
    markRemembered,
  };
}

export default useRememberState;
