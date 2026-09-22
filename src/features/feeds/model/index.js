/**
 * Public barrel for Feeds model assets.
 *
 * Exports schema and domain model helpers for the Feeds feature.
 */

export * from "./feed.schema";
export {
	getFeedOwnerSlug as getPostOwnerSlug,
	getFeedRouteParts as getPostRouteParts,
	getFeedRouteScope as getPostRouteScope,
	normalizeFeedType as normalizePostType,
	normalizeRouteScope as normalizePostRouteScope,
} from "./feedRouteParams";
