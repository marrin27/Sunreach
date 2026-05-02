// Capa de acceso a dominio: concentra la lectura del buscador.
import {
  SEARCH_PEOPLE_RESULTS_DATASET,
  SEARCH_NEWS_RESULTS_DATASET,
} from "../../../mockData/search";
import { SEARCH_SUGGESTION_QUICK_ACTIONS } from "../config/searchSuggestionQuickActions.config";
import { getProfileByHandle } from "../../../repositories/profile/selectors";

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


function hydrateSearchNews(news) {
  const profile = getProfileByHandle(news.handle, news) ?? news;

  return {
    ...news,
    displayName: profile.displayName ?? news.displayName,
    handle: profile.handle ?? news.handle,
    initials: profile.initials ?? news.initials,
    avatarUrl: profile.avatarUrl ?? news.avatarUrl ?? null,
    avatarColor: profile.avatarColor ?? news.avatarColor,
  };
}

export function getSearchPeopleResults() {
  return SEARCH_PEOPLE_RESULTS_DATASET.map(hydrateSearchPerson);
}

export function getSearchSuggestionProfiles() {
  return getSearchPeopleResults().slice(0, 4);
}

export function getSearchNewsResults() {
  return SEARCH_NEWS_RESULTS_DATASET.map(hydrateSearchNews);
}

export function getSearchSuggestionQuickActions() {
  return SEARCH_SUGGESTION_QUICK_ACTIONS;
}

export const SEARCH_PEOPLE_RESULTS = getSearchPeopleResults();
export const SEARCH_NEWS_RESULTS = getSearchNewsResults();
export const SEARCH_SUGGESTION_PROFILES = getSearchSuggestionProfiles();
export { SEARCH_SUGGESTION_QUICK_ACTIONS };
