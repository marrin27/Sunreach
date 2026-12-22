import { createContext, useContext } from "react";

const ForumDetailContext = createContext(null);

/**
 * Provides forum detail callbacks and route selection state to nested forum
 * detail parts without threading every handler through the page shell.
 *
 * @param {object} props
 * @param {object} props.value Forum detail integration contract.
 * @param {import("react").ReactNode} props.children Nested detail UI.
 * @returns {JSX.Element}
 */
export function ForumDetailProvider({ value, children }) {
  return (
    <ForumDetailContext.Provider value={value}>
      {children}
    </ForumDetailContext.Provider>
  );
}

/**
 * Reads the forum detail integration contract.
 *
 * @throws {Error} When called outside `ForumDetailProvider`.
 * @returns {object} Forum detail callbacks and selected route state.
 */
export function useForumDetailContext() {
  const context = useContext(ForumDetailContext);

  if (!context) {
    throw new Error("useForumDetailContext must be used within ForumDetailProvider");
  }

  return context;
}

export default ForumDetailContext;
