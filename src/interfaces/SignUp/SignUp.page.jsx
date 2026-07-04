import styles from "./SignUp.module.css";
import { useSignUpController } from "./hooks";

/**
 * Renders the standalone sign up surface and registration flow.
 *
 * Handles user registration with validation for handle, email, and password strength.
 * Supports password visibility toggles and real-time validation feedback.
 *
 * @param {Object} [props]
 * @param {Function} [props.onSignUp] Callback fired after successful registration.
 * @param {Function} [props.onNavigateToLogin] Callback to navigate back to login.
 * @returns {JSX.Element}
 */
export default function SignUpPage({ onSignUp, onNavigateToLogin } = {}) {
  const { form, validations, actions, t } = useSignUpController({
    onSignUp,
    onNavigateToLogin,
  });

  return (
    <main className={styles.signupPage} aria-labelledby="signup-title">
      <section className={styles.shell}>
        <aside className={styles.brandPanel} aria-label={t("app.brand")}>
          <div className={styles.brandHeader}>
            <span className={styles.brandMark} aria-hidden="true">
              N
            </span>
            <div className={styles.brandCopy}>
              <p className={styles.brandName}>{t("app.brand")}</p>
              <p className={styles.brandSubtitle}>{t("app.brand")}</p>
            </div>
          </div>

          <div className={styles.highlights}>
            <article className={styles.highlightItem}>
              <span
                className={`${styles.highlightIcon} ${styles.highlightIconPulse}`.trim()}
                aria-hidden="true"
              />
              <div className={styles.highlightCopy}>
                <h2 className={styles.highlightTitle}>
                  {t("signup.highlights.security.title", {}, "Your privacy matters")}
                </h2>
                <p className={styles.highlightDescription}>
                  {t(
                    "signup.highlights.security.description",
                    {},
                    "Contraseñas encriptadas y datos protegidos con estándares de seguridad internacionales."
                  )}
                </p>
              </div>
            </article>

            <article className={styles.highlightItem}>
              <span
                className={`${styles.highlightIcon} ${styles.highlightIconBars}`.trim()}
                aria-hidden="true"
              />
              <div className={styles.highlightCopy}>
                <h2 className={styles.highlightTitle}>
                  {t("signup.highlights.personalization.title", {}, "Personalización total")}
                </h2>
                <p className={styles.highlightDescription}>
                  {t(
                    "signup.highlights.personalization.description",
                    {},
                    "Configura tu perfil, elige tus temas favoritos y sigue lo que más te importa."
                  )}
                </p>
              </div>
            </article>

            <article className={styles.highlightItem}>
              <span
                className={`${styles.highlightIcon} ${styles.highlightIconGlobe}`.trim()}
                aria-hidden="true"
              />
              <div className={styles.highlightCopy}>
                <h2 className={styles.highlightTitle}>
                  {t("signup.highlights.community.title", {}, "Global community")}
                </h2>
                <p className={styles.highlightDescription}>
                  {t(
                    "signup.highlights.community.description",
                    {},
                    "Connect with journalists, analysts, and citizens from around the world."
                  )}
                </p>
              </div>
            </article>
          </div>
        </aside>

        <section className={styles.formPanel} aria-labelledby="signup-title">
          <div className={styles.formHeader}>
            <span className={styles.formMark} aria-hidden="true" />
            <h1 id="signup-title" className={styles.formTitle}>
              {t("signup.heroTitle", {}, "Únete a la conversación")}
            </h1>
            <p className={styles.formSubtitle}>
              {t(
                "signup.heroSubtitle",
                {},
                "Create your account and start sharing your stories."
              )}
            </p>
          </div>

          <form className={styles.form} onSubmit={actions.handleSubmit} noValidate>
            {/* Handle Field */}
            <div className={styles.fieldGroup}>
              <label htmlFor="handle" className={styles.fieldLabel}>
                {t("signup.handleLabel", {}, "Username")}
              </label>
              <input
                id="handle"
                className={`${styles.textInput} ${
                  form.fieldErrors.handle ? styles.error : ""
                }`.trim()}
                type="text"
                placeholder={t("signup.handlePlaceholder", {}, "@my_username")}
                autoComplete="username"
                value={form.handle}
                onChange={(event) => actions.setHandle(event.target.value)}
                disabled={form.loading}
                required
              />
              {form.fieldErrors.handle ? (
                <span className={styles.fieldError}>{form.fieldErrors.handle}</span>
              ) : validations.handle.valid ? null : (
                <span className={styles.fieldHint}>
                  {t(
                    "signup.validation.handleHint",
                    {},
                    "3-30 caracteres (letras, números, guiones y guiones bajos)"
                  )}
                </span>
              )}
            </div>

            {/* Email Field */}
            <div className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.fieldLabel}>
                {t("signup.emailLabel", {}, "Correo electrónico")}
              </label>
              <input
                id="email"
                className={`${styles.textInput} ${
                  form.fieldErrors.email ? styles.error : ""
                }`.trim()}
                type="email"
                placeholder={t("signup.emailPlaceholder", {}, "you@example.com")}
                autoComplete="email"
                value={form.email}
                onChange={(event) => actions.setEmail(event.target.value)}
                disabled={form.loading}
                required
              />
              {form.fieldErrors.email ? (
                <span className={styles.fieldError}>{form.fieldErrors.email}</span>
              ) : null}
            </div>

            {/* Password Field */}
            <div className={styles.fieldGroup}>
              <label htmlFor="password" className={styles.fieldLabel}>
                {t("signup.passwordLabel", {}, "Contraseña")}
              </label>
              <div className={styles.passwordField}>
                <input
                  id="password"
                  className={`${styles.textInput} ${styles.passwordInput} ${
                    form.fieldErrors.password ? styles.error : ""
                  }`.trim()}
                  type={form.showPassword ? "text" : "password"}
                  placeholder={t("signup.passwordPlaceholder", {}, "••••••••••")}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) => actions.setPassword(event.target.value)}
                  disabled={form.loading}
                  required
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={actions.togglePasswordVisibility}
                  aria-label={
                    form.showPassword
                      ? t("signup.hidePasswordAria", {}, "Ocultar contraseña")
                      : t("signup.showPasswordAria", {}, "Mostrar contraseña")
                  }
                  title={
                    form.showPassword
                      ? t("signup.hidePasswordAria", {}, "Ocultar contraseña")
                      : t("signup.showPasswordAria", {}, "Mostrar contraseña")
                  }
                  disabled={form.loading}
                >
                  <i
                    className={form.showPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"}
                    aria-hidden="true"
                  />
                </button>
              </div>
              {form.fieldErrors.password ? (
                <span className={styles.fieldError}>{form.fieldErrors.password}</span>
              ) : validations.password.valid ? null : (
                <span className={styles.fieldHint}>
                  {t(
                    "signup.validation.passwordHint",
                    {},
                    "Mínimo 8 caracteres, con mayúscula, número y símbolo especial"
                  )}
                </span>
              )}
            </div>

            {/* Password Confirm Field */}
            <div className={styles.fieldGroup}>
              <label htmlFor="passwordConfirm" className={styles.fieldLabel}>
                {t("signup.passwordConfirmLabel", {}, "Confirmar contraseña")}
              </label>
              <div className={styles.passwordField}>
                <input
                  id="passwordConfirm"
                  className={`${styles.textInput} ${styles.passwordInput} ${
                    !validations.passwordConfirm.valid ? styles.error : ""
                  }`.trim()}
                  type={form.showPasswordConfirm ? "text" : "password"}
                  placeholder={t("signup.passwordPlaceholder", {}, "••••••••••")}
                  autoComplete="new-password"
                  value={form.passwordConfirm}
                  onChange={(event) => actions.setPasswordConfirm(event.target.value)}
                  disabled={form.loading}
                  required
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={actions.togglePasswordConfirmVisibility}
                  aria-label={
                    form.showPasswordConfirm
                      ? t("signup.hidePasswordAria", {}, "Ocultar contraseña")
                      : t("signup.showPasswordAria", {}, "Mostrar contraseña")
                  }
                  title={
                    form.showPasswordConfirm
                      ? t("signup.hidePasswordAria", {}, "Ocultar contraseña")
                      : t("signup.showPasswordAria", {}, "Mostrar contraseña")
                  }
                  disabled={form.loading}
                >
                  <i
                    className={
                      form.showPasswordConfirm
                        ? "fa-regular fa-eye-slash"
                        : "fa-regular fa-eye"
                    }
                    aria-hidden="true"
                  />
                </button>
              </div>
              {!validations.passwordConfirm.valid ? (
                <span className={styles.fieldError}>
                  {t(
                    validations.passwordConfirm.error,
                    {},
                    "Las contraseñas no coinciden"
                  )}
                </span>
              ) : null}
            </div>

            {/* Terms Agreement */}
            <label className={styles.checkField}>
              <input
                className={styles.checkInput}
                type="checkbox"
                checked={form.agreeTerms}
                onChange={(event) => actions.setAgreeTerms(event.target.checked)}
                disabled={form.loading}
                required
              />
              <span>
                {t("signup.agreeTerms", {}, "I accept the")}{" "}
                <strong>{t("login.terms", {}, "Términos de servicio")}</strong>
                {" "}
                {t("login.legalConnector", {}, "and the")}{" "}
                <strong>{t("login.privacyPolicy", {}, "Política de privacidad")}</strong>
              </span>
            </label>

            {/* Submit Button */}
            <button
              className={styles.submitButton}
              type="submit"
              disabled={form.loading || !form.canSubmit}
            >
              {form.loading
                ? t("signup.registering", {}, "Creando cuenta…")
                : t("signup.signUp", {}, "Sign up")}
            </button>

            {/* General Error Message */}
            {form.error ? (
              <p className={styles.errorMessage} role="alert">
                {form.error}
              </p>
            ) : null}

            {/* Navigation to Login */}
            <p className={styles.navLink}>
              {t("signup.hasAccount", {}, "¿Ya tienes cuenta?")}
              <button
                type="button"
                className={styles.linkButton}
                onClick={actions.navigateToLogin}
                disabled={form.loading}
              >
                {t("signup.signIn", {}, "Inicia sesión")}
              </button>
            </p>
          </form>
        </section>
      </section>
    </main>
  );
}
