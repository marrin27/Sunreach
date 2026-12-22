import { createContext, useContext } from "react";

const ForumEditorModalContext = createContext(null);

/**
 * Shares the forum editor modal controller with field components.
 *
 * The modal is split into small parts, but banner, rules, and form state remain
 * owned by the parent editor hook. This provider avoids prop chains through
 * presentational wrappers while keeping the state local to the modal subtree.
 *
 * @param {object} props
 * @param {object} props.value Modal state slices grouped by responsibility.
 * @param {import("react").ReactNode} props.children Field components.
 * @returns {JSX.Element}
 */
export function ForumEditorModalProvider({ value, children }) {
  return <ForumEditorModalContext.Provider value={value}>{children}</ForumEditorModalContext.Provider>;
}

/**
 * Reads the complete forum editor context.
 *
 * @throws {Error} When called outside `ForumEditorModalProvider`.
 * @returns {object} Full modal state grouped into banner, rules, and form slices.
 */
function useForumEditorModalContext() {
  const context = useContext(ForumEditorModalContext);

  if (!context) {
    throw new Error("useForumEditorModalContext must be used within ForumEditorModalProvider");
  }

  return context;
}

/**
 * Returns banner upload/crop state for the banner field.
 *
 * @returns {object} Banner draft and file input handlers.
 */
export function useForumEditorBannerState() {
  return useForumEditorModalContext().bannerState;
}

/**
 * Returns rule-list state for adding, editing, and removing forum rules.
 *
 * @returns {object} Rule values and mutation handlers.
 */
export function useForumEditorRulesState() {
  return useForumEditorModalContext().rulesState;
}

/**
 * Returns scalar form state for the forum editor.
 *
 * @returns {object} Name, description, topic, privacy, and submit state.
 */
export function useForumEditorFormState() {
  return useForumEditorModalContext().formState;
}
