/**
 * Public barrel for Posts repositories.
 *
 * Exports core data access and route resolution helpers used across the app.
 * Keep consumers importing from `@/features/posts/repositories`.
 */

export * from "./feedDocument.repository.mock";
export * from "./feedEntity.repository";
export * from "./feedEnvelopeAdapter";
export * from "./feedPaginationApi";
export * from "./feedReactionsApi";
export * from "./feedDetailApi";

export {
	adaptFeedDocumentToUiEntity as adaptPostDocumentToUiEntity,
	findFeedByIdOrPublicId as findPostByIdOrPublicId,
	findFeedByRoute as findPostByRoute,
	listFeedDocuments as listPostDocuments,
	resolveFeedRouteEntity as resolvePostRouteEntity,
} from "./feedDocument.repository.mock";
export { resolveFeedEntity as resolvePostEntity } from "./feedEntity.repository";
export { adaptFeedEnvelopeItemToNews as adaptPostEnvelopeItemToNews } from "./feedEnvelopeAdapter";
export {
	adaptFeedDetailResponse as adaptPostDetailResponse,
	buildFeedDetailPath as buildPostDetailPath,
	fetchFeedRouteDetail as fetchPostRouteDetail,
} from "./feedDetailApi";
export {
	buildCommentRepliesPath as buildPostCommentRepliesPath,
	buildFeedCommentsPath as buildPostCommentsPath,
	fetchFeedCommentRepliesPage as fetchPostCommentRepliesPage,
	fetchFeedParentCommentsPage as fetchPostParentCommentsPage,
} from "./feedPaginationApi";
export {
	deleteFeedItemVote as deletePostVote,
	normalizeFeedReactionResponse as normalizePostReactionResponse,
	repostFeedItem as repostPost,
	voteFeedItem as votePost,
} from "./feedReactionsApi";
