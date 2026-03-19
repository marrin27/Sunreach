import { hydratePostCollection, hydrateProfileCollection } from "./hydration";
import { normalizeListShape } from "./normalizers";
import { hydrateProfileEntry } from "./profiles";
import {
  LISTS_FEATURED_SOURCE_BLUEPRINTS,
  LISTS_OVERVIEW_BLUEPRINTS,
} from "./entities/lists";

const hydrateListEntry = (list) => {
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
};

const LISTS_OVERVIEW_BASE = LISTS_OVERVIEW_BLUEPRINTS;

export const LISTS_OVERVIEW = LISTS_OVERVIEW_BASE.map(hydrateListEntry);

export const LISTS_FEATURED_SOURCES = hydrateProfileCollection(
  LISTS_FEATURED_SOURCE_BLUEPRINTS,
  hydrateProfileEntry
);
