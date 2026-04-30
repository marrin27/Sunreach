import { useCallback } from "react";

/**
 * Normaliza la construcción de snapshots + persistencia vía onRememberState.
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
