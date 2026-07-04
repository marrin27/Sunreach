import es from "./locales/es/index";
import en from "./locales/en/index";
import fr from "./locales/fr/index";

/**
 * Supported locales for the application.
 * @type {Array<string>}
 */
export const SUPPORTED_LOCALES = ["es", "en", "fr"];

/**
 * Default locale for the application.
 * @type {string}
 */
export const DEFAULT_LOCALE = "en";

/**
 * Storage key for saving the user's selected locale.
 * @type {string}
 */
export const I18N_STORAGE_KEY = "app_noticias.interface_locale";

/**
 * Internationalization resources for all supported locales.
 * @type {Object<string, Object>}
 */
export const i18nResources = {
  es,
  en,
  fr,
};
