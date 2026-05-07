import { createContext, useContext } from "react";

/**
 * AppShellContext provides access to global application shell utilities and actions.
 * 
 * Context value structure:
 * - onNavigateSection(sectionId): Navigate to a different view section
 * - onLogout(): Handle user logout
 * - onRequestAddNews(): Trigger news composition UI
 * - onOpenProfile(handle): Open a user profile
 * - onSubmitGlobalSearch(query): Submit global search query
 * 
 * @example
 * const { onNavigateSection } = useAppShell();
 * onNavigateSection('home');
 */
const AppShellContext = createContext(null);

/**
 * Provides application shell context to child components.
 * 
 * @param {Object} props - Provider props
 * @param {*} props.value - Context value (shell utilities and handlers)
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} Provider wrapper
 */
export function AppShellProvider({ value, children }) {
  return <AppShellContext.Provider value={value}>{children}</AppShellContext.Provider>;
}

/**
 * Hook to access application shell utilities and actions.
 * 
 * Must be used within an AppShellProvider.
 * Throws an error if used outside the provider.
 * 
 * @returns {Object} Shell context value containing navigation and action handlers
 * @throws {Error} If used outside AppShellProvider
 */
export function useAppShell() {
  const context = useContext(AppShellContext);

  if (!context) {
    throw new Error("useAppShell must be used within AppShellProvider");
  }

  return context;
}

export default AppShellContext;
