// Capa de acceso a dominio: desacopla a la UI del origen mock actual.
import {
  FOLLOWING_PROFILES_DATASET,
  FOLLOWING_SUGGESTIONS_DATASET,
} from "../../../shared/domain/following";
import { hydrateProfileEntry } from "../../../shared/repositories/profile/selectors";

export function getFollowingProfiles() {
  return FOLLOWING_PROFILES_DATASET.map((profile) => ({
    ...profile,
    ...hydrateProfileEntry(profile),
  }));
}

export function getFollowingSuggestions() {
  return FOLLOWING_SUGGESTIONS_DATASET.map((profile) => ({
    ...profile,
    ...hydrateProfileEntry(profile),
  }));
}

export const FOLLOWING_PROFILES = getFollowingProfiles();
export const FOLLOWING_SUGGESTIONS = getFollowingSuggestions();
