import { createContext, useContext } from "react";

const ExploreSearchContext = createContext(null);

export function ExploreSearchProvider({ value, children }) {
  return (
    <ExploreSearchContext.Provider value={value}>
      {children}
    </ExploreSearchContext.Provider>
  );
}

export function useExploreSearchContext() {
  const context = useContext(ExploreSearchContext);

  if (!context) {
    throw new Error("useExploreSearchContext debe usarse dentro de ExploreSearchProvider");
  }

  return context;
}

export default ExploreSearchContext;
