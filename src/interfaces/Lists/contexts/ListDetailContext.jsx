import { createContext, useContext } from "react";

const ListDetailContext = createContext(null);

/**
 * Provides the list detail integration contract to detail parts.
 *
 * The detail shell coordinates post detail navigation, add/remove actions, and
 * selected news state. Context keeps those cross-cutting actions available to
 * nested parts without introducing long prop chains through layout wrappers.
 *
 * @param {object} props
 * @param {object} props.value List detail state and actions.
 * @param {import("react").ReactNode} props.children Detail subtree.
 * @returns {JSX.Element}
 */
export function ListDetailProvider({ value, children }) {
  return (
    <ListDetailContext.Provider value={value}>
      {children}
    </ListDetailContext.Provider>
  );
}

/**
 * Reads the list detail integration contract.
 *
 * @throws {Error} When called outside `ListDetailProvider`.
 * @returns {object} List detail state and actions.
 */
export function useListDetailContext() {
  const context = useContext(ListDetailContext);

  if (!context) {
    throw new Error("useListDetailContext must be used within ListDetailProvider");
  }

  return context;
}

export default ListDetailContext;
