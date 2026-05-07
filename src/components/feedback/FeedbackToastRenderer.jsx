import { useI18n } from "../../contexts/I18nContext";
import { useFeedbackState } from "@/components/feedback/context/FeedbackContext";
import ConfirmationToast from "../uiUtils/ConfirmationToast";
import toastStyles from "../uiUtils/ConfirmationToast/ConfirmationToast.module.css";

/**
 * Renders queued feedback toasts from the global feedback context.
 *
 * The renderer waits for the context mount flag before outputting the live
 * region so hydration does not announce stale server-rendered messages.
 *
 * @returns {JSX.Element|null}
 */
export default function FeedbackToastRenderer() {
  const { t } = useI18n();
  const { messages, isMounted, runFeedbackAction } = useFeedbackState();

  if (!isMounted) {
    return null;
  }

  return (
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
          onAction={item.onAction ? () => runFeedbackAction(item.id) : undefined}
          duration={item.duration}
        />
      ))}
    </div>
  );
}
