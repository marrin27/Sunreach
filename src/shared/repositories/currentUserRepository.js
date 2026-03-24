import { CURRENT_PROFILE_HANDLE } from "../domain/profiles";
import { getProfileByHandle } from "./profile/selectors";

const FALLBACK_CURRENT_USER = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
  avatarUrl: null,
};

export function getCurrentUserProfile() {
  return getProfileByHandle(CURRENT_PROFILE_HANDLE, FALLBACK_CURRENT_USER) ?? FALLBACK_CURRENT_USER;
}

export const CURRENT_USER_PROFILE = getCurrentUserProfile();
export const CURRENT_USER_INITIALS = CURRENT_USER_PROFILE.initials ?? "TU";
export const CURRENT_USER_AVATAR_URL = CURRENT_USER_PROFILE.avatarUrl ?? "";
