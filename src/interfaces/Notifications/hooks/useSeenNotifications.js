import { useEffect, useRef, useState } from "react";

/**
 * Tracks notifications that have been seen and then scrolled out of view.
 *
 * A notification is marked seen only after it was at least 60% visible and then
 * leaves the viewport. Observation pauses while a detail panel is open so route
 * overlays do not accidentally mark list items as read.
 *
 * @param {Object} options - Observation inputs.
 * @param {import("react").RefObject<HTMLElement>} options.scrollContainerRef - Scroll container that owns notification nodes.
 * @param {Array<Object>} options.notifications - Current notification list.
 * @param {boolean} options.isDetailOpen - Whether post detail is covering the list.
 * @returns {{seenNotificationIds: Set<string>}} Set of notification ids considered seen.
 */
export default function useSeenNotifications({
  scrollContainerRef,
  notifications,
  isDetailOpen,
}) {
  const [seenNotificationIds, setSeenNotificationIds] = useState(() => new Set());
  const inViewNotificationIdsRef = useRef(new Set());

  useEffect(() => {
    if (isDetailOpen) {
      // Detail overlays reuse the same scroll container visually; pause read
      // tracking so opening a notification does not mark unrelated rows as seen.
      return undefined;
    }

    const root = scrollContainerRef.current;
    if (!root) {
      return undefined;
    }

    // Reset per-observer visibility memory when the rendered notification set changes.
    inViewNotificationIdsRef.current = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        const inViewIds = inViewNotificationIdsRef.current;
        const newlyHidden = [];

        entries.forEach((entry) => {
          const id = entry.target.getAttribute("data-notification-id");
          if (!id) return;

          if (entry.isIntersecting) {
            // A notification is only eligible to become "seen" after the user
            // has actually brought it into view at the configured threshold.
            inViewIds.add(id);
            return;
          }

          if (inViewIds.has(id)) {
            // Mark on exit, not on entry, so fast initial layout/paint does not
            // immediately consume notifications before the user scrolls past them.
            inViewIds.delete(id);
            newlyHidden.push(id);
          }
        });

        if (!newlyHidden.length) {
          return;
        }

        setSeenNotificationIds((previous) => {
          const next = new Set(previous);
          let updated = false;

          newlyHidden.forEach((id) => {
            if (!next.has(id)) {
              next.add(id);
              updated = true;
            }
          });

          // Preserve referential equality when nothing new was seen; the list
          // uses this set to derive row state and should not rerender needlessly.
          return updated ? next : previous;
        });
      },
      { root, threshold: 0.6 }
    );

    // Rows opt into tracking via data attribute so the hook remains decoupled
    // from the specific notification item component tree.
    const nodes = root.querySelectorAll("[data-notification-id]");
    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
    };
  }, [isDetailOpen, notifications, scrollContainerRef]);

  return { seenNotificationIds };
}
