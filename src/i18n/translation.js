import { DEFAULT_LOCALE, i18nResources } from "./resources";

/**
 * Exported frontend helper for getNestedValue.
 * @returns {*} Module-specific result.
 */
export function getNestedValue(target, key) {
  return String(key)
    .split(".")
    .reduce((current, chunk) => (current && chunk in current ? current[chunk] : undefined), target);
}

/**
 * Exported frontend helper for interpolate.
 * @returns {*} Module-specific result.
 */
export function interpolate(message, params = {}) {
  return String(message).replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => params[key] ?? "");
}

/**
 * Resolves a translation value, preferring a `_one`/`_other` plural variant
 * of `key` when `params.count` is present and that variant exists. Falls
 * back to the plain `key` untouched, so keys without plural variants keep
 * working exactly as before.
 *
 * Exported alongside `translateStatic` so `I18nContext.jsx` (the React
 * runtime) can reuse the exact same resolution logic instead of duplicating
 * it — this module has no React dependency, so it's the safe direction for
 * the import.
 */
export function resolveTranslationValue(resources, key, params) {
  // `pluralCount` lets callers interpolate a formatted `count` ("1.2K") while
  // still selecting the plural form from the real number.
  const pluralCount = typeof params?.pluralCount === "number" ? params.pluralCount : params?.count;
  if (typeof pluralCount === "number") {
    const pluralKey = `${key}${pluralCount === 1 ? "_one" : "_other"}`;
    const pluralValue = getNestedValue(resources, pluralKey);
    if (pluralValue !== undefined) {
      return pluralValue;
    }
  }
  return getNestedValue(resources, key);
}

/**
 * Translates a static key outside React components.
 *
 * This helper mirrors the runtime `t` fallback order for places that cannot
 * read `I18nContext`: requested locale, default locale, explicit fallback, then
 * the key itself.
 *
 * @param {string} key Dot-delimited i18n key.
 * @param {object} [params={}] Interpolation values for `{{token}}` placeholders.
 * @param {string} [fallback=""] Fallback copy when the key is missing.
 * @param {string} [locale=DEFAULT_LOCALE] Locale to resolve first.
 * @returns {string} Interpolated localized message.
 */
export function translateStatic(key, params = {}, fallback = "", locale = DEFAULT_LOCALE) {
  const fromLocale = resolveTranslationValue(i18nResources[locale], key, params);
  const fromDefault = resolveTranslationValue(i18nResources[DEFAULT_LOCALE], key, params);
  const resolved = fromLocale ?? fromDefault ?? fallback ?? key;
  return interpolate(resolved, params);
}
