import { DEFAULT_LOCALE, i18nResources } from "./resources";

function getNestedValue(target, key) {
  return String(key)
    .split(".")
    .reduce((current, chunk) => (current && chunk in current ? current[chunk] : undefined), target);
}

function interpolate(message, params = {}) {
  return String(message).replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => params[key] ?? "");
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
  const fromLocale = getNestedValue(i18nResources[locale], key);
  const fromDefault = getNestedValue(i18nResources[DEFAULT_LOCALE], key);
  const resolved = fromLocale ?? fromDefault ?? fallback ?? key;
  return interpolate(resolved, params);
}
