import { useOptionalI18n } from "@/i18n/I18nContext";
import styles from "./LoadMoreButton.module.css";

/**
 * Explicit "show more" control for cursor-paginated lists.
 *
 * It renders only the button (and a retry message after a failure); the caller
 * decides when it is shown, normally while the backend reports another page.
 * Automatic pagination can run alongside it: the button is the keyboard- and
 * pointer-accessible way to continue, and the way to retry after an error.
 *
 * @param {Object} props
 * @param {string} [props.label] Localized button text; defaults to "Show more".
 * @param {boolean} [props.isLoading=false] Whether a page is being requested.
 * @param {*} [props.error=null] Last page error; switches to a retry state.
 * @param {Function} props.onClick Loads the next page.
 * @param {string} [props.className] Extra class for the wrapper.
 * @returns {import("react").ReactElement} Load-more control.
 */
export default function LoadMoreButton({ label, isLoading = false, error = null, onClick, className }) {
  const { t } = useOptionalI18n();
  const wrapperClassName = className ? `${styles.loadMore} ${className}` : styles.loadMore;
  const idleLabel = label ?? t("ui.loadMore", {}, "Show more");
  const buttonLabel = isLoading
    ? t("ui.loadingMore", {}, "Loading...")
    : error
      ? t("ui.loadMoreRetry", {}, "Try again")
      : idleLabel;

  return (
    <div className={wrapperClassName}>
      {error && !isLoading ? (
        <p className={styles.error} role="alert">
          {t("ui.loadMoreFailed", {}, "Could not load more items.")}
        </p>
      ) : null}
      <button
        type="button"
        className={styles.button}
        onClick={onClick}
        disabled={isLoading}
        aria-busy={isLoading || undefined}
      >
        {buttonLabel}
      </button>
    </div>
  );
}
