import {
  appendReturnToQuery,
  buildPathWithQuery,
  resolveSafeReturnPath,
} from "@/application/navigation/query";
import { HOME_PATH } from "@/application/navigation/paths";
import { buildProfilePath } from "@/application/navigation/viewPaths";
import { normalizeProfileHandle } from "@/repositories/profile/normalizers";

/**
 * Removes display-only handle syntax before profile normalization.
 *
 * @param {string} value - Raw handle candidate.
 * @returns {string|null} Handle without leading `@`, or null when empty.
 */
function normalizeHandle(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.replace(/^@+/, "");
}

/**
 * Builds a profile path with a safe return target.
 *
 * Profile navigation accepts full profile objects and nested creator payloads.
 * Backend feed authors can carry `userId`/`authorId` even when the handle is not
 * present in local fixtures, so a normalized handle is enough for routing and
 * the backend user id is forwarded as query state when available.
 *
 * @param {Object} profile - Profile-like object or entity with `createdBy`.
 * @param {Object} [options={}] - Navigation options.
 * @param {string} [options.currentPath] - Path to encode as `returnTo`.
 * @param {string} [options.fallbackPath] - Safe fallback when current path is invalid.
 * @returns {string|null} Profile path with return query, or null for unknown profiles.
 */
export function buildProfileNavigationPath(profile, options = {}) {
  const rawHandle = normalizeHandle(profile?.handle ?? profile?.createdBy?.handle ?? null);
  const normalizedHandle = normalizeProfileHandle(rawHandle);

  if (!normalizedHandle) {
    return null;
  }

  const userId =
    profile?.userId ??
    profile?.authorId ??
    profile?.createdBy?._id ??
    profile?._id ??
    null;
  const profilePath = buildPathWithQuery(buildProfilePath(normalizedHandle), {
    userId,
  });
  const currentPath = resolveSafeReturnPath(options.currentPath, options.fallbackPath ?? HOME_PATH);
  return appendReturnToQuery(profilePath, currentPath) ?? profilePath;
}

/**
 * Builds the sidebar route for the authenticated account profile.
 *
 * Auth user snapshots carry a backend profile id normalized as `id`; that id is
 * explicit here so Profile can call `/users/{user_id}` without treating generic
 * fixture ids as backend identities.
 *
 * @param {Object|null} authenticatedUser Public auth user snapshot.
 * @returns {string|null} Own-profile route with backend user id, or null.
 */
export function buildAuthenticatedProfileNavigationPath(authenticatedUser) {
  const rawHandle = normalizeHandle(authenticatedUser?.handle);
  const normalizedHandle = normalizeProfileHandle(rawHandle);
  const userId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();

  if (!normalizedHandle || !userId) {
    return null;
  }

  return buildPathWithQuery(buildProfilePath(normalizedHandle), { userId });
}
