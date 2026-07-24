import ProfileHeaderBar from "../ProfileHeaderBar";
import styles from "../../Profile.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders the Profile main column when there is no profile entity to show.
 *
 * Always renders the same `ProfileHeaderBar` as a loaded profile so the top
 * bar never looks broken or inconsistent — only the content below it changes
 * depending on why the profile isn't available.
 *
 * Distinguishes four states so the message and available actions always match
 * what actually happened, instead of collapsing every failure into a generic
 * "not found" screen:
 * - Identity unresolved: the route is `/u/me` and the authenticated session
 *   hasn't hydrated yet (transient, normally invisible behind the app's auth
 *   bootstrap splash).
 * - Loading: the backend request for the profile is in flight.
 * - Recoverable error: the backend request failed for a reason that might not
 *   repeat (network blip, 5xx). Offers a retry button.
 * - Not found: the backend confirmed the profile doesn't exist (404), or the
 *   request resolved without error but without data. Retrying would not help,
 *   so no retry button is shown.
 *
 * @param {Object} props
 * @param {boolean} props.hasResolvedIdentity - Whether a target handle/id is known yet.
 * @param {boolean} props.isProfileLoading - Whether the profile fetch is in flight.
 * @param {Error|null} props.profileLoadError - Error from the last failed fetch, if any.
 * @param {Function} props.onRetry - Retries the profile fetch.
 * @param {string|null} [props.handle] - Route handle, shown in the top bar when known.
 * @param {boolean} props.showBackButton - Whether the top bar's back button is shown.
 * @param {Function} props.onBack - Back button callback.
 * @returns {import("react").ReactElement}
 */
export default function ProfileUnavailableState({
  hasResolvedIdentity,
  isProfileLoading,
  profileLoadError,
  onRetry,
  handle,
  showBackButton,
  onBack,
}) {
  const { t } = useI18n();

  const isIdentityUnresolved = !hasResolvedIdentity;
  const isNotFound = !isIdentityUnresolved && !isProfileLoading && !profileLoadError;
  const isPermanentlyNotFound = profileLoadError?.status === 404 || isNotFound;
  const hasRecoverableError = Boolean(profileLoadError) && !isPermanentlyNotFound;

  return (
    <>
      <ProfileHeaderBar
        title={t("nav.items.profile", {}, "Perfil")}
        handle={handle}
        showBackButton={showBackButton}
        onBack={onBack}
      />

      {isProfileLoading || isIdentityUnresolved ? (
        <div className={styles.viewEmptyMessage} role="status" aria-live="polite">
          {isIdentityUnresolved
            ? t("profile.resolvingSession", {}, "Resolviendo tu sesión...")
            : t("profile.loading", {}, "Cargando perfil...")}
        </div>
      ) : (
        <div className={styles.stateBlock} role={hasRecoverableError ? "alert" : undefined}>
          <span className={styles.stateIcon} aria-hidden="true">
            <i className={isPermanentlyNotFound ? "fa-solid fa-user-slash" : "fa-solid fa-triangle-exclamation"}></i>
          </span>
          <h2 className={styles.stateTitle}>
            {isPermanentlyNotFound
              ? t("profile.notFoundTitle", {}, "Este perfil no existe")
              : t("profile.loadErrorTitle", {}, "No se pudo cargar el perfil")}
          </h2>
          <p className={styles.stateDescription}>
            {isPermanentlyNotFound
              ? t("profile.notFoundDescription", {}, "Puede que el enlace sea incorrecto o que la cuenta ya no exista.")
              : t("profile.loadErrorDescription", {}, "Hubo un problema al conectar con el servidor. Puedes intentarlo de nuevo.")}
          </p>
          {hasRecoverableError ? (
            <button type="button" className={styles.stateRetryButton} onClick={onRetry}>
              <i className="fa-solid fa-rotate-right" aria-hidden="true"></i>
              {t("profile.retry", {}, "Reintentar")}
            </button>
          ) : null}
        </div>
      )}
    </>
  );
}