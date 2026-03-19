import { LISTS_OVERVIEW, LISTS_FEATURED_SOURCES } from "../data/lists";

export function getListsOverview() {
  return LISTS_OVERVIEW;
}

export function findListById(id) {
  if (!id) return null;

  return LISTS_OVERVIEW.find((list) => String(list.id) === String(id)) ?? null;
}

export function getFeaturedSources() {
  return LISTS_FEATURED_SOURCES;
}
