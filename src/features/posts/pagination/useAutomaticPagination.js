import { useCallback, useEffect, useRef } from "react";

import { DEFAULT_PREFETCH_ROOT_MARGIN, normalizeCursor } from "./postPagination";

function resolveRoot(root) {
  if (!root) return null;
  if (typeof root === "function") return root() ?? null;
  if ("current" in root) return root.current ?? null;
  return root;
}

/**
 * Triggers cursor pagination before the user reaches the end of a rendered
 * post/comment segment.
 *
 * The hook is intentionally UI-agnostic: consumers render the sentinel where
 * the next page should begin, and provide the backend-backed `loadNextPage`.
 */
/**
 * Cursor pagination hook for intersection-observer sentinels.
 *
 * @param {Object} [options] Pagination options.
 * @param {boolean} [options.enabled=true] Whether observation is enabled.
 * @param {boolean} [options.hasMore=false] Whether another page exists.
 * @param {boolean} [options.isLoading=false] Whether a page is in flight.
 * @param {string|null} [options.cursor=null] Cursor passed to the loader.
 * @param {Function} options.loadNextPage Loader receiving `{ cursor }`.
 * @param {HTMLElement|Object|Function|null} [options.root=null] Observer root.
 * @returns {Object} Sentinel ref, manual loader, and guard reset.
 */
export default function useAutomaticPagination({
  enabled = true,
  hasMore = false,
  isLoading = false,
  cursor = null,
  loadNextPage,
  root = null,
  rootMargin = DEFAULT_PREFETCH_ROOT_MARGIN,
  threshold = 0,
} = {}) {
  const sentinelRef = useRef(null);
  const pendingCursorRef = useRef(null);
  const requestedCursorsRef = useRef(new Set());
  const loadNextPageRef = useRef(loadNextPage);

  useEffect(() => {
    loadNextPageRef.current = loadNextPage;
  }, [loadNextPage]);

  const resetPaginationGuard = useCallback(() => {
    pendingCursorRef.current = null;
    requestedCursorsRef.current.clear();
  }, []);

  const requestNextPage = useCallback(() => {
    const normalizedCursor = normalizeCursor(cursor) ?? "__initial__";

    if (!enabled || !hasMore || isLoading || typeof loadNextPageRef.current !== "function") {
      return;
    }

    if (
      pendingCursorRef.current === normalizedCursor ||
      requestedCursorsRef.current.has(normalizedCursor)
    ) {
      return;
    }

    pendingCursorRef.current = normalizedCursor;
    requestedCursorsRef.current.add(normalizedCursor);

    Promise.resolve(loadNextPageRef.current({ cursor: normalizeCursor(cursor) }))
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.warn("Automatic pagination load failed", error);
        requestedCursorsRef.current.delete(normalizedCursor);
      })
      .finally(() => {
        if (pendingCursorRef.current === normalizedCursor) {
          pendingCursorRef.current = null;
        }
      });
  }, [cursor, enabled, hasMore, isLoading]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !enabled || !hasMore || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          requestNextPage();
        }
      },
      {
        root: resolveRoot(root),
        rootMargin,
        threshold,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, hasMore, requestNextPage, root, rootMargin, threshold]);

  return {
    sentinelRef,
    requestNextPage,
    resetPaginationGuard,
  };
}

