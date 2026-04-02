import { DEFAULT_LOCALE, I18N_STORAGE_KEY } from "../i18n/resources";

const LOCALE_TO_INTL = {
  es: "es-ES",
  en: "en-US",
  fr: "fr-FR",
};

const formatterCache = new Map();

function getActiveLocale() {
  if (typeof window === "undefined") {
    return DEFAULT_LOCALE;
  }

  const storedLocale = window.localStorage.getItem(I18N_STORAGE_KEY);
  return LOCALE_TO_INTL[storedLocale] ? storedLocale : DEFAULT_LOCALE;
}

function getFormatter(locale, options) {
  const key = `${locale}:${JSON.stringify(options)}`;
  if (!formatterCache.has(key)) {
    const intlLocale = LOCALE_TO_INTL[locale] ?? LOCALE_TO_INTL[DEFAULT_LOCALE];
    formatterCache.set(key, new Intl.DateTimeFormat(intlLocale, options));
  }
  return formatterCache.get(key);
}

function ensureDateInstance(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatAbsoluteTime(value) {
  const date = ensureDateInstance(value);
  if (!date) {
    return "";
  }

  const locale = getActiveLocale();
  return getFormatter(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatRelativeTime(value, { now = Date.now() } = {}) {
  const date = ensureDateInstance(value);
  if (!date) {
    return "";
  }

  const diffInSeconds = Math.max(0, Math.round((now - date.getTime()) / 1000));

  if (diffInSeconds < 60) {
    return `${Math.max(diffInSeconds, 1)} s`;
  }

  const diffInMinutes = Math.round(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} m`;
  }

  const diffInHours = Math.round(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} h`;
  }

  const diffInDays = Math.round(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} d`;
  }

  const locale = getActiveLocale();
  const monthFormatter = getFormatter(locale, { day: "numeric", month: "short" });

  if (diffInDays < 365) {
    return monthFormatter.format(date);
  }

  const yearFormatter = getFormatter(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return yearFormatter.format(date);
}

export function formatNewsRelativeTimeLabel(value, fallback = "") {
  const relative = formatRelativeTime(value);
  if (relative) {
    return relative;
  }

  return fallback;
}

export function formatCreatedMonthYear(value) {
  const date = ensureDateInstance(value);
  if (!date) {
    return "";
  }

  const locale = getActiveLocale();
  return getFormatter(locale, { month: "short", year: "numeric" }).format(date);
}
