import { createContext, useContext } from "react";

const AddNewsToListContext = createContext(null);

/**
 * Provides the Add News to List modal contract to nested modal parts.
 *
 * The modal needs selected news, conversation mode, list targets, and submit
 * handlers in several branches. Keeping that contract in context prevents the
 * modal shell from forwarding handlers it does not use directly.
 *
 * @param {object} props
 * @param {object} props.value Modal state and actions.
 * @param {import("react").ReactNode} props.children Modal subtree.
 * @returns {JSX.Element}
 */
export function AddNewsToListProvider({ value, children }) {
  return (
    <AddNewsToListContext.Provider value={value}>
      {children}
    </AddNewsToListContext.Provider>
  );
}

/**
 * Reads the Add News to List modal contract.
 *
 * @throws {Error} When called outside `AddNewsToListProvider`.
 * @returns {object} Modal state and actions.
 */
export function useAddNewsToListContext() {
  const context = useContext(AddNewsToListContext);

  if (!context) {
    throw new Error("useAddNewsToListContext must be used within AddNewsToListProvider");
  }

  return context;
}

export default AddNewsToListContext;
