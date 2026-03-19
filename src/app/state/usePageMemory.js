import { useMemo } from "react";
import { usePageMemoryStore } from "./pageMemoryStore";

const NOOP = () => {};

export default function usePageMemory(pageKey, fallback = {}, options = {}) {
  const { enabled = true } = options;
  const { getPageMemory, setPageMemory, clearPageMemory } = usePageMemoryStore();

  const memory = useMemo(() => {
    if (!enabled || !pageKey) {
      return fallback;
    }

    return getPageMemory(pageKey, fallback);
  }, [enabled, fallback, getPageMemory, pageKey]);

  return {
    memory,
    remember: enabled && pageKey ? (patch) => setPageMemory(pageKey, patch) : NOOP,
    clear: enabled && pageKey ? () => clearPageMemory(pageKey) : NOOP,
  };
}
