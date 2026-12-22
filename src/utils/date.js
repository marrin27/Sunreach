import { DEFAULT_LOCALE, I18N_STORAGE_KEY } from "@/i18n/resources";

/**
 * App locale ids mapped to Intl locale ids.
 * @type {Object<string, string>}
 */
const LOCALE_TO_INTL = {
  es: "es-ES",
  en: "en-US",
  fr: "fr-FR",
};

/**
 * Cached Intl date/time formatters keyed by locale and options.
 * @type {Map<string, Intl.DateTimeFormat>}
 */
const formatterCache = new Map();

/**
 * Reads the active locale from browser storage with SSR fallback.
 *
 * @returns {string} Supported app locale id.
 */
function getActiveLocale() {
  if (typeof window === "undefined") {
    return DEFAULT_LOCALE;
  }

  const storedLocale = window.localStorage.getItem(I18N_STORAGE_KEY);
  return LOCALE_TO_INTL[storedLocale] ? storedLocale : DEFAULT_LOCALE;
}

/**
 * Returns a cached date formatter for locale and options.
 *
 * @param {string} locale - App locale id.
 * @param {Object} options - Intl.DateTimeFormat options.
 * @returns {Intl.DateTimeFormat} Cached formatter instance.
 */
function getFormatter(locale, options) {
  const key = `${locale}:${JSON.stringify(options)}`;
  if (!formatterCache.has(key)) {
    const intlLocale = LOCALE_TO_INTL[locale] ?? LOCALE_TO_INTL[DEFAULT_LOCALE];
    formatterCache.set(key, new Intl.DateTimeFormat(intlLocale, options));
  }
  return formatterCache.get(key);
}

/**
 * Converts a value into a valid Date instance.
 *
 * @param {*} value - Date-like value.
 * @returns {Date|null} Valid Date or null.
 */
function ensureDateInstance(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Formats a date as an absolute timestamp.
 *
 * @param {*} value - Date-like value.
 * @returns {string} Localized absolute timestamp or empty string.
 */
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

/**
 * Formats a date as a compact relative post timestamp.
 *
 * @param {*} value - Date-like value.
 * @param {Object} [options={}] - Formatting options.
 * @param {number} [options.now=Date.now()] - Reference time.
 * @returns {string} Relative label or localized date label.
 */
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

/**
 * Formats a news relative time label with fallback text.
 *
 * @param {*} value - Date-like value.
 * @param {string} [fallback=""] - Fallback label.
 * @returns {string} Relative time label or fallback.
 */
export function formatNewsRelativeTimeLabel(value, fallback = "") {
  const relative = formatRelativeTime(value);
  if (relative) {
    return relative;
  }

  return fallback;
}

/**
 * Formats a date as month and year.
 *
 * @param {*} value - Date-like value.
 * @returns {string} Localized month/year label or empty string.
 */
export function formatCreatedMonthYear(value) {
  const date = ensureDateInstance(value);
  if (!date) {
    return "";
  }

  const locale = getActiveLocale();
  return getFormatter(locale, { month: "short", year: "numeric" }).format(date);
}

/**
 * English month names mapped to month index (0-11).
 * @type {Object<string, number>}
 */
const ENGLISH_MONTH_INDEX = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

/**
 * Formats a user's join date using i18n translation.
 * Expects structured data: { month: "September", year: 2019 }
 *
 * @param {Object} joined - Structured join data with month (English name) and year.
 * @param {Function} t - Translation function from I18nContext.
 * @returns {string} Localized "Joined in [month] [year]" string or empty string.
 */
export function formatJoinedLabel(joined, t) {
  if (!joined || typeof joined !== "object" || !joined.month || !joined.year) {
    return "";
  }

  const monthIndex = ENGLISH_MONTH_INDEX[joined.month.toLowerCase()];
  const year = Number(joined.year);

  if (!Number.isInteger(monthIndex) || Number.isNaN(year)) {
    return "";
  }

  const monthLabel = t(`months.${monthIndex}`, {}, joined.month);
  return t("profile.joinedOn", { month: monthLabel, year }, "Joined in {{month}} {{year}}");
}
