import {
  appendReturnToQuery,
  resolveSafeReturnPath,
} from "@/application/routing/query";
import { HOME_PATH, PROFILE_SELF_HANDLE } from "@/application/routing/paths";
import { buildProfilePath } from "@/application/routing/viewPaths";
import { normalizeUserHandle } from "@/features/user/repositories";

function normalizeHandle(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  return trimmed.replace(/^@+/, "");
}

/**
 * Exported frontend helper for buildProfileNavigationPath.
 * @returns {*} Module-specific result.
 */
export function buildProfileNavigationPath(profile, options = {}) {
  const rawHandle = normalizeHandle(profile?.handle ?? profile?.createdBy?.handle ?? null);
  const normalizedHandle = normalizeUserHandle(rawHandle);

  if (!normalizedHandle) {
    return null;
  }

  const profilePath = buildProfilePath(normalizedHandle);
  const currentPath = resolveSafeReturnPath(options.currentPath, options.fallbackPath ?? HOME_PATH);
  return appendReturnToQuery(profilePath, currentPath);
}

/**
 * Builds the sidebar route for the authenticated account profile.
 *
 * Falls back to the `/u/me` placeholder when the handle isn't known yet (e.g.
 * auth bootstrap hasn't resolved the user snapshot). `ProfilePage` renders a
 * dedicated retry state for that placeholder instead of the caller silently
 * doing nothing.
 *
 * @param {Object|null} authenticatedUser Public auth user snapshot.
 * @returns {string} Own-profile route, or the `/u/me` placeholder.
 */
export function buildAuthenticatedProfileNavigationPath(authenticatedUser) {
  const rawHandle = normalizeHandle(authenticatedUser?.handle);
  const normalizedHandle = normalizeUserHandle(rawHandle);

  if (!normalizedHandle) {
    return buildProfilePath(PROFILE_SELF_HANDLE);
  }

  return buildProfilePath(normalizedHandle);
}
