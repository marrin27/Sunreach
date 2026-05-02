import { useI18n } from "../../contexts/I18nContext";
import { useFeedbackState } from "../../contexts/FeedbackContext";
import ConfirmationToast from "../uiUtils/ConfirmationToast";
import toastStyles from "../uiUtils/ConfirmationToast/ConfirmationToast.module.css";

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
