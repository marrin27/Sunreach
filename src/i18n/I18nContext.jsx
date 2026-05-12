import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  I18N_STORAGE_KEY,
  i18nResources,
  SUPPORTED_LOCALES,
} from "./resources";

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

function getNestedValue(target, key) {
  return String(key)
    .split(".")
    .reduce((current, chunk) => (current && chunk in current ? current[chunk] : undefined), target);
}

function interpolate(message, params = {}) {
  return String(message).replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => params[key] ?? "");
}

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
      const fromLocale = getNestedValue(i18nResources[locale], key);
      const fromDefault = getNestedValue(i18nResources[DEFAULT_LOCALE], key);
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

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return context;
}
