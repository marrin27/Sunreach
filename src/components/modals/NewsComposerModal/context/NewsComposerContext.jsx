import { createContext, useContext, useMemo } from "react";

const NewsComposerStateContext = createContext(null);
const NewsComposerActionsContext = createContext(null);
const NewsComposerRefsContext = createContext(null);

/**
 * Splits composer state, actions, and refs into separate contexts.
 *
 * The modal has many deeply nested parts. This provider avoids passing the full
 * controller object through every layout component while still keeping the
 * composer state local to the modal tree.
 *
 * @param {object} props
 * @param {object} props.state Mutable composer state from the controller.
 * @param {object} props.derived Derived composer flags and labels.
 * @param {object} props.actions Composer action handlers.
 * @param {object} props.refs DOM refs used by composer parts.
 * @param {object} props.data Static data passed to composer parts.
 * @param {import("react").ReactNode} props.children Modal subtree.
 * @returns {import("react").ReactElement} Context provider tree.
 */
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

/**
 * Reads composer state and derived data from the nearest provider.
 *
 * @returns {object|null} Composer state context value.
 */
export function useNewsComposerState() {
  return useContext(NewsComposerStateContext);
}

/**
 * Reads composer actions from the nearest provider.
 *
 * @returns {object|null} Composer action context value.
 */
export function useNewsComposerActions() {
  return useContext(NewsComposerActionsContext);
}

/**
 * Reads composer refs from the nearest provider.
 *
 * @returns {object|null} Composer refs context value.
 */
export function useNewsComposerRefs() {
  return useContext(NewsComposerRefsContext);
}
