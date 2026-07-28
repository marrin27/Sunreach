import { CURRENT_USER_HANDLE as CURRENT_USER_HANDLE_DATASET } from "../../../mockData/users";
import { getUserByHandle } from "./selectors";
import { normalizeUserShape } from "../../../contracts/normalizers";

/**
 * Fallback identity used if the configured current user cannot be resolved.
 * @type {Object}
 */
const FALLBACK_CURRENT_USER = normalizeUserShape({
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
});

/**
 * Current user handle used by mock-backed repositories.
 *
 * This module must stay deterministic during SSR hydration. Do not read
 * browser storage at module import time; authenticated user data is resolved by
 * auth/session flows and backend endpoints.
 *
 * @type {string}
 */
export const CURRENT_USER_HANDLE = CURRENT_USER_HANDLE_DATASET;

/**
 * Canonical current user user used by repository and UI defaults.
 * @type {Object}
 */
export const CURRENT_USER =
  getUserByHandle(CURRENT_USER_HANDLE, FALLBACK_CURRENT_USER) ??
  FALLBACK_CURRENT_USER;
