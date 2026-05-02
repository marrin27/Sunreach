import { useCallback, useRef } from "react";

/**
 * Encapsula la hidratación segura de estado local (tabs/inputs) cuando una
 * vista recibe valores iniciales desde estado global.
 */
export function useQueryHydration({
  entityId,
  restoredQuery = null,
} = {}) {
  const initialStateAppliedRef = useRef(false);
  const restoredQueryRef = useRef(restoredQuery || null);
  const previousEntityRef = useRef(entityId);

  const resetHydration = useCallback(
    (nextQuery = restoredQuery) => {
      initialStateAppliedRef.current = false;
      restoredQueryRef.current = nextQuery || null;
    },
    [restoredQuery]
  );

  const hydrateOncePerEntity = useCallback(
    (hydrate) => {
      if (previousEntityRef.current !== entityId) {
        previousEntityRef.current = entityId;
        resetHydration(restoredQuery);
      }

      if (initialStateAppliedRef.current) {
        return false;
      }

      hydrate?.();
      initialStateAppliedRef.current = true;
      return true;
    },
    [entityId, resetHydration, restoredQuery]
  );

  const shouldSkipSubmittedReset = useCallback((submittedQuery) => {
    if (
      !initialStateAppliedRef.current
      && restoredQueryRef.current === submittedQuery
    ) {
      initialStateAppliedRef.current = true;
      restoredQueryRef.current = null;
      return true;
    }

    return false;
  }, []);

  return {
    initialStateAppliedRef,
    restoredQueryRef,
    hydrateOncePerEntity,
    shouldSkipSubmittedReset,
    resetHydration,
  };
}

export default useQueryHydration;
