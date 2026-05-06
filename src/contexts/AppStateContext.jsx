import React, { createContext, useContext } from "react";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";

/**
 * AppStateContext
 * Centraliza estado global y datos críticos de la app.
 * Objetivo: reemplazar imports directos de domain por hooks seguros.
 */
const AppStateContext = createContext(null);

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
 * useAppState
 * Hook seguro para acceder a estado global.
 * Reemplaza imports directos del usuario actual desde datos mock.
 */
export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return context;
}

export default AppStateContext;
