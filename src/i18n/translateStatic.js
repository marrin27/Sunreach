import { DEFAULT_LOCALE, i18nResources } from "./resources";

function getNestedValue(target, key) {
  return String(key)
    .split(".")
    .reduce((current, chunk) => (current && chunk in current ? current[chunk] : undefined), target);
}

function interpolate(message, params = {}) {
  return String(message).replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => params[key] ?? "");
}

export function translateStatic(key, params = {}, fallback = "", locale = DEFAULT_LOCALE) {
  const fromLocale = getNestedValue(i18nResources[locale], key);
  const fromDefault = getNestedValue(i18nResources[DEFAULT_LOCALE], key);
  const resolved = fromLocale ?? fromDefault ?? fallback ?? key;
  return interpolate(resolved, params);
}
