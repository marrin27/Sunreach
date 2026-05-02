import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const FeedbackContext = createContext();
const DEFAULT_DURATION = 4200;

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

export function useFeedback() {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error("useFeedback debe usarse dentro de FeedbackProvider");
  }

  return {
    showFeedback: context.showFeedback,
    dismissFeedback: context.dismissFeedback,
  };
}

export function useFeedbackState() {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error("useFeedbackState debe usarse dentro de FeedbackProvider");
  }

  return {
    messages: context.messages,
    isMounted: context.isMounted,
    runFeedbackAction: context.runFeedbackAction,
  };
}
