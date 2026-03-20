// Capa de acceso a dominio para listas.
import * as listsData from "../data/lists";

export function getListsOverview() {
  return listsData.LISTS_OVERVIEW;
}

export function findListById(id) {
  if (!id) return null;

  return listsData.LISTS_OVERVIEW.find((list) => String(list.id) === String(id)) ?? null;
}

export function getFeaturedSources() {
  return listsData.LISTS_FEATURED_SOURCES;
}

export const LISTS_OVERVIEW = listsData.LISTS_OVERVIEW;
export const LISTS_FEATURED_SOURCES = listsData.LISTS_FEATURED_SOURCES;
