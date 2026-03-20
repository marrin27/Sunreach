// Capa de acceso a dominio: desacopla a la UI del origen mock actual.
import * as followingData from "../data/following";

export function getFollowingProfiles() {
  return followingData.FOLLOWING_PROFILES;
}

export function getFollowingSuggestions() {
  return followingData.FOLLOWING_SUGGESTIONS;
}

export const FOLLOWING_PROFILES = followingData.FOLLOWING_PROFILES;
export const FOLLOWING_SUGGESTIONS = followingData.FOLLOWING_SUGGESTIONS;
