import { useState } from "react";

import { highlights } from "./Login.data";
import { loginWithEmail } from "./login.api";

export default function LoginPage({ onLogin } = {}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = Boolean(email.trim() && password.trim());

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError("");

    try {
      const response = await loginWithEmail({ email, password });
      localStorage.setItem("token", response.token);
      if (typeof onLogin === "function") {
        onLogin(response.user);
      }
    } catch (err) {
      setError(err.message || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 lg:flex-row lg:items-center">
        <div className="flex-1 space-y-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary text-2xl text-white shadow-lg shadow-brand-primary/40">
              <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
            </span>
            <div>
              <p className="text-sm uppercase tracking-wide text-slate-400">
                Noticias 24/7
              </p>
              <h1 className="text-3xl font-bold text-white">
                Información confiable para tomar mejores decisiones
              </h1>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map((item) => (
              <article
                key={item.title}
                className="flex gap-3 rounded-3xl border border-slate-800/60 bg-slate-900/50 p-5 shadow-brand-card"
              >
                <span className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-primary/30 text-lg text-brand-primary">
                  <i className={`fa-solid ${item.icon}`} aria-hidden="true"></i>
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-white">{item.title}</h2>
                  <p className="text-sm text-slate-300">{item.description}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Usuarios destacados hoy
            </p>
            <div className="flex flex-wrap gap-2">
              {["Analistas", "Reporteros", "Curadores", "Productores"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-900/60 px-4 py-2 text-sm font-semibold text-slate-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="rounded-3xl border border-slate-800/60 bg-slate-900/60 p-8 shadow-brand-card">
            <div className="mb-6 text-center">
              <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-primary text-2xl text-white shadow-lg shadow-brand-primary/40">
                <i className="fa-solid fa-user-lock" aria-hidden="true"></i>
              </span>
              <h2 className="text-2xl font-semibold text-white">Inicia sesión</h2>
              <p className="text-sm text-slate-400">
                Personaliza tu portada con las noticias y fuentes que más te importan.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-semibold text-slate-300">
                  Correo electrónico
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="tu@correo.com"
                  className="w-full rounded-2xl border border-slate-800/70 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/60"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-semibold text-slate-300">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="********"
                    className="w-full rounded-2xl border border-slate-800/70 bg-slate-950/60 px-4 py-3 pr-28 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/60"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-3 my-auto inline-flex items-center rounded-full bg-slate-900/70 px-3 py-1 text-xs font-semibold text-slate-300 transition hover:text-white"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-slate-300">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="form-check-input rounded border-slate-700 bg-slate-900/70"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  Recordarme en este dispositivo
                </label>
                <button type="button" className="text-brand-primary hover:text-brand-primary-dark">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {error ? (
                <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={!canSubmit || loading}
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Entrando…
                  </span>
                ) : (
                  "Entrar"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
