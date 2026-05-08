import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Manages short-lived visual feedback flags by entity id and feedback key.
 *
 * This hook is intentionally local to Following because no other area consumes
 * the same entity/key feedback contract.
 *
 * @param {object} [options]
 * @param {number} [options.durationMs=700] Feedback duration in milliseconds.
 * @returns {object} Feedback state, trigger, lookup, and clear helpers.
 */
export function useTransientFeedback({ durationMs = 700 } = {}) {
  const timeoutsRef = useRef(new Map());
  const [feedbackMap, setFeedbackMap] = useState({});

  const clearFeedback = useCallback((entityId, key) => {
    if (!entityId || !key) {
      return;
    }

    setFeedbackMap((previous) => {
      const next = { ...previous };
      const entry = { ...(next[entityId] ?? {}) };
      delete entry[key];

      if (Object.keys(entry).length === 0) {
        delete next[entityId];
      } else {
        next[entityId] = entry;
      }

      return next;
    });

    timeoutsRef.current.delete(`${entityId}:${key}`);
  }, []);

  const triggerFeedback = useCallback(
    (entityId, key) => {
      if (!entityId || !key) {
        return;
      }

      setFeedbackMap((previous) => {
        const next = { ...previous };
        const entry = { ...(next[entityId] ?? {}) };
        entry[key] = true;
        next[entityId] = entry;
        return next;
      });

      const timeoutKey = `${entityId}:${key}`;
      const existingTimeout = timeoutsRef.current.get(timeoutKey);
      if (existingTimeout) {
        clearTimeout(existingTimeout);
      }

      const timeoutId = setTimeout(() => {
        clearFeedback(entityId, key);
      }, durationMs);

      timeoutsRef.current.set(timeoutKey, timeoutId);
    },
    [clearFeedback, durationMs]
  );

  const hasFeedback = useCallback(
    (entityId, key) => Boolean(feedbackMap[entityId]?.[key]),
    [feedbackMap]
  );

  useEffect(() => {
    const pendingTimeouts = timeoutsRef.current;

    return () => {
      pendingTimeouts.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
      pendingTimeouts.clear();
    };
  }, []);

  return {
    feedbackMap,
    triggerFeedback,
    hasFeedback,
    clearFeedback,
  };
}

export default useTransientFeedback;
