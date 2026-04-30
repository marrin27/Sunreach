import { createContext, useContext } from "react";

const ViewStateScopeContext = createContext(null);

export function ViewStateScopeProvider({ value, children }) {
  return (
    <ViewStateScopeContext.Provider value={value}>
      {children}
    </ViewStateScopeContext.Provider>
  );
}

export function useViewStateScope() {
  return useContext(ViewStateScopeContext);
}

export default ViewStateScopeContext;
