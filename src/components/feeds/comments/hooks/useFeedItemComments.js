import { useMemo } from "react";

export function useFeedItemComments(comments = []) {
  return useMemo(() => (Array.isArray(comments) ? comments : []), [comments]);
}
