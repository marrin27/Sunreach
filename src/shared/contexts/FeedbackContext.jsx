import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useI18n } from "./I18nContext";

import ConfirmationToast from "../../components/uiUtils/ConfirmationToast";
import toastStyles from "../../components/uiUtils/ConfirmationToast/ConfirmationToast.module.css";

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
  const { t } = useI18n();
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

  const removeFeedback = useCallback((id) => {
    clearTimer(id);
    setMessages((previous) => previous.filter((item) => item.id !== id));
  }, [clearTimer]);

  const scheduleRemoval = useCallback(
    (id, duration) => {
      clearTimer(id);
      const timer = setTimeout(() => removeFeedback(id), duration);
      timersRef.current.set(id, timer);
    },
    [clearTimer, removeFeedback]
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

  const handleAction = useCallback(
    (id) => {
      const current = messages.find((item) => item.id === id);
      current?.onAction?.();
      removeFeedback(id);
    },
    [messages, removeFeedback]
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
      dismissFeedback: removeFeedback,
    }),
    [removeFeedback, showFeedback]
  );

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      {isMounted ? (
        <div
          className={toastStyles.stack}
          role="region"
          aria-live="polite"
          aria-label={t("aria.confirmationMessages", {}, "Mensajes de confirmación")}
        >
          {messages.map((item) => (
            <ConfirmationToast
              key={item.id}
              message={item.message}
              actionLabel={item.actionLabel}
              onAction={item.onAction ? () => handleAction(item.id) : undefined}
              duration={item.duration}
            />
          ))}
        </div>
      ) : null}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);

  if (!context) {
    throw new Error("useFeedback debe usarse dentro de FeedbackProvider");
  }

  return context;
}
