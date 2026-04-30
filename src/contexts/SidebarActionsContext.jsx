import { createContext, useContext } from "react";

const SidebarActionsContext = createContext(null);

export function SidebarActionsProvider({ value = null, children }) {
  const parentValue = useContext(SidebarActionsContext);
  const resolvedValue = value ?? parentValue ?? null;

  return (
    <SidebarActionsContext.Provider value={resolvedValue}>
      {children}
    </SidebarActionsContext.Provider>
  );
}

export function useSidebarActions() {
  return useContext(SidebarActionsContext);
}

export default SidebarActionsContext;
