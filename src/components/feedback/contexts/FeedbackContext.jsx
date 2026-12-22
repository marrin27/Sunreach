import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { UI_TIMING } from "@/config/timing.config";

const FeedbackContext = createContext();
const DEFAULT_DURATION = UI_TIMING.feedbackDurationMs;

/**
 * Normalizes a feedback payload before it enters provider state.
 *
 * @param {object} payload Raw feedback request.
 * @returns {object} Feedback item with safe message, action, and duration data.
 */
function buildFeedbackItem(payload) {
  const duration = Number.isFinite(payload?.duration)
    ? Math.max(payload.duration, 1600)
    : DEFAULT_DURATION;

  return {
    id: payload?.id,
    message: payload?.message?.trim() ?? "",
    actionLabel: payload?.actionLabel?.trim() || null,
    onAction: typeof payload?.onAction === "function" ? payload.onAction : null,
    duration,
  };
}

/**
 * Provides transient feedback messages and timed dismissal.
 *
 * Timers are owned by the provider so feedback callers do not need to manage
 * cleanup, and all pending timers are cleared on unmount.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Feedback context provider.
 */
export function FeedbackProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [isMounted, setIsMounted] = useState(false);
  const timersRef = useRef(new Map());

  const clearTimer = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissFeedback = useCallback((id) => {
    clearTimer(id);
    setMessages((previous) => previous.filter((item) => item.id !== id));
  }, [clearTimer]);

  const scheduleRemoval = useCallback(
    (id, duration) => {
      clearTimer(id);
      const timer = setTimeout(() => dismissFeedback(id), duration);
      timersRef.current.set(id, timer);
    },
    [clearTimer, dismissFeedback]
  );

  const showFeedback = useCallback(
    (options) => {
      if (!options?.message) {
        return null;
      }

      const id = `feedback-${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const item = buildFeedbackItem({ ...options, id });

      setMessages((previous) => [...previous, item]);
      scheduleRemoval(id, item.duration);

      return id;
    },
    [scheduleRemoval]
  );

  const runFeedbackAction = useCallback(
    (id) => {
      const current = messages.find((item) => item.id === id);
      current?.onAction?.();
      dismissFeedback(id);
    },
    [dismissFeedback, messages]
  );

  useEffect(() => {
    setIsMounted(true);
    const timers = timersRef.current;

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(
    () => ({
      showFeedback,
      dismissFeedback,
      messages,
      isMounted,
      runFeedbackAction,
    }),
    [dismissFeedback, isMounted, messages, runFeedbackAction, showFeedback]
  );

  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

/**
 * Reads feedback dispatch helpers.
 *
 * @returns {object} Feedback enqueue and dismissal callbacks.
 */
export function useFeedback() {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error("useFeedback must be used within FeedbackProvider");
  }

  return {
    showFeedback: context.showFeedback,
    dismissFeedback: context.dismissFeedback,
  };
}

/**
 * Reads feedback render state for toast containers.
 *
 * @returns {object} Current messages, mount flag, and action runner.
 */
export function useFeedbackState() {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error("useFeedbackState must be used within FeedbackProvider");
  }

  return {
    messages: context.messages,
    isMounted: context.isMounted,
    runFeedbackAction: context.runFeedbackAction,
  };
}
