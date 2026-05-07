import { useState } from "react";
import styles from "./Login.module.css";
import { LOGIN_HIGHLIGHTS, loginWithEmail } from "./feature-data";
import { useI18n } from "../../contexts/I18nContext";
import { persistClientAuthToken } from "@/application/auth/authSession";

/**
 * Renders the standalone login surface and mock credential flow.
 *
 * Authentication is local to this page: successful login stores the client
 * token and notifies the app shell with the canonical profile returned by the
 * login API.
 *
 * @param {Object} [props]
 * @param {Function} [props.onLogin] Callback fired after successful login.
 * @returns {JSX.Element}
 */
export default function LoginPage({ onLogin } = {}) {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = Boolean(email.trim() && password.trim());

  async function handleSubmit(e) {
    if (e) e.preventDefault();
    if (!canSubmit) {
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await loginWithEmail({ email, password });
      // Persist before notifying the shell so route transitions after login
      // can immediately read the authenticated client session.
      persistClientAuthToken(res.token);
      if (typeof onLogin === "function") {
        onLogin(res.user);
      }
    } catch (err) {
      setError(err.message || t("login.errors.auth", {}, "Error de autenticación"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-fluid min-vh-100 bg-white text-dark d-flex align-items-center py-5">
      <div className="row w-100 justify-content-center g-4">
        <div className="col-11 col-xxl-10">
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-6 d-flex flex-column justify-content-between order-2 order-lg-1">
              <div className="d-flex align-items-center gap-3 mb-4">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-circle shadow-sm"
                  style={{
                    background: "rgba(15, 23, 42, 0.08)",
                    color: "#0f172a",
                    width: "72px",
                    height: "72px",
                  }}
                >
                  <i className="fa-solid fa-newspaper fa-2x" aria-hidden="true"></i>
                </span>
                <div>
                  <p className="h2 fw-semibold mb-1 text-dark">{t("app.brand", {}, "Noticias 24/7")}</p>
                  <p className="mb-0 text-secondary">
                    {t("login.brandSubtitle", {}, "Mantente informado con las historias más relevantes del día.")}
                  </p>
                </div>
              </div>

              <div className="d-flex flex-column gap-3">
                {LOGIN_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.title}
                    className="d-flex gap-3 align-items-start p-4 rounded-4 border shadow-sm bg-white"
                  >
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle"
                      style={{
                        background: "#0f172a",
                        color: "#ffffff",
                        width: "52px",
                        height: "52px",
                      }}
                    >
                      <i className={`fa-solid ${item.icon} fa-lg`} aria-hidden="true"></i>
                    </span>
                    <div>
                      <h3 className="h5 fw-semibold text-dark mb-1">{item.title}</h3>
                      <p className="mb-0 text-secondary small">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <p className="fw-semibold text-uppercase text-secondary small mb-2">
                  {t("login.featuredUsersToday", {}, "Usuarios destacados hoy")}
                </p>
                <div className="d-flex flex-wrap gap-2">
                  {[
                    t("login.featuredTags.analysts", {}, "Analistas"),
                    t("login.featuredTags.reporters", {}, "Reporteros"),
                    t("login.featuredTags.curators", {}, "Curadores"),
                    t("login.featuredTags.producers", {}, "Productores"),
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="badge rounded-pill"
                      style={{
                        background: "rgba(15, 23, 42, 0.08)",
                        color: "#0f172a",
                        padding: "0.65rem 1rem",
                        fontWeight: 600,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-6 order-1 order-lg-2">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 p-md-5 d-flex flex-column">
                  <div className="text-center mb-4">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                      style={{
                        background: "#0f172a",
                        color: "#ffffff",
                        width: "64px",
                        height: "64px",
                      }}
                    >
                      <i className="fa-solid fa-user-lock fa-lg" aria-hidden="true"></i>
                    </span>
                    <h1 className="h3 fw-bold text-dark mb-1">{t("login.heroTitle", {}, "Lo que está pasando ahora")}</h1>
                    <p className="text-secondary mb-0">
                      {t("login.heroSubtitle", {}, "Ingresa para personalizar tu experiencia de noticias.")}
                    </p>
                  </div>

                  <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
                    <div>
                      <label htmlFor="email" className="form-label text-secondary fw-semibold">
                        {t("login.emailLabel", {}, "Correo electrónico")}
                      </label>
                      <input
                        id="email"
                        className="form-control form-control-lg"
                        style={{ borderColor: "#d0d5dd" }}
                        type="email"
                        placeholder={t("login.emailPlaceholder", {}, "tu@correo.com")}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <label htmlFor="password" className="form-label text-secondary fw-semibold">
                        {t("login.passwordLabel", {}, "Contraseña")}
                      </label>
                      <div className="position-relative">
                        <input
                          id="password"
                          className="form-control form-control-lg pe-5"
                          style={{ borderColor: "#d0d5dd" }}
                          type={showPassword ? "text" : "password"}
                          placeholder={t("login.passwordPlaceholder", {}, "********")}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn text-decoration-none position-absolute top-50 translate-middle-y end-0 me-2"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword
                              ? t("login.hidePasswordAria", {}, "Ocultar contraseña")
                              : t("login.showPasswordAria", {}, "Mostrar contraseña")
                          }
                        >
                          {showPassword ? t("login.hidePassword", {}, "Ocultar") : t("login.showPassword", {}, "Mostrar")}
                        </button>
                      </div>
                    </div>

                    <div className="form-check d-flex align-items-center">
                      <input
                        className="form-check-input me-2"
                        type="checkbox"
                        id="remember"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <label className="form-check-label text-secondary" htmlFor="remember">
                        {t("login.rememberMe", {}, "Recordarme en este dispositivo")}
                      </label>
                    </div>

                    <button
                      className={styles.submitButton}
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span>{t("login.signingIn", {}, "Entrando…")}</span>
                        </>
                      ) : (
                        <>
                          <i aria-hidden="true"></i>
                          <span>{t("login.signIn", {}, "Iniciar sesión")}</span>
                        </>
                      )}
                    </button>

                    {error && (
                      <div className="alert alert-danger d-flex align-items-center gap-2 mb-0" role="alert">
                        <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
                        <span>{error}</span>
                      </div>
                    )}

                    <p className="form-text text-center text-secondary">
                      {t("login.legalPrefix", {}, "Al continuar, aceptas nuestros")}{" "}
                      <span className="text-dark fw-semibold">{t("login.terms", {}, "Términos")}</span>{" "}
                      {t("login.legalConnector", {}, "y la")}{" "}
                      <span className="text-dark fw-semibold">{t("login.privacyPolicy", {}, "Política de privacidad")}</span>.
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
