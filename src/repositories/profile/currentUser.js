import { CURRENT_PROFILE_HANDLE } from "../../mockData/profiles";
import { getProfileByHandle } from "./selectors";

const FALLBACK_CURRENT_USER = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

export const CURRENT_USER =
  getProfileByHandle(CURRENT_PROFILE_HANDLE, FALLBACK_CURRENT_USER) ??
  FALLBACK_CURRENT_USER;
