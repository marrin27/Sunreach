// Capa de acceso a dominio: concentra la lectura del buscador.
import {
  SEARCH_PEOPLE_RESULTS_DATASET,
  SEARCH_SUGGESTION_QUICK_ACTIONS,
} from "../domain/search";
import { getProfileByHandle } from "./profile/selectors";

function hydrateSearchPerson(entry) {
  const profile = getProfileByHandle(entry.handle, entry) ?? entry;

  return {
    id: profile.id ?? entry.handle,
    name: profile.displayName,
    displayName: profile.displayName,
    handle: profile.handle,
    initials: profile.initials,
    avatarUrl: profile.avatarUrl ?? null,
    avatarColor: profile.avatarColor,
    role: entry.role,
    bio: entry.bio ?? profile.bio ?? "",
  };
}

export function getSearchPeopleResults() {
  return SEARCH_PEOPLE_RESULTS_DATASET.map(hydrateSearchPerson);
}

export function getSearchSuggestionProfiles() {
  return getSearchPeopleResults().slice(0, 4);
}

export function getSearchSuggestionQuickActions() {
  return SEARCH_SUGGESTION_QUICK_ACTIONS;
}

export const SEARCH_PEOPLE_RESULTS = getSearchPeopleResults();
export const SEARCH_SUGGESTION_PROFILES = getSearchSuggestionProfiles();
export { SEARCH_SUGGESTION_QUICK_ACTIONS };
