/**
 * Domain access layer for Following data.
 *
 * The UI consumes hydrated profile records from this module instead of reading
 * mock datasets directly, keeping Following aligned with the canonical profile
 * repository.
 */
import {
  FOLLOWING_PROFILES_DATASET,
  FOLLOWING_SUGGESTIONS_DATASET,
} from "../../../mockData/following";
import { hydrateProfileEntry } from "../../../repositories/profile/selectors";

/**
 * Retrieves profiles followed by the current user.
 *
 * @returns {Array<Object>} Hydrated profile records for the Following view.
 */
export function getFollowingProfiles() {
  return FOLLOWING_PROFILES_DATASET.map((profile) => ({
    ...profile,
    ...hydrateProfileEntry(profile),
  }));
}

/**
 * Retrieves suggested profiles for the Following view.
 *
 * @returns {Array<Object>} Hydrated suggested profile records.
 */
export function getFollowingSuggestions() {
  return FOLLOWING_SUGGESTIONS_DATASET.map((profile) => ({
    ...profile,
    ...hydrateProfileEntry(profile),
  }));
}

/**
 * Static hydrated following profile snapshot.
 * @type {Array<Object>}
 */
export const FOLLOWING_PROFILES = getFollowingProfiles();

/**
 * Static hydrated following suggestion snapshot.
 * @type {Array<Object>}
 */
export const FOLLOWING_SUGGESTIONS = getFollowingSuggestions();
