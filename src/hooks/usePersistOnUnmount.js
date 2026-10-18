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
    return () => {
      // Read didRememberRef.current directly: refs are safe to read in cleanup
      // because cleanup runs in the same tick as unmount, before the ref is
      // released. A derived snapshot ref would miss writes that happened
      // without an intervening render (e.g. a handler marks remembered and
      // navigates away synchronously), causing double persistence.
      if (didRememberRef?.current) {
        return;
      }

      latestPersistRef.current?.();
    };
  }, [didRememberRef, persist]);
}

export default usePersistOnUnmount;
