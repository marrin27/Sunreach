import { useCallback } from "react";

import useRememberState from "./useRememberState";
import { useScrollRestore } from "./useScrollRestore";

/**
 * Combines scroll restoration with a stable snapshot-and-persist helper.
 *
 * This is the single place where "remember where the user was before leaving
 * this view" is implemented. Individual handlers should call `buildSnapshot()`
 * instead of inlining scroll refs, the remember guard, and the persistence
 * callback - that inline pattern is what mixes view-memory concerns into
 * domain and navigation handlers.
 *
 * `buildSnapshot()` always marks the view as remembered and persists the
 * snapshot through `onRememberState`, matching the "I'm navigating away, save
 * my place" contract used before section navigation, composer handoff, profile
 * opens, and detail closes.
 *
 * @param {object} params
 * @param {import("react").RefObject<HTMLElement>} params.scrollContainerRef
 * @param {number} [params.initialScrollTop=0]
 * @param {boolean} [params.isDetailOpen=false]
 * @param {string} [params.restoreKey]
 * @param {Function} [params.onRememberState] External persistence callback.
 * @param {Function} [params.getBasePayload] Builds the view-specific portion
 * of the snapshot (e.g. `{ activeTab }`).
 * @returns {object} Stable `buildSnapshot()` helper, remember refs, and the
 * low-level `rememberState`/`latestScrollTopRef` for specialized use.
 */
export default function useViewSnapshot({
  scrollContainerRef,
  initialScrollTop = 0,
  isDetailOpen = false,
  restoreKey,
  onRememberState,
  getBasePayload,
}) {
  const { didRememberRef, rememberState, latestScrollTopRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen,
    restoreKey,
  });

  const { remember } = useRememberState({
    rememberState,
    didRememberRef,
    onRememberState,
    getBasePayload,
  });

  const buildSnapshot = useCallback(
    () => remember({}, { markRemembered: true }),
    [remember]
  );

  return {
    buildSnapshot,
    didRememberRef,
    rememberState,
    latestScrollTopRef,
    remember,
  };
}
