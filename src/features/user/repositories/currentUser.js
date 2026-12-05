import { readClientAuthUser } from "@/application/auth/authSession";
import { getInitials } from "@/utils/text";

/**
 * Returns whether a handle belongs to the logged-in user.
 *
 * Compares normalized handles (case-insensitive, without a leading `@`).
 *
 * @param {string|null|undefined} handle - Handle to test.
 * @returns {boolean} True when the handle is the current user's.
 */
export function isCurrentUserHandle(handle) {
  const normalize = (value) => String(value ?? "").trim().replace(/^@+/, "").toLowerCase();
  const target = normalize(handle);
  if (!target) return false;
  return normalize(readClientAuthUser()?.handle) === target;
}

/**
 * Resolves the current user identity.
 *
 * It reads the authenticated session snapshot populated by
 * `useBootstrapSession` after `GET /auth/me`. `AuthBootstrapGate`
 * (AppProviders.jsx) blocks rendering the whole app until that bootstrap
 * settles, so by the time any consumer calls this, the session is already
 * resolved (or the visitor is genuinely unauthenticated, in which case this
 * returns `null`).
 *
 * @returns {Object|null} Current user identity.
 */
export function getCurrentUser() {
  const user = readClientAuthUser();
  if (!user) return user;

  // initials are never trusted from stored/session data — same rule as every
  // other entity in the app — always re-derived here, once, so every
  // consumer of getCurrentUser() gets a correct value for free.
  return { ...user, initials: getInitials(user.displayName ?? "") };
}
