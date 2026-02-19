import { useMemo } from "react";

export function useFeedDetailPanel(post) {
  return useMemo(() => ({ post }), [post]);
}
