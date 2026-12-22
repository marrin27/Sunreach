import { createContext, useContext } from "react";

const SidebarActionsContext = createContext(null);

/**
 * Provides sidebar actions with parent-context fallback.
 *
 * Passing `null` keeps the inherited value, which lets nested route shells avoid
 * replacing sidebar behavior unless they have a concrete override.
 *
 * @param {object} props
 * @param {object|null} [props.value=null] Sidebar action overrides.
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Sidebar actions provider.
 */
export function SidebarActionsProvider({ value = null, children }) {
  const parentValue = useContext(SidebarActionsContext);
  const resolvedValue = value ?? parentValue ?? null;

  return (
    <SidebarActionsContext.Provider value={resolvedValue}>
      {children}
    </SidebarActionsContext.Provider>
  );
}

/**
 * Reads sidebar action handlers from the nearest provider.
 *
 * @returns {object|null} Sidebar action context value.
 */
export function useSidebarActions() {
  return useContext(SidebarActionsContext);
}

export default SidebarActionsContext;
