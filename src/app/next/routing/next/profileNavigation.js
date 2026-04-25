import { appendReturnToQuery, resolveSafeReturnPath } from "../../navigation/nextNavigationContract";
import { buildProfilePath } from "../helpers/viewRouteHelpers";

function normalizeHandle(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.replace(/^@+/, "");
}

export function buildProfileNavigationPath(profile, options = {}) {
  const profileHandle = normalizeHandle(profile?.handle ?? profile?.createdBy?.handle ?? null);
  if (!profileHandle) {
    return null;
  }

  const profilePath = buildProfilePath(profileHandle);
  const currentPath = resolveSafeReturnPath(options.currentPath, options.fallbackPath ?? "/home");
  return appendReturnToQuery(profilePath, currentPath) ?? profilePath;
}

