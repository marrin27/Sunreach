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

export function persistHistorySnapshot({
  snapshot,
  didRememberRef,
  resolvedRememberState,
}) {
  didRememberRef.current = true;
  resolvedRememberState?.(snapshot);
}
