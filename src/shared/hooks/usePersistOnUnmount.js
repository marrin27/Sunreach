import { useEffect, useRef } from "react";

/**
 * Persiste un snapshot al desmontar el componente solo cuando aún no se marcó
 * `didRememberRef.current`.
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
