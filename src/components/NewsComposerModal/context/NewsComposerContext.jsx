import { createContext, useContext, useMemo } from "react";

const NewsComposerStateContext = createContext(null);
const NewsComposerActionsContext = createContext(null);
const NewsComposerRefsContext = createContext(null);

export function NewsComposerProvider({ state, derived, actions, refs, data, children }) {
  const stateValue = useMemo(() => ({ state, derived, data }), [state, derived, data]);

  return (
    <NewsComposerStateContext.Provider value={stateValue}>
      <NewsComposerActionsContext.Provider value={actions}>
        <NewsComposerRefsContext.Provider value={refs}>{children}</NewsComposerRefsContext.Provider>
      </NewsComposerActionsContext.Provider>
    </NewsComposerStateContext.Provider>
  );
}

export function useNewsComposerState() {
  return useContext(NewsComposerStateContext);
}

export function useNewsComposerActions() {
  return useContext(NewsComposerActionsContext);
}

export function useNewsComposerRefs() {
  return useContext(NewsComposerRefsContext);
}
