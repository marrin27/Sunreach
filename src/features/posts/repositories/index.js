/**
 * Public barrel for Posts repositories.
 *
 * Exports core data access and route resolution helpers used across the app.
 * Keep consumers importing from `@/features/posts/repositories`.
 */

export * from "./postDocument.repository.mock";
export * from "./postEntity.repository";
export * from "./postEnvelopeAdapter";
export * from "./postPaginationApi";
export * from "./postReactionsApi";
export * from "./postDetailApi";

export {
	adaptPostDocumentToUiEntity as adaptFeedDocumentToUiEntity,
	findPostByIdOrPublicId as findFeedByIdOrPublicId,
	findPostByRoute as findFeedByRoute,
	listPostDocuments as listFeedDocuments,
	resolvePostRouteEntity as resolveFeedRouteEntity,
} from "./postDocument.repository.mock";
export { resolvePostEntity as resolveFeedEntity } from "./postEntity.repository";
export { adaptPostEnvelopeItemToNews as adaptFeedEnvelopeItemToNews } from "./postEnvelopeAdapter";
export {
	adaptPostDetailResponse as adaptFeedDetailResponse,
	buildPostDetailPath as buildFeedDetailPath,
	fetchPostRouteDetail as fetchFeedRouteDetail,
} from "./postDetailApi";
export {
	buildPostCommentsPath as buildFeedCommentsPath,
	buildPostCommentRepliesPath as buildCommentRepliesPath,
	fetchPostParentCommentsPage as fetchFeedParentCommentsPage,
	fetchPostCommentRepliesPage as fetchFeedCommentRepliesPage,
} from "./postPaginationApi";
export {
	deletePostVote as deleteFeedItemVote,
	normalizePostReactionResponse as normalizeFeedReactionResponse,
	repostPost as repostFeedItem,
	votePost as voteFeedItem,
} from "./postReactionsApi";