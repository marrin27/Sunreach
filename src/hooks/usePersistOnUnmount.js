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
  const latestDidRememberRef = useRef(Boolean(didRememberRef?.current));

  useEffect(() => {
    latestPersistRef.current = persist;
  }, [persist]);

  useEffect(() => {
    latestDidRememberRef.current = Boolean(didRememberRef?.current);
  });

  useEffect(() => {
    return () => {
      if (latestDidRememberRef.current) {
        return;
      }

      latestPersistRef.current?.();
    };
  }, []);
}

export default usePersistOnUnmount;
