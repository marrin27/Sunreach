import React, { createContext, useContext } from "react";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";

/**
 * AppStateContext
 * Centralizes global state and critical app data.
 * Goal: replace direct domain imports with safe hooks.
 */
const AppStateContext = createContext(null);

/**
 * AppStateProvider component.
 *
 * Provides global app state to the component tree.
 *
 * @param {Object} props - Component props.
 * @param {import("react").ReactNode} props.children - Child components.
 * @returns {import("react").ReactElement} The provider.
 */
export function AppStateProvider({ children }) {
  const value = {
    currentProfileHandle: CURRENT_PROFILE_HANDLE,
  };

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

/**
 * useAppState hook.
 *
 * Safe hook to access global state.
 * Replaces direct imports of current user from mock data.
 *
 * @returns {Object} Global app state.
 * @throws {Error} If used outside AppStateProvider.
 */
export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return context;
}

export default AppStateContext;
