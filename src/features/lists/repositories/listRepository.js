// Capa de acceso a dominio para listas.
import {
  LISTS_FEATURED_SOURCES_DATASET,
  LISTS_OVERVIEW_DATASET,
} from "../../../mockData/lists";
import { hydrateNewsCollection, hydrateProfileCollection } from "../../../repositories/shared/hydration";
import { normalizeListShape } from "../../../repositories/shared/normalizers";
import { hydrateProfileEntry } from "../../../repositories/profile/selectors";

function hydrateListEntry(list) {
  const hydratedList = {
    ...list,
    routeId: String(list.routeId ?? list.id),
    createdBy: {
      ...list.createdBy,
      ...hydrateProfileEntry(list.createdBy),
    },
    news: hydrateNewsCollection(list.news, hydrateProfileEntry),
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
