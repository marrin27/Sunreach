import { useMemo } from "react";

export function useFeedItemLinkPreviews(links = []) {
  return useMemo(() => (Array.isArray(links) ? links.filter(Boolean) : []), [links]);
}
