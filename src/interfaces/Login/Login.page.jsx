import { useState } from "react";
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

export default function LoginPage({ onLogin } = {}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = Boolean(email.trim() && password.trim());

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError("");

    try {
      const res = await loginWithEmail({ email, password });
      localStorage.setItem("token", res.token);
      if (typeof onLogin === "function") {
        onLogin(res.user);
      }
    } catch (err) {
      setError(err.message || "Error de autenticación");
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
                  <p className="h2 fw-semibold mb-1 text-dark">Noticias 24/7</p>
                  <p className="mb-0 text-secondary">
                    Mantente informado con las historias más relevantes del día.
                  </p>
                </div>
              </div>

              <div className="d-flex flex-column gap-3">
                {highlights.map((item) => (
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
                  Usuarios destacados hoy
                </p>
                <div className="d-flex flex-wrap gap-2">
                  {["Analistas", "Reporteros", "Curadores", "Productores"].map((tag) => (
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
                    <h1 className="h3 fw-bold text-dark mb-1">Lo que está pasando ahora</h1>
                    <p className="text-secondary mb-0">
                      Ingresa para personalizar tu experiencia de noticias.
                    </p>
                  </div>

                  <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
                    <div>
                      <label htmlFor="email" className="form-label text-secondary fw-semibold">
                        Correo electrónico
                      </label>
                      <input
                        id="email"
                        className="form-control form-control-lg"
                        style={{ borderColor: "#d0d5dd" }}
                        type="email"
                        placeholder="tu@correo.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <label htmlFor="password" className="form-label text-secondary fw-semibold">
                        Contraseña
                      </label>
                      <div className="position-relative">
                        <input
                          id="password"
                          className="form-control form-control-lg pe-5"
                          style={{ borderColor: "#d0d5dd" }}
                          type={showPassword ? "text" : "password"}
                          placeholder="********"
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-link text-decoration-none position-absolute top-50 translate-middle-y end-0 me-2"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        >
                          {showPassword ? "Ocultar" : "Mostrar"}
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
                        Recordarme en este dispositivo
                      </label>
                    </div>

                    <button
                      className="btn btn-lg w-100 d-flex align-items-center justify-content-center gap-2"
                      style={{
                        background: "linear-gradient(135deg, #0f172a, #1d4ed8)",
                        border: "none",
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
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

                    <p className="form-text text-center text-secondary">
                      Al continuar, aceptas nuestros <span className="text-dark fw-semibold">Términos</span> y la
                      <span className="text-dark fw-semibold"> Política de privacidad</span>.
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
