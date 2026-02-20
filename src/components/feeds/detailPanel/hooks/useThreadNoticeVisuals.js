import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

export function useThreadNoticeVisuals({ threadNotice, isThreadNoticeDocked, onDockedChange }) {
  const threadNoticeBarRef = useRef(null);
  const threadNoticeVisualsRef = useRef({ progress: 0, dockY: 0, interactive: false });
  const threadNoticeRafRef = useRef(null);

  const flushThreadNoticeVisuals = useCallback(() => {
    threadNoticeRafRef.current = null;

    const el = threadNoticeBarRef.current;
    if (!el) return;

    const { progress, dockY, interactive } = threadNoticeVisualsRef.current;

    el.style.setProperty("--thread-notice-progress", String(progress ?? 0));
    el.style.setProperty("--thread-notice-dock-y", `${dockY ?? 0}px`);
    el.dataset.interactive = interactive ? "true" : "false";
  }, []);

  useEffect(
    () => () => {
      if (threadNoticeRafRef.current != null) {
        cancelAnimationFrame(threadNoticeRafRef.current);
      }
    },
    []
  );

  useLayoutEffect(() => {
    if (threadNotice && isThreadNoticeDocked) {
      flushThreadNoticeVisuals();
    }
  }, [flushThreadNoticeVisuals, isThreadNoticeDocked, threadNotice]);

  const handleThreadNoticeVisuals = useCallback(
    ({ docked, progress = 0, dockY = 0, interactive = false }) => {
      onDockedChange((prev) => (prev === docked ? prev : docked));
      threadNoticeVisualsRef.current = { progress, dockY, interactive };

      if (threadNoticeRafRef.current == null) {
        threadNoticeRafRef.current = requestAnimationFrame(flushThreadNoticeVisuals);
      }
    },
    [flushThreadNoticeVisuals, onDockedChange]
  );

  const resetThreadNoticeVisuals = useCallback(() => {
    threadNoticeVisualsRef.current = { progress: 0, dockY: 0, interactive: false };
    flushThreadNoticeVisuals();
  }, [flushThreadNoticeVisuals]);

  return {
    threadNoticeBarRef,
    handleThreadNoticeVisuals,
    resetThreadNoticeVisuals,
  };
}
