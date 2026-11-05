/**
 * Domain access layer for Lists data.
 *
 * This repository hydrates raw list mock data into the shared list and news
 * contracts before any interface consumes it.
 */
import { LISTS_FEATURED_SOURCES_DATASET } from "./lists.featuredSources.mock";
import { LISTS_OVERVIEW_DATASET } from "./lists.overview.mock";
import { isArrayPayload, isObjectPayload,resolveApiOrMock } from "@/api/apiRepository";
import { hydrateNewsCollection, hydrateUserCollection } from "@/contracts/hydration";
import { normalizeListShape } from "@/contracts/normalizers";
import { hydrateUserEntry } from "../../user/repositories/selectors";

/**
 * Hydrates one list overview entry into the canonical list shape.
 *
 * Creator and nested news identities are resolved through user hydration, and
 * the final object is normalized through the shared list normalizer.
 *
 * @param {Object} list - Raw list record from the mock dataset.
 * @returns {Object} Hydrated and normalized list record.
 */
function hydrateListEntry(list) {
  const hydratedList = {
    ...list,
    routeId: String(list.routeId ?? list.id),
    createdBy: {
      ...list.createdBy,
      ...hydrateUserEntry(list.createdBy),
    },
    news: hydrateNewsCollection(list.news, hydrateUserEntry),
  };

  return normalizeListShape(hydratedList);
}

/**
 * Retrieves every list shown in the Lists overview.
 *
 * @returns {Array<Object>} Hydrated list records with nested hydrated news.
 */
export function getListsOverview() {
  return LISTS_OVERVIEW_DATASET.map(hydrateListEntry);
}

/**
 * Retrieves lists from the configured backend or the local mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated list records.
 */
export function listListsOverview() {
  return resolveApiOrMock({
    path: "/lists",
    mockResolver: getListsOverview,
    validate: (data) => isArrayPayload(data) || (isObjectPayload(data) && isArrayPayload(data.items)),
    domain: "lists",
  }).then((payload) => (Array.isArray(payload) ? payload : payload.items));
}

/**
 * Finds a hydrated list by id.
 *
 * @param {string|number} id - List id to resolve.
 * @returns {Object|null} Hydrated list record, or null when not found.
 */
export function findListById(id) {
  if (!id) return null;

  return getListsOverview().find((list) => String(list.id) === String(id)) ?? null;
}

/**
 * Retrieves featured source users used by the Lists aside.
 *
 * @returns {Array<Object>} Hydrated featured source user entries.
 */
export function getFeaturedSources() {
  return hydrateUserCollection(
    LISTS_FEATURED_SOURCES_DATASET,
    hydrateUserEntry
  );
}

/**
 * Retrieves featured list sources from the configured backend or mock data.
 *
 * @returns {Promise<Array<Object>>} Hydrated featured source entries.
 */
export function listFeaturedSources() {
  return resolveApiOrMock({
    path: "/featured-sources",
    mockResolver: getFeaturedSources,
    validate: (data) =>
      isArrayPayload(data) &&
      data.every(
        (source) =>
          isObjectPayload(source) &&
          (typeof source.id === "string" || typeof source.id === "number") &&
          typeof source.handle === "string" &&
          typeof source.displayName === "string" &&
          typeof source.initials === "string" &&
          (source.avatarUrl === null || typeof source.avatarUrl === "string") &&
          typeof source.bio === "string"
      ),
    domain: "lists",
  });
}

/**
 * Static hydrated Lists overview snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const LISTS_OVERVIEW = getListsOverview();

/**
 * Static hydrated featured source snapshot for the Lists aside.
 * @type {Array<Object>}
 */
export const LISTS_FEATURED_SOURCES = getFeaturedSources();
