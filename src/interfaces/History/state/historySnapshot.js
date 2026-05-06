/**
 * Captures the History view state together with the latest scroll position.
 *
 * `latestScrollTopRef` is used as a fallback because unmount timing can leave
 * the scroll container unavailable by the time persistence runs.
 *
 * @param {object} options
 * @param {import("react").RefObject<HTMLElement>} options.scrollContainerRef Scroll container ref.
 * @param {import("react").MutableRefObject<number>} options.latestScrollTopRef Last observed scroll top.
 * @param {Function} options.buildHistorySnapshotPayload Builds tab/detail state.
 * @returns {object} Persistable History snapshot.
 */
export function createHistorySnapshot({
  scrollContainerRef,
  latestScrollTopRef,
  buildHistorySnapshotPayload,
}) {
  return {
    scrollTop: scrollContainerRef.current?.scrollTop ?? latestScrollTopRef.current ?? 0,
    ...buildHistorySnapshotPayload(),
  };
}

/**
 * Persists a History snapshot and marks the view as already remembered.
 *
 * @param {object} options
 * @param {object} options.snapshot Snapshot returned by `createHistorySnapshot`.
 * @param {import("react").MutableRefObject<boolean>} options.didRememberRef Guard used by unmount persistence.
 * @param {Function} [options.resolvedRememberState] Optional persistence callback.
 * @returns {void}
 */
export function persistHistorySnapshot({
  snapshot,
  didRememberRef,
  resolvedRememberState,
}) {
  didRememberRef.current = true;
  resolvedRememberState?.(snapshot);
}
