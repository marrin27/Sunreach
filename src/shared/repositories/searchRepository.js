// Capa de acceso a dominio: concentra la lectura del buscador.
import * as searchData from "../data/search";

export function getSearchPeopleResults() {
  return searchData.SEARCH_PEOPLE_RESULTS;
}

export function getSearchSuggestionProfiles() {
  return searchData.SEARCH_SUGGESTION_PROFILES;
}

export function getSearchSuggestionQuickActions() {
  return searchData.SEARCH_SUGGESTION_QUICK_ACTIONS;
}

export const SEARCH_PEOPLE_RESULTS = searchData.SEARCH_PEOPLE_RESULTS;
export const SEARCH_SUGGESTION_PROFILES = searchData.SEARCH_SUGGESTION_PROFILES;
export const SEARCH_SUGGESTION_QUICK_ACTIONS = searchData.SEARCH_SUGGESTION_QUICK_ACTIONS;
