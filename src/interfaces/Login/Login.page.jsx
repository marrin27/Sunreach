import { useState } from "react";
import styles from "./Login.module.css";
import { loginWithEmail } from "./login.api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = email.trim() && password.trim();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true); setError("");
    try {
      const res = await loginWithEmail({ email, password });
      localStorage.setItem("token", res.token);
      alert("Login correcto"); // más adelante: redirigir a /news
    } catch (err) {
      setError(err.message || "Error de autenticación");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.left}>
        <svg className={styles.logoX} viewBox="0 0 120 120" aria-hidden="true">
          <path d="M10 110 L50 60 L12 10 H30 L70 60 L108 110 H90 L60 75 L32 110 Z" fill="currentColor"/>
        </svg>
      </div>

      <div className={styles.right}>
        <div className={styles.card}>
          <h1 className={styles.title}>Lo que está pasando ahora</h1>
          <h2 className={styles.subtitle}>Inicia sesión</h2>

          <form onSubmit={handleSubmit} noValidate>
            <input
              className={styles.input}
              type="email"
              placeholder="Correo electrónico"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className={styles.input}
              type="password"
              placeholder="Contraseña"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              className={styles.buttonPrimary}
              type="submit"
              disabled={!canSubmit || loading}
            >
              {loading ? "Entrando…" : "Iniciar sesión"}
            </button>
            {error && <div className={styles.meta} role="alert">{error}</div>}
            <p className={styles.meta}>
              Al continuar, aceptas nuestros Términos y la Política de privacidad.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
