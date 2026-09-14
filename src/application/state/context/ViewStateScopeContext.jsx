import { createContext, useContext } from "react";

/**
 * ViewStateScopeContext manages view-specific state that persists across navigation.
 * 
 * Provides hydration and restoration of:
 * - Active tab state
 * - Selected detail items (news, comments, etc.)
 * - Scroll position
 * - Conversation mode (comments vs contribution)
 * - Route-specific parameters and handlers
 * 
 * @example
 * const { initialActiveTab, onRememberState } = useViewStateScope();
 */
const ViewStateScopeContext = createContext(null);

/**
 * Provides view state scope context to child components.
 * 
 * Used by view controllers to hydrate and manage view-specific state.
 * 
 * @param {Object} props - Provider props
 * @param {*} props.value - Context value (view state, handlers, restoration data)
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} Provider wrapper
 */
export function ViewStateScopeProvider({ value, children }) {
  return (
    <ViewStateScopeContext.Provider value={value}>
      {children}
    </ViewStateScopeContext.Provider>
  );
}

/**
 * Hook to access view state scope.
 * 
 * Returns null if used outside ViewStateScopeProvider.
 * 
 * @returns {Object|null} View state scope containing hydration data and handlers
 */
export function useViewStateScope() {
  return useContext(ViewStateScopeContext);
}

export default ViewStateScopeContext;
