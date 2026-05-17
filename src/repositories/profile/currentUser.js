import { readClientAuthUser } from "@/application/auth/authSession";
import { CURRENT_PROFILE_HANDLE as CURRENT_PROFILE_HANDLE_DATASET } from "../../mockData/profiles";
import { getProfileByHandle } from "./selectors";
import { normalizeProfileShape } from "../shared/normalizers";

/**
 * Fallback identity used if the configured current profile cannot be resolved.
 * @type {Object}
 */
const FALLBACK_CURRENT_USER = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

const STORED_CURRENT_USER = normalizeProfileShape(readClientAuthUser() ?? {});

/**
 * Current profile handle resolved from the authenticated session when present.
 * @type {string}
 */
export const CURRENT_PROFILE_HANDLE = STORED_CURRENT_USER.handle || CURRENT_PROFILE_HANDLE_DATASET;

/**
 * Canonical current user profile used by repository and UI defaults.
 * @type {Object}
 */
export const CURRENT_USER =
  (STORED_CURRENT_USER.handle ? STORED_CURRENT_USER : null) ??
  getProfileByHandle(CURRENT_PROFILE_HANDLE, FALLBACK_CURRENT_USER) ??
  FALLBACK_CURRENT_USER;
