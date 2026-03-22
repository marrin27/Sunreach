/**
 * @file Estado y persistencia de vista para la aplicación: uiStore.
 */
import { createContext, useContext, useMemo, useState } from "react";

const UiStoreContext = createContext(null);

export function UiStoreProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );

  const value = useMemo(
    () => ({ isAuthenticated, setIsAuthenticated }),
    [isAuthenticated]
  );

  return <UiStoreContext.Provider value={value}>{children}</UiStoreContext.Provider>;
}

export function useUiStore() {
  const context = useContext(UiStoreContext);
  if (!context) throw new Error("useUiStore debe usarse dentro de UiStoreProvider");
  return context;
}
