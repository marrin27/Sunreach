/**
 * Public barrel for Posts model assets.
 *
 * Exports schema and domain model helpers for the Posts feature.
 */

export * from "./post.schema";
export {
	getPostOwnerSlug as getPostOwnerSlug,
	getPostRouteParts as getPostRouteParts,
	getPostRouteScope as getPostRouteScope,
	normalizePostType as normalizePostType,
	normalizeRouteScope as normalizePostRouteScope,
} from "./postRouteParams";
