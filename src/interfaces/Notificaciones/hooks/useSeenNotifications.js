import { useEffect, useRef, useState } from "react";

export default function useSeenNotifications({
  scrollContainerRef,
  notifications,
  isDetailOpen,
}) {
  const [seenNotificationIds, setSeenNotificationIds] = useState(() => new Set());
  const inViewNotificationIdsRef = useRef(new Set());

  useEffect(() => {
    if (isDetailOpen) {
      return undefined;
    }

    const root = scrollContainerRef.current;
    if (!root) {
      return undefined;
    }

    inViewNotificationIdsRef.current = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        const inViewIds = inViewNotificationIdsRef.current;
        const newlyHidden = [];

        entries.forEach((entry) => {
          const id = entry.target.getAttribute("data-notification-id");
          if (!id) return;

          if (entry.isIntersecting) {
            inViewIds.add(id);
            return;
          }

          if (inViewIds.has(id)) {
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

          return updated ? next : previous;
        });
      },
      { root, threshold: 0.6 }
    );

    const nodes = root.querySelectorAll("[data-notification-id]");
    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
    };
  }, [isDetailOpen, notifications, scrollContainerRef]);

  return { seenNotificationIds };
}
