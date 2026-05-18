import { useMemo, useState } from "react";
import {
  clearClientAuthSession,
  persistClientAuthToken,
} from "@/application/auth/authSession";
import { useI18n } from "@/i18n/I18nContext";
import { LOGIN_HIGHLIGHTS, loginRequest } from "../feature-data";

/**
 * Owns login form state and the mock credential submit flow.
 *
 * @param {object} [params]
 * @param {Function} [params.onLogin] Callback fired after successful login.
 * @returns {object} Login view model and actions.
 */
export function useLoginController({ onLogin } = {}) {
  const { t } = useI18n();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const highlights = useMemo(
    () =>
      LOGIN_HIGHLIGHTS.map((item) => ({
        ...item,
        title: t(item.titleKey),
        description: t(item.descriptionKey),
      })),
    [t]
  );

  const featuredTags = useMemo(
    () => [
      t("login.featuredTags.analysts"),
      t("login.featuredTags.reporters"),
      t("login.featuredTags.curators"),
      t("login.featuredTags.producers"),
    ],
    [t]
  );

  const canSubmit = Boolean(identifier.trim() && password.trim().length >= 8);

  async function handleSubmit(event) {
    event?.preventDefault();
    if (!canSubmit) {
      return;
    }

    setLoading(true);
    setError("");
    clearClientAuthSession();

    try {
      const res = await loginRequest({ identifier, password });
      persistClientAuthToken(res.token, { remember: rememberMe, user: res.user });
      onLogin?.(res.user);
    } catch (err) {
      setError(err?.messageKey ? t(err.messageKey) : err?.message || t("login.errors.auth"));
    } finally {
      setLoading(false);
    }
  }

  return {
    form: {
      identifier,
      password,
      showPassword,
      rememberMe,
      loading,
      error,
      canSubmit,
    },
    highlights,
    featuredTags,
    actions: {
      setIdentifier,
      setPassword,
      setRememberMe,
      togglePasswordVisibility: () => setShowPassword((current) => !current),
      handleSubmit,
    },
    t,
  };
}
