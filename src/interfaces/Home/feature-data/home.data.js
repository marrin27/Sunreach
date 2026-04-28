import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { LISTS_FEATURED_SOURCES } from "../../../features/lists/repositories/listRepository";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";

const FALLBACK_CURRENT_USER = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

export const CURRENT_USER =
  getProfileByHandle(CURRENT_PROFILE_HANDLE, FALLBACK_CURRENT_USER) ??
  FALLBACK_CURRENT_USER;

export const HOME_SOURCES = LISTS_FEATURED_SOURCES;
