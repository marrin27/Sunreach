import { useMemo } from "react";
import { usePageMemoryStore } from "./pageMemoryStore";

/**
 * Reads and writes persisted memory for one logical page key.
 *
 * @param {string} pageKey Logical page key.
 * @param {object} [fallback={}] Fallback memory when no value is stored.
 * @returns {object} Current memory plus remember/clear callbacks.
 */
export default function usePageMemory(pageKey, fallback = {}) {
  const { getPageMemory, setPageMemory, clearPageMemory } = usePageMemoryStore();

  const memory = useMemo(() => getPageMemory(pageKey, fallback), [fallback, getPageMemory, pageKey]);

  return {
    memory,
    remember: (patch) => setPageMemory(pageKey, patch),
    clear: () => clearPageMemory(pageKey),
  };
}
