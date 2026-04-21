/**
 * @file Feature local de app para ComposerProvider.
 */
import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ComposerContext = createContext(null);

export default function ComposerProvider({ children }) {
  const [composerState, setComposerState] = useState({ isOpen: false, presetNews: null });

  const openComposer = useCallback((payload = {}) => {
    setComposerState({
      isOpen: true,
      presetNews: payload.presetNews ?? null,
      forumContext: payload.forumContext ?? null,
      availableForums: payload.availableForums ?? [],
    });
  }, []);

  const closeComposer = useCallback(() => {
    setComposerState({ isOpen: false, presetNews: null, forumContext: null, availableForums: [] });
  }, []);

  const value = useMemo(() => ({ composerState, openComposer, closeComposer }), [closeComposer, composerState, openComposer]);

  return <ComposerContext.Provider value={value}>{children}</ComposerContext.Provider>;
}

export function useComposerContext() {
  const context = useContext(ComposerContext);
  if (!context) throw new Error("useComposerContext debe usarse dentro de ComposerProvider");
  return context;
}
