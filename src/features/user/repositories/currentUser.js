import { CURRENT_USER_HANDLE as CURRENT_USER_HANDLE_DATASET } from "./user.mock";
import { resolveUserByHandle } from "./selectors";
import { isMockApiMode } from "@/api/httpClient";
import { readClientAuthUser } from "@/application/auth/authSession";
import { getInitials } from "@/utils/text";

/**
 * Mock current user handle — only for the mock dataset itself. Real
 * consumers must call `getCurrentUser()` instead of reading a handle
 * directly; that was the root cause of several identity bugs already
 * fixed across Home, Settings, and Forums.
 *
 * @type {string}
 */
export const MOCK_CURRENT_USER_HANDLE = CURRENT_USER_HANDLE_DATASET;

/**
 * Mock current user, used only when the app runs in mock API mode.
 * @type {Object}
 */
const MOCK_CURRENT_USER = resolveUserByHandle(MOCK_CURRENT_USER_HANDLE, { allowFallback: true, fallbackUser: {} });

/**
 * Resolves the current user identity.
 *
 * Real API mode reads the authenticated session snapshot populated by
 * `useBootstrapSession` after `GET /auth/me`. `AuthBootstrapGate`
 * (AppProviders.jsx) blocks rendering the whole app until that bootstrap
 * settles, so by the time any consumer calls this, the session is already
 * resolved (or the visitor is genuinely unauthenticated, in which case this
 * returns `null`). Mock API mode always returns the mock dataset user, since
 * there is no real session to read.
 *
 * @returns {Object|null} Current user identity.
 */
export function getCurrentUser() {
  const user = isMockApiMode() ? MOCK_CURRENT_USER : readClientAuthUser();
  if (!user) return user;

  // initials are never trusted from stored/session data — same rule as every
  // other entity in the app — always re-derived here, once, so every
  // consumer of getCurrentUser() gets a correct value for free.
  return { ...user, initials: getInitials(user.displayName ?? "") };
}