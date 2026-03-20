// Capa de acceso a dominio para listas.
import {
  LISTS_FEATURED_SOURCES_DATASET,
  LISTS_OVERVIEW_DATASET,
} from "../domain/lists";
import { hydratePostCollection, hydrateProfileCollection } from "../domain/hydration";
import { normalizeListShape } from "../domain/normalizers";
import { hydrateProfileEntry } from "./profileRepository";

function hydrateListEntry(list) {
  const hydratedList = {
    ...list,
    routeId: String(list.routeId ?? list.id),
    createdBy: {
      ...list.createdBy,
      ...hydrateProfileEntry(list.createdBy),
    },
    posts: hydratePostCollection(list.posts, hydrateProfileEntry),
  };

  return normalizeListShape(hydratedList);
}

export function getListsOverview() {
  return LISTS_OVERVIEW_DATASET.map(hydrateListEntry);
}

export function findListById(id) {
  if (!id) return null;

  return getListsOverview().find((list) => String(list.id) === String(id)) ?? null;
}

export function getFeaturedSources() {
  return hydrateProfileCollection(
    LISTS_FEATURED_SOURCES_DATASET,
    hydrateProfileEntry
  );
}

export const LISTS_OVERVIEW = getListsOverview();
export const LISTS_FEATURED_SOURCES = getFeaturedSources();
