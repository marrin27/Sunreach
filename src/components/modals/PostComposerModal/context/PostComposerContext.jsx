import { createContext, useContext, useMemo } from "react";

const PostComposerStateContext = createContext(null);
const PostComposerActionsContext = createContext(null);
const PostComposerRefsContext = createContext(null);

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
export function PostComposerProvider({ state, derived, actions, refs, data, children }) {
  const stateValue = useMemo(() => ({ state, derived, data }), [state, derived, data]);

  return (
    <PostComposerStateContext.Provider value={stateValue}>
      <PostComposerActionsContext.Provider value={actions}>
        <PostComposerRefsContext.Provider value={refs}>{children}</PostComposerRefsContext.Provider>
      </PostComposerActionsContext.Provider>
    </PostComposerStateContext.Provider>
  );
}

/**
 * Reads composer state and derived data from the nearest provider.
 *
 * @returns {object|null} Composer state context value.
 */
export function usePostComposerState() {
  return useContext(PostComposerStateContext);
}

/**
 * Reads composer actions from the nearest provider.
 *
 * @returns {object|null} Composer action context value.
 */
export function usePostComposerActions() {
  return useContext(PostComposerActionsContext);
}

/**
 * Reads composer refs from the nearest provider.
 *
 * @returns {object|null} Composer refs context value.
 */
export function usePostComposerRefs() {
  return useContext(PostComposerRefsContext);
}
