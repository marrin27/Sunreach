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
	adaptFeedDocumentToUiEntity as adaptPostDocumentToUiEntity,
	findFeedByIdOrPublicId as findPostByIdOrPublicId,
	findFeedByRoute as findPostByRoute,
	listFeedDocuments as listPostDocuments,
	resolveFeedRouteEntity as resolvePostRouteEntity,
} from "./postDocument.repository.mock";
export { resolveFeedEntity as resolvePostEntity } from "./postEntity.repository";
export { adaptFeedEnvelopeItemToNews as adaptPostEnvelopeItemToNews } from "./postEnvelopeAdapter";
export {
	adaptFeedDetailResponse as adaptPostDetailResponse,
	buildFeedDetailPath as buildPostDetailPath,
	fetchFeedRouteDetail as fetchPostRouteDetail,
} from "./postDetailApi";
export {
	buildCommentRepliesPath as buildPostCommentRepliesPath,
	buildFeedCommentsPath as buildPostCommentsPath,
	fetchFeedCommentRepliesPage as fetchPostCommentRepliesPage,
	fetchFeedParentCommentsPage as fetchPostParentCommentsPage,
} from "./postPaginationApi";
export {
	deleteFeedItemVote as deletePostVote,
	normalizeFeedReactionResponse as normalizePostReactionResponse,
	repostFeedItem as repostPost,
	voteFeedItem as votePost,
} from "./postReactionsApi";
