import { CURRENT_PROFILE_HANDLE as CURRENT_PROFILE_HANDLE_DATASET } from "../../mockData/profiles";
import { getProfileByHandle } from "./selectors";

/**
 * Fallback identity used if the configured current profile cannot be resolved.
 * @type {Object}
 */
const FALLBACK_CURRENT_USER = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

/**
 * Current profile handle configured by the mock profile dataset.
 * @type {string}
 */
export const CURRENT_PROFILE_HANDLE = CURRENT_PROFILE_HANDLE_DATASET;

/**
 * Canonical current user profile used by repository and UI defaults.
 * @type {Object}
 */
export const CURRENT_USER =
  getProfileByHandle(CURRENT_PROFILE_HANDLE, FALLBACK_CURRENT_USER) ??
  FALLBACK_CURRENT_USER;
