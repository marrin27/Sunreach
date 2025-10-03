import { useMemo, useState } from "react";
import { loginWithEmail } from "./login.api";

const highlights = [
  {
    icon: "fa-bolt",
    title: "Actualidad inmediata",
    description:
      "Recibe actualizaciones minuto a minuto sobre política, deportes y entretenimiento en un solo panel.",
  },
  {
    icon: "fa-chart-line",
    title: "Análisis confiable",
    description:
      "Historias respaldadas por periodistas especializados y verificadas antes de llegar a tu pantalla.",
  },
  {
    icon: "fa-earth-americas",
    title: "Cobertura global",
    description:
      "Perspectivas locales e internacionales para entender cómo los acontecimientos impactan a tu región.",
  },
];

const footerLinks = [
  { label: "Centro de ayuda", href: "#" },
  { label: "Términos", href: "#" },
  { label: "Privacidad", href: "#" },
];

export default function LoginPage({ onLogin } = {}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onLoginCallback = typeof onLogin === "function" ? onLogin : undefined;

  const canSubmit = useMemo(() => Boolean(email.trim() && password.trim()), [email, password]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError("");

    try {
      const res = await loginWithEmail({ email, password });
      if (rememberMe) {
        localStorage.setItem("token", res.token);
        sessionStorage.removeItem("token");
      } else {
        sessionStorage.setItem("token", res.token);
        localStorage.removeItem("token");
      }

      if (onLoginCallback) {
        onLoginCallback({
          token: res.token,
          remember: rememberMe,
          user: res.user,
        });
      }
    } catch (err) {
      setError(err.message || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-fluid min-vh-100 bg-slate-100 text-slate-900 d-flex align-items-center py-5">
      <div className="row w-100 justify-content-center g-0">
        <aside className="col-11 col-lg-5 mb-5 mb-lg-0 d-flex flex-column justify-content-center pe-lg-5">
          <div className="card border border-slate-200 bg-white rounded-4 shadow-lg overflow-hidden">
            <div className="card-body p-4 p-xl-5">
              <div className="d-flex align-items-center gap-3 mb-4">
                <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-slate-900 text-white shadow p-4">
                  <i className="fa-solid fa-newspaper fa-2x" aria-hidden="true"></i>
                </span>
                <div>
                  <p className="h2 fw-semibold mb-1 text-slate-900">Noticias 24/7</p>
                  <p className="mb-0 text-slate-500">
                    Mantente informado con las historias más relevantes del día.
                  </p>
                </div>
              </div>

              <ul className="list-unstyled d-flex flex-column gap-3 mb-4">
                {highlights.map((item) => (
                  <li
                    key={item.title}
                    className="d-flex gap-3 align-items-start p-4 rounded-4 shadow-sm bg-slate-50 border border-slate-200"
                  >
                    <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-slate-900 text-white shadow-sm p-3">
                      <i className={`fa-solid ${item.icon} fa-lg`} aria-hidden="true"></i>
                    </span>
                    <div>
                      <h3 className="h6 fw-semibold text-slate-900 mb-1">{item.title}</h3>
                      <p className="mb-0 text-slate-500 small">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="d-flex align-items-center gap-3 text-slate-500 small">
                <i className="fa-solid fa-shield-halved text-slate-900" aria-hidden="true"></i>
                <span>Protegemos tus datos con estándares de cifrado líderes en la industria.</span>
              </div>
            </div>
          </div>
        </aside>

        <section className="col-11 col-lg-5">
          <div className="card border border-slate-200 shadow-xl rounded-4 bg-white text-slate-900">
            <div className="card-body p-4 p-xl-5">
              <div className="text-center mb-4">
                <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-slate-900 text-white shadow p-3 mb-3">
                  <i className="fa-solid fa-user-lock fa-lg" aria-hidden="true"></i>
                </span>
                <h1 className="h3 fw-bold text-slate-900 mb-1">Lo que está pasando ahora</h1>
                <p className="text-slate-500 mb-0">Ingresa para personalizar tu experiencia de noticias.</p>
              </div>

              <form className="d-flex flex-column gap-4" onSubmit={handleSubmit} noValidate>
                <div>
                  <label htmlFor="email" className="form-label text-slate-700 fw-semibold">
                    Correo electrónico
                  </label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-white border-slate-200 text-slate-500">
                      <i className="fa-solid fa-envelope" aria-hidden="true"></i>
                    </span>
                    <input
                      id="email"
                      className="form-control bg-white border-slate-200 text-slate-900 placeholder-slate-400"
                      type="email"
                      placeholder="tu@correo.com"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="form-label text-slate-700 fw-semibold">
                    Contraseña
                  </label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-white border-slate-200 text-slate-500">
                      <i className="fa-solid fa-lock" aria-hidden="true"></i>
                    </span>
                    <input
                      id="password"
                      className="form-control bg-white border-slate-200 text-slate-900 placeholder-slate-400"
                      type={showPassword ? "text" : "password"}
                      placeholder="********"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary text-slate-900 border-slate-200"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-pressed={showPassword}
                      aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true"></i>
                      <span className="visually-hidden">
                        {showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
                  <div className="form-check">
                    <input
                      className="form-check-input border-slate-400"
                      type="checkbox"
                      value="remember"
                      id="remember"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label className="form-check-label text-slate-600" htmlFor="remember">
                      Recordarme en este dispositivo
                    </label>
                  </div>
                  <a
                    href="#"
                    className="link-offset-2 link-underline link-underline-opacity-0 text-slate-600 hover:text-slate-900"
                  >
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>

                <button
                  className="btn btn-lg w-100 d-flex align-items-center justify-content-center gap-2 shadow bg-slate-900 text-white"
                  type="submit"
                  disabled={!canSubmit || loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      <span>Entrando…</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-right-to-bracket" aria-hidden="true"></i>
                      <span>Iniciar sesión</span>
                    </>
                  )}
                </button>

                {error && (
                  <div className="alert alert-danger d-flex align-items-center gap-2 mb-0" role="alert">
                    <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
                    <span>{error}</span>
                  </div>
                )}
              </form>
            </div>

            <div className="card-footer border-0 bg-transparent pt-0">
              <div className="d-flex flex-column align-items-center gap-3 text-slate-500 small">
                <div className="d-flex align-items-center gap-2">
                  <i className="fa-solid fa-circle-nodes text-slate-900" aria-hidden="true"></i>
                  <span>Conecta tu cuenta para recibir alertas personalizadas en tiempo real.</span>
                </div>
                <div className="d-flex flex-wrap justify-content-center gap-3">
                  {footerLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      className="text-slate-600 hover:text-slate-900 link-offset-2"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
