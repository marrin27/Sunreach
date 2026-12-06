import { useEffect, useRef } from "react";

/**
 * Persists state snapshot on component unmount if not already saved.
 * 
 * Useful for auto-saving state before navigation without creating duplicates.
 * Checks didRememberRef to avoid double persistence if already saved.
 * 
 * @param {Object} config - Configuration object
 * @param {React.MutableRefObject<boolean>} [config.didRememberRef] - Ref indicating if state was already saved
 * @param {Function} [config.persist] - Persistence function to call on unmount
 * @returns {void}
 */
export function usePersistOnUnmount({ didRememberRef, persist } = {}) {
  const latestPersistRef = useRef(persist);

  useEffect(() => {
    latestPersistRef.current = persist;
  }, [persist]);

  useEffect(() => {
    const didRemember = didRememberRef?.current;

    return () => {
      if (didRemember) {
        return;
      }

      latestPersistRef.current?.();
    };
  }, [didRememberRef]);
}

export default usePersistOnUnmount;
