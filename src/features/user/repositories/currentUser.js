import { readClientAuthUser } from "@/application/auth/authSession";
import { getInitials } from "@/utils/text";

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
