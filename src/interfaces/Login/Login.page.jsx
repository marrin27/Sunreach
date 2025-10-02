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

export default function LoginPage() {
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
      alert("Login correcto");
    } catch (err) {
      setError(err.message || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-fluid min-vh-100 bg-slate-950 text-slate-100 d-flex align-items-center py-5">
      <div className="row w-100 justify-content-center g-0">
        <div className="col-lg-5 d-none d-lg-flex flex-column justify-content-center pe-lg-5">
          <div className="d-flex align-items-center gap-3 mb-5">
            <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary shadow-lg p-4">
              <i className="fa-solid fa-newspaper fa-2x" aria-hidden="true"></i>
            </span>
            <div>
              <p className="h2 fw-semibold mb-1 text-white">Noticias 24/7</p>
              <p className="mb-0 text-slate-300">
                Mantente informado con las historias más relevantes del día.
              </p>
            </div>
          </div>

          <div className="d-flex flex-column gap-4">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="d-flex gap-3 align-items-start p-4 rounded-4 shadow-lg bg-slate-900/60 border border-slate-800/60 backdrop-blur"
              >
                <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-slate-800 text-primary shadow-sm p-3">
                  <i className={`fa-solid ${item.icon} fa-lg`} aria-hidden="true"></i>
                </span>
                <div>
                  <h3 className="h5 fw-semibold text-white mb-1">{item.title}</h3>
                  <p className="mb-0 text-slate-300 small">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-11 col-md-8 col-lg-5">
          <div className="card border-0 shadow-lg rounded-4 bg-slate-900/80 backdrop-blur text-slate-100">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-4">
                <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-indigo-500 shadow-lg p-3 mb-3">
                  <i className="fa-solid fa-user-lock fa-lg text-white" aria-hidden="true"></i>
                </span>
                <h1 className="h3 fw-bold text-white mb-1">Lo que está pasando ahora</h1>
                <p className="text-slate-300 mb-0">Ingresa para personalizar tu experiencia de noticias.</p>
              </div>

              <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
                <div>
                  <label htmlFor="email" className="form-label text-slate-300 fw-semibold">
                    Correo electrónico
                  </label>
                  <input
                    id="email"
                    className="form-control form-control-lg bg-slate-950/60 border-slate-700 text-slate-100 placeholder-slate-500"
                    type="email"
                    placeholder="tu@correo.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="password" className="form-label text-slate-300 fw-semibold">
                    Contraseña
                  </label>
                  <input
                    id="password"
                    className="form-control form-control-lg bg-slate-950/60 border-slate-700 text-slate-100 placeholder-slate-500"
                    type="password"
                    placeholder="********"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button
                  className="btn btn-primary btn-lg w-100 d-flex align-items-center justify-content-center gap-2 shadow-lg bg-gradient-to-r from-indigo-500 to-sky-500 border-0"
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

                <p className="form-text text-center text-slate-400">
                  Al continuar, aceptas nuestros <span className="text-slate-200 fw-semibold">Términos</span> y la
                  <span className="text-slate-200 fw-semibold"> Política de privacidad</span>.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
