// Capa de acceso a dominio para listas.
import {
  LISTS_FEATURED_SOURCES_DATASET,
  LISTS_OVERVIEW_DATASET,
} from "../domain/lists";
import { hydratePostCollection, hydrateProfileCollection } from "./utils/hydration";
import { normalizeListShape } from "./utils/normalizers";
import { hydrateProfileEntry } from "./profile/selectors";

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
