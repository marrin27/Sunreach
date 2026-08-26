import styles from "./Login.module.css";
import { useLoginController } from "./hooks";

/**
 * Renders the standalone login surface and mock credential flow.
 *
 * @param {Object} [props]
 * @param {Function} [props.onLogin] Callback fired after successful login.
 * @returns {JSX.Element}
 */
export default function LoginPage({ onLogin } = {}) {
  const { form, highlights, featuredTags, actions, t } = useLoginController({ onLogin });

  return (
    <main className={styles.loginPage} aria-labelledby="login-title">
      <section className={styles.shell}>
        <aside className={styles.brandPanel} aria-label={t("app.brand")}>
          <div className={styles.brandHeader}>
            <span className={styles.brandMark} aria-hidden="true">
              <img 
                src={`${import.meta.env.BASE_URL}images/logo192.png`} 
                alt="Sunreach logo" 
              />
            </span>
            <div className={styles.brandCopy}>
              <p className={styles.brandName}>{t("app.brand")}</p>
              <p className={styles.brandSubtitle}>{t("login.brandSubtitle")}</p>
            </div>
          </div>

          <div className={styles.highlights}>
            {highlights.map((item) => (
              <article key={item.id} className={styles.highlightItem}>
                <span
                  className={`${styles.highlightIcon} ${styles[item.iconClass]}`.trim()}
                  aria-hidden="true"
                />
                <div className={styles.highlightCopy}>
                  <h2 className={styles.highlightTitle}>{item.title}</h2>
                  <p className={styles.highlightDescription}>{item.description}</p>
                </div>
              </article>
            ))}
          </div>

          <div className={styles.featuredBlock}>
            <p className={styles.featuredTitle}>{t("login.featuredUsersToday")}</p>
            <ul className={styles.featuredTags} aria-label={t("login.featuredUsersToday")}>
              {featuredTags.map((tag) => (
                <li key={tag} className={styles.featuredTag}>
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className={styles.formPanel} aria-labelledby="login-title">
          <div className={styles.formHeader}>
            <span className={styles.formMark} aria-hidden="true" />
            <h1 id="login-title" className={styles.formTitle}>
              {t("login.heroTitle")}
            </h1>
            <p className={styles.formSubtitle}>{t("login.heroSubtitle")}</p>
          </div>

          <form className={styles.form} onSubmit={actions.handleSubmit} noValidate>
            <div className={styles.fieldGroup}>
              <label htmlFor="identifier" className={styles.fieldLabel}>
                {t("login.emailLabel")}
              </label>
              <input
                id="identifier"
                className={styles.textInput}
                type="text"
                placeholder={t("login.emailPlaceholder")}
                autoComplete="username"
                value={form.identifier}
                onChange={(event) => actions.setIdentifier(event.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="password" className={styles.fieldLabel}>
                {t("login.passwordLabel")}
              </label>
              <div className={styles.passwordField}>
                <input
                  id="password"
                  className={`${styles.textInput} ${styles.passwordInput}`.trim()}
                  type={form.showPassword ? "text" : "password"}
                  placeholder={t("login.passwordPlaceholder")}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) => actions.setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={actions.togglePasswordVisibility}
                  aria-label={
                    form.showPassword
                      ? t("login.hidePasswordAria")
                      : t("login.showPasswordAria")
                  }
                  title={
                    form.showPassword
                      ? t("login.hidePasswordAria")
                      : t("login.showPasswordAria")
                  }
                >
                  <i
                    className={form.showPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <label className={styles.checkField}>
              <input
                className={styles.checkInput}
                type="checkbox"
                checked={form.rememberMe}
                onChange={(event) => actions.setRememberMe(event.target.checked)}
              />
              <span>{t("login.rememberMe")}</span>
            </label>

            <button
              className={styles.submitButton}
              type="submit"
              disabled={form.loading || !form.canSubmit}
            >
              {form.loading ? t("login.signingIn") : t("login.signIn")}
            </button>

            {form.error ? (
              <p className={styles.errorMessage} role="alert">
                {form.error}
              </p>
            ) : null}

            <p className={styles.legalText}>
              {t("login.legalPrefix")}{" "}
              <strong>{t("login.terms")}</strong> {t("login.legalConnector")}{" "}
              <strong>{t("login.privacyPolicy")}</strong>.
            </p>

            <p className={styles.navLink}>
              {t("login.noAccount", {}, "Don't have an account?")}
              <a href="/signup" className={styles.linkButton}>
                {t("signup.signUp", {}, "Sign up")}
              </a>
            </p>
          </form>
        </section>
      </section>
    </main>
  );
}
