import { CANONICAL_USERS } from "@/dataSource/canonicalUsers";
import { listCanonicalNews } from "@/dataSource/canonicalFeeds";

const SEARCH_ROLE_BY_HANDLE = {
  "@laracampos": "Reportera de campo en Red Andina",
  "@marcosvidal": "Analista de datos en Radar Publico",
  "@nuriReporter": "Editora en Horizonte Diario",
  "@psinfiltro": "Productor ejecutivo en Senal Local",
  "@an_brussels": "Corresponsal en Ruta Internacional",
};

/**
 * Mock people search results derived from canonical users.
 *
 * @type {Array<Object>}
 */
export const SEARCH_PEOPLE_RESULTS_DATASET = CANONICAL_USERS.filter((user) =>
  Object.prototype.hasOwnProperty.call(SEARCH_ROLE_BY_HANDLE, user.handle)
).map((user) => ({
  handle: user.handle,
  role: SEARCH_ROLE_BY_HANDLE[user.handle],
  bio: user.bio,
}));

/**
 * Mock news search results derived from canonical posts.
 *
 * @type {Array<Object>}
 */
export const SEARCH_NEWS_RESULTS_DATASET = listCanonicalNews({ limit: 4 });
