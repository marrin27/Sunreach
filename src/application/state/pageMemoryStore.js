import { createContext, useCallback, useContext, useMemo, useState } from "react";

const PageMemoryContext = createContext(null);

/**
 * Stores per-page memory used to restore view state after navigation.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Page memory provider.
 */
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

/**
 * Reads the page-memory store.
 *
 * @returns {object} Page-memory selectors and mutation helpers.
 */
export function usePageMemoryStore() {
  const context = useContext(PageMemoryContext);
  if (!context) throw new Error("usePageMemoryStore must be used within PageMemoryProvider");
  return context;
}
