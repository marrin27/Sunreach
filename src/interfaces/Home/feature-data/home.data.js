import { LISTS_FEATURED_SOURCES } from "../../../features/lists/repositories/listRepository";
export { CURRENT_USER } from "../../../repositories/profile/currentUser";

/**
 * Featured source rail used by Home.
 *
 * Home reuses the list repository projection because these source rows are
 * already hydrated from real profiles and should remain consistent with Lists.
 *
 * @type {Array<Object>}
 */
export const HOME_SOURCES = LISTS_FEATURED_SOURCES;
