import { createContext, useContext } from "react";

/**
 * ExploreSearchContext manages search state within the Explore interface.
 * 
 * Provides:
 * - Current search query
 * - Search results
 * - Search filters and parameters
 * - Search submission handlers
 * 
 * @example
 * const { query, results, onSearch } = useExploreSearchContext();
 */
const ExploreSearchContext = createContext(null);

/**
 * Provides explore search context to child components.
 * 
 * @param {Object} props - Provider props
 * @param {*} props.value - Context value (search state and handlers)
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} Provider wrapper
 */
export function ExploreSearchProvider({ value, children }) {
  return (
    <ExploreSearchContext.Provider value={value}>
      {children}
    </ExploreSearchContext.Provider>
  );
}

/**
 * Hook to access explore search context.
 * 
 * Must be used within an ExploreSearchProvider.
 * 
 * @returns {Object} Search context value containing query, results, and handlers
 * @throws {Error} If used outside ExploreSearchProvider
 */
export function useExploreSearchContext() {
  const context = useContext(ExploreSearchContext);

  if (!context) {
    throw new Error("useExploreSearchContext must be used within ExploreSearchProvider");
  }

  return context;
}

export default ExploreSearchContext;
