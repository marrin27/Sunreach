import { appendReturnToQuery, resolveSafeReturnPath } from "@/application/navigation/query";
import { HOME_PATH } from "@/application/navigation/paths";
import { buildProfilePath } from "@/application/navigation/viewPaths";
import { normalizeProfileHandle } from "@/repositories/profile/normalizers";
import { hasProfileHandle } from "@/repositories/profile/selectors";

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
 * The target is only produced when the normalized handle exists in the profile
 * repository, which prevents UI cards from navigating to invented identities.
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

  if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
    return null;
  }

  const profilePath = buildProfilePath(normalizedHandle);
  const currentPath = resolveSafeReturnPath(options.currentPath, options.fallbackPath ?? HOME_PATH);
  return appendReturnToQuery(profilePath, currentPath) ?? profilePath;
}
