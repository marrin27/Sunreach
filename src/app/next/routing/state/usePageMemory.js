/**
 * @file Estado y persistencia de vista para la aplicación: usePageMemory.
 */
import { useMemo } from "react";
import { usePageMemoryStore } from "./pageMemoryStore";

export default function usePageMemory(pageKey, fallback = {}) {
  const { getPageMemory, setPageMemory, clearPageMemory } = usePageMemoryStore();

  const memory = useMemo(() => getPageMemory(pageKey, fallback), [fallback, getPageMemory, pageKey]);

  return {
    memory,
    remember: (patch) => setPageMemory(pageKey, patch),
    clear: () => clearPageMemory(pageKey),
  };
}
