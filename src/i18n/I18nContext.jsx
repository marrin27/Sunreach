import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  I18N_STORAGE_KEY,
  i18nResources,
  SUPPORTED_LOCALES,
} from "./resources";
import { interpolate, resolveTranslationValue } from "./translation";

/**
 * I18nContext provides internationalization and localization utilities.
 * 
 * Manages:
 * - Current locale/language setting
 * - Translation key resolution with nested object support
 * - Parameter interpolation in translated strings
 * - Locale persistence via localStorage
 * 
 * @example
 * const { t, locale, setLocale } = useI18n();
 * const greeting = t('messages.greeting', { name: 'John' });
 */
const I18nContext = createContext(null);

function readPersistedLocale() {
  if (typeof window === "undefined") {
    return null;
  }

  const persisted = window.localStorage.getItem(I18N_STORAGE_KEY);
  if (persisted && SUPPORTED_LOCALES.includes(persisted)) {
    return persisted;
  }

  return null;
}

export function I18nProvider({ children }) {
  const [locale, setLocaleState] = useState(DEFAULT_LOCALE);

  useEffect(() => {
    const persistedLocale = readPersistedLocale();
    if (persistedLocale) {
      setLocaleState(persistedLocale);
    }
  }, []);

  const setLocale = useCallback((nextLocale) => {
    if (!SUPPORTED_LOCALES.includes(nextLocale)) {
      return;
    }

    setLocaleState(nextLocale);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(I18N_STORAGE_KEY, nextLocale);
    }
  }, []);

  const t = useCallback(
    (key, params = {}, fallback = "") => {
      const fromLocale = resolveTranslationValue(i18nResources[locale], key, params);
      const fromDefault = resolveTranslationValue(i18nResources[DEFAULT_LOCALE], key, params);
      const resolved = fromLocale ?? fromDefault ?? fallback ?? key;
      return interpolate(resolved, params);
    },
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
      supportedLocales: SUPPORTED_LOCALES,
    }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

const FALLBACK_I18N = {
  locale: "en",
  t: (key, _params, fallback) => fallback ?? key,
};

/**
 * Like `useI18n`, but returns an inert translator (fallback text only) when no
 * `I18nProvider` is mounted. Use it in small shared leaves that may render in
 * isolation, such as notices and badges.
 *
 * @returns {{locale: string, t: Function}} Context value or the fallback translator.
 */
export function useOptionalI18n() {
  return useContext(I18nContext) ?? FALLBACK_I18N;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return context;
}
