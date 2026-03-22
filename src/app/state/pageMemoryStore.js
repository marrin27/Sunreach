/**
 * @file Estado y persistencia de vista para la aplicación: pageMemoryStore.
 */
import { createContext, useCallback, useContext, useMemo, useState } from "react";

const PageMemoryContext = createContext(null);

export function PageMemoryProvider({ children }) {
  const [memory, setMemory] = useState({});

  const getPageMemory = useCallback((pageKey, fallback = {}) => memory[pageKey] ?? fallback, [memory]);

  const setPageMemory = useCallback((pageKey, patch = {}) => {
    if (!pageKey || !patch || typeof patch !== "object") return;
    setMemory((prev) => ({ ...prev, [pageKey]: { ...(prev[pageKey] ?? {}), ...patch } }));
  }, []);

  const clearPageMemory = useCallback((pageKey) => {
    setMemory((prev) => {
      if (!prev[pageKey]) return prev;
      const next = { ...prev };
      delete next[pageKey];
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ getPageMemory, setPageMemory, clearPageMemory }),
    [clearPageMemory, getPageMemory, setPageMemory]
  );

  return <PageMemoryContext.Provider value={value}>{children}</PageMemoryContext.Provider>;
}

export function usePageMemoryStore() {
  const context = useContext(PageMemoryContext);
  if (!context) throw new Error("usePageMemoryStore debe usarse dentro de PageMemoryProvider");
  return context;
}
