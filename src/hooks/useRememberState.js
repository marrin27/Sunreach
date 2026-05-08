import { useCallback } from "react";

/**
 * Builds and persists state snapshots with normalized payload construction.
 * 
 * Combines base payload (common state) with overrides and handles persistence
 * through a provided callback. Tracks whether state was remembered via ref.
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
  const remember = useCallback(
    (overrides = {}, options = {}) => {
      const payload = {
        ...(typeof getBasePayload === "function" ? getBasePayload() : {}),
        ...overrides,
      };

      if (options.markRemembered && didRememberRef) {
        didRememberRef.current = true;
      }

      return rememberState?.(payload, onRememberState);
    },
    [didRememberRef, getBasePayload, onRememberState, rememberState]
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
