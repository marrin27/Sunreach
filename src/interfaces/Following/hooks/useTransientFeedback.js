import { UI_TIMING } from "@/config/timing.config";
﻿import { useCallback, useEffect, useReducer, useRef } from "react";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const TRANSIENT_FEEDBACK_DURATION_MS = UI_TIMING.transientFeedbackMs;

function buildFeedbackKey(entityId, key) {
  return `${entityId}:${key}`;
}

/**
 * Manages short-lived visual feedback flags by entity id and feedback key.
 *
 * Active feedback entries and their pending timeouts share a single map, so
 * there is no second structure to keep in sync. The map is the source of truth
 * and a counter forces re-renders when it changes, which keeps the lookup
 * callback identity stable for consumers.
 *
 * @param {object} [options]
 * @param {number} [options.durationMs=700] Feedback duration in milliseconds.
 * @returns {object} Feedback trigger, lookup, and clear helpers.
 */
export function useTransientFeedback({ durationMs = TRANSIENT_FEEDBACK_DURATION_MS } = {}) {
  const feedbackRef = useRef(new Map());
  const [, forceRender] = useReducer((count) => count + 1, 0);

  const clearFeedback = useCallback((entityId, key) => {
    if (!entityId || !key) {
      return;
    }

    const feedbackKey = buildFeedbackKey(entityId, key);
    const timeoutId = feedbackRef.current.get(feedbackKey);
    if (!timeoutId) {
      return;
    }

    clearTimeout(timeoutId);
    feedbackRef.current.delete(feedbackKey);
    forceRender();
  }, []);

  const triggerFeedback = useCallback(
    (entityId, key) => {
      if (!entityId || !key) {
        return;
      }

      const feedbackKey = buildFeedbackKey(entityId, key);
      const existingTimeout = feedbackRef.current.get(feedbackKey);
      if (existingTimeout) {
        clearTimeout(existingTimeout);
      }

      const timeoutId = setTimeout(() => {
        if (!feedbackRef.current.has(feedbackKey)) {
          return;
        }

        feedbackRef.current.delete(feedbackKey);
        forceRender();
      }, durationMs);

      feedbackRef.current.set(feedbackKey, timeoutId);
      forceRender();
    },
    [durationMs]
  );

  const hasFeedback = useCallback(
    (entityId, key) => feedbackRef.current.has(buildFeedbackKey(entityId, key)),
    []
  );

  useEffect(() => {
    const pendingFeedback = feedbackRef.current;

    return () => {
      pendingFeedback.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
      pendingFeedback.clear();
    };
  }, []);

  return {
    triggerFeedback,
    hasFeedback,
    clearFeedback,
  };
}
