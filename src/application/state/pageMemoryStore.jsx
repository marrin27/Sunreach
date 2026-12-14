import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { registerSessionReset } from "@/application/auth/sessionScope";

const PageMemoryContext = createContext(null);

/**
 * Stores per-page memory used to restore view state after navigation.
 *
 * The memory is plain mutable storage: pages read it when they mount and write
 * it when they leave or navigate, so a write must not re-render the page tree.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Page memory provider.
 */
export function PageMemoryProvider({ children }) {
  const memoryRef = useRef({});

  // Remembered scroll positions and tabs belong to the previous account.
  useEffect(
    () =>
      registerSessionReset(() => {
        memoryRef.current = {};
      }),
    []
  );

  const getPageMemory = useCallback((pageKey, fallback = {}) => memoryRef.current[pageKey] ?? fallback, []);

  const setPageMemory = useCallback((pageKey, patch = {}) => {
    if (!pageKey || !patch || typeof patch !== "object") return;
    memoryRef.current = {
      ...memoryRef.current,
      [pageKey]: { ...(memoryRef.current[pageKey] ?? {}), ...patch },
    };
  }, []);

  const clearPageMemory = useCallback((pageKey) => {
    if (!memoryRef.current[pageKey]) return;
    const next = { ...memoryRef.current };
    delete next[pageKey];
    memoryRef.current = next;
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
