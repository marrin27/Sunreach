import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ViewStateContext = createContext(null);

export function ViewStateProvider({ children }) {
  const [viewStateRegistry, setViewStateRegistry] = useState({});

  const rememberViewState = useCallback((viewId, snapshot) => {
    if (!viewId || !snapshot) {
      return;
    }

    setViewStateRegistry((previous) => {
      const previousState = previous[viewId] ?? {};
      const nextState = { ...previousState, ...snapshot };
      const hasChanged =
        Object.keys(nextState).length !== Object.keys(previousState).length ||
        Object.entries(nextState).some(([key, value]) => previousState[key] !== value);

      if (!hasChanged) {
        return previous;
      }

      return {
        ...previous,
        [viewId]: nextState,
      };
    });
  }, []);

  const getViewState = useCallback(
    (viewId, fallback = {}) => {
      return viewStateRegistry[viewId] ?? fallback;
    },
    [viewStateRegistry]
  );

  const resetViewStateRegistry = useCallback(() => {
    setViewStateRegistry({});
  }, []);

  const value = useMemo(
    () => ({
      rememberViewState,
      getViewState,
      resetViewStateRegistry,
    }),
    [getViewState, rememberViewState, resetViewStateRegistry]
  );

  return (
    <ViewStateContext.Provider value={value}>{children}</ViewStateContext.Provider>
  );
}

export function useViewStateRegistry() {
  const context = useContext(ViewStateContext);

  if (!context) {
    throw new Error("useViewStateRegistry debe usarse dentro de ViewStateProvider");
  }

  return context;
}

export default ViewStateContext;
