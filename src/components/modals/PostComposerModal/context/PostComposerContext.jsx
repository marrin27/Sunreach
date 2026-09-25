import { createContext, useContext, useMemo } from "react";

const FeedComposerStateContext = createContext(null);
const FeedComposerActionsContext = createContext(null);
const FeedComposerRefsContext = createContext(null);

/**
 * Splits composer state, actions, and refs into separate contexts.
 *
 * The modal has many deeply nested parts. This provider avoids passing the full
 * controller object through everand theyout component while still keeping the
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
export function FeedComposerProvider({ state, derived, actions, refs, data, children }) {
  const stateValue = useMemo(() => ({ state, derived, data }), [state, derived, data]);

  return (
    <FeedComposerStateContext.Provider value={stateValue}>
      <FeedComposerActionsContext.Provider value={actions}>
        <FeedComposerRefsContext.Provider value={refs}>{children}</FeedComposerRefsContext.Provider>
      </FeedComposerActionsContext.Provider>
    </FeedComposerStateContext.Provider>
  );
}

/**
 * Reads composer state and derived data from the nearest provider.
 *
 * @returns {object|null} Composer state context value.
 */
export function useFeedComposerState() {
  return useContext(FeedComposerStateContext);
}

/**
 * Reads composer actions from the nearest provider.
 *
 * @returns {object|null} Composer action context value.
 */
export function useFeedComposerActions() {
  return useContext(FeedComposerActionsContext);
}

/**
 * Reads composer refs from the nearest provider.
 *
 * @returns {object|null} Composer refs context value.
 */
export function useFeedComposerRefs() {
  return useContext(FeedComposerRefsContext);
}
