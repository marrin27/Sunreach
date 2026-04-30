import { appendReturnToQuery, resolveSafeReturnPath } from "../../navigation/nextNavigationContract";
import { HOME_PATH } from "../helpers/routePaths";
import { buildProfilePath } from "../helpers/viewRouteHelpers";
import { normalizeProfileHandle } from "../../../../shared/repositories/profile/normalizers";
import { hasProfileHandle } from "../../../../shared/repositories/profile/selectors";

function normalizeHandle(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.replace(/^@+/, "");
}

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
