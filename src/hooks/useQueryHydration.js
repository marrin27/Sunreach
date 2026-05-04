import { useCallback, useRef } from "react";

/**
 * Manages safe hydration of local state from restored/initial query values.
 * 
 * Prevents flickering by tracking entity changes and applying hydration only once per entity.
 * Essential for tabs, filter inputs, and other local state that receives initial values from global state.
 * 
 * @param {Object} config - Configuration object
 * @param {*} config.entityId - Unique identifier for the current entity (used to detect entity changes)
 * @param {*} [config.restoredQuery=null] - Restored/initial value to hydrate from
 * @returns {Object} Hydration helpers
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
