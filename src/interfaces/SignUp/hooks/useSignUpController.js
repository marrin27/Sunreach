import { useMemo, useState } from "react";
import {
  clearClientAuthSession,
  persistClientAuthSession,
} from "@/application/auth/authSession";
import { fetchAuthenticatedUser } from "@/application/auth/authApi";
import { useI18n } from "@/i18n/I18nContext";
import {
  signUpRequest,
  validateHandle,
  validateEmail,
  validatePassword,
} from "../feature-data";

/**
 * Controla el formulario de registro y el flujo de envío.
 *
 * @param {object} [params]
 * @param {Function} [params.onSignUp] Callback ejecutado tras el registro exitoso.
 * @param {Function} [params.onNavigateToLogin] Callback para navegar a login.
 * @returns {object} Modelo de vista del registro y acciones.
 */
export function useSignUpController({ onSignUp, onNavigateToLogin } = {}) {
  const { t } = useI18n();
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Validaciones locales para feedback en tiempo real
  const handleValidation = useMemo(
    () => (handle ? validateHandle(handle) : { valid: true }),
    [handle]
  );

  const emailValidation = useMemo(
    () => (email ? validateEmail(email) : { valid: true }),
    [email]
  );

  const passwordValidation = useMemo(
    () => (password ? validatePassword(password) : { valid: true }),
    [password]
  );

  const passwordMatchValidation = useMemo(
    () => ({
      valid: !passwordConfirm || password === passwordConfirm,
      error: !passwordConfirm || password === passwordConfirm ? "" : "signup.errors.passwordMismatch",
    }),
    [password, passwordConfirm]
  );

  // Verifica si el formulario es válido para envío
  const canSubmit = useMemo(
    () =>
      Boolean(
        handle.trim() &&
          email.trim() &&
          password &&
          passwordConfirm &&
          agreeTerms &&
          handleValidation.valid &&
          emailValidation.valid &&
          passwordValidation.valid &&
          passwordMatchValidation.valid
      ),
    [
      handle,
      email,
      password,
      passwordConfirm,
      agreeTerms,
      handleValidation,
      emailValidation,
      passwordValidation,
      passwordMatchValidation,
    ]
  );

  async function handleSubmit(event) {
    event?.preventDefault();

    if (!canSubmit) {
      return;
    }

    setLoading(true);
    setError("");
    setFieldErrors({});
    clearClientAuthSession();

    try {
      const res = await signUpRequest({
        handle,
        email,
        password,
        passwordConfirm,
      });

      persistClientAuthSession(res, { remember: true });
      const verifiedUser = await fetchAuthenticatedUser();
      persistClientAuthSession(
        { ...res, user: verifiedUser },
        { remember: true }
      );

      onSignUp?.(verifiedUser);
    } catch (err) {
      clearClientAuthSession();

      // Determina si es un error de campo específico
      const errorKey = err?.messageKey || err?.message || "signup.errors.registration";

      if (
        errorKey === "signup.errors.invalidHandle" ||
        errorKey === "signup.errors.handleAlreadyTaken"
      ) {
        setFieldErrors((prev) => ({ ...prev, handle: t(errorKey) }));
      } else if (
        errorKey === "signup.errors.invalidEmail" ||
        errorKey === "signup.errors.emailAlreadyTaken"
      ) {
        setFieldErrors((prev) => ({ ...prev, email: t(errorKey) }));
      } else if (
        errorKey === "signup.errors.invalidPassword" ||
        errorKey === "signup.errors.weakPassword" ||
        errorKey === "signup.errors.passwordMismatch"
      ) {
        setFieldErrors((prev) => ({ ...prev, password: t(errorKey) }));
      } else {
        setError(t(errorKey));
      }
    } finally {
      setLoading(false);
    }
  }

  return {
    form: {
      handle,
      email,
      password,
      passwordConfirm,
      showPassword,
      showPasswordConfirm,
      agreeTerms,
      loading,
      error,
      fieldErrors,
      canSubmit,
    },
    validations: {
      handle: handleValidation,
      email: emailValidation,
      password: passwordValidation,
      passwordConfirm: passwordMatchValidation,
    },
    actions: {
      setHandle,
      setEmail,
      setPassword,
      setPasswordConfirm,
      setAgreeTerms,
      togglePasswordVisibility: () => setShowPassword((current) => !current),
      togglePasswordConfirmVisibility: () =>
        setShowPasswordConfirm((current) => !current),
      handleSubmit,
      navigateToLogin: onNavigateToLogin,
    },
    t,
  };
}
