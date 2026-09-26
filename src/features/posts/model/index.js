/**
 * Public barrel for Posts model assets.
 *
 * Exports schema and domain model helpers for the Posts feature.
 */

export * from "./post.schema";
export {
	getFeedOwnerSlug as getPostOwnerSlug,
	getFeedRouteParts as getPostRouteParts,
	getFeedRouteScope as getPostRouteScope,
	normalizeFeedType as normalizePostType,
	normalizeRouteScope as normalizePostRouteScope,
} from "./postRouteParams";
