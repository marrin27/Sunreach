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
	adaptPostDocumentToUiEntity as adaptPostDocumentToUiEntity,
	findPostByIdOrPublicId as findPostByIdOrPublicId,
	findPostByRoute as findPostByRoute,
	listPostDocuments as listPostDocuments,
	resolvePostRouteEntity as resolvePostRouteEntity,
} from "./postDocument.repository.mock";
export { resolvePostEntity as resolvePostEntity } from "./postEntity.repository";
export { adaptPostEnvelopeItemToNews as adaptPostEnvelopeItemToNews } from "./postEnvelopeAdapter";
export {
	adaptPostDetailResponse as adaptPostDetailResponse,
	buildPostDetailPath as buildPostDetailPath,
	fetchPostRouteDetail as fetchPostRouteDetail,
} from "./postDetailApi";
export {
	buildPostCommentsPath as buildPostCommentsPath,
	buildPostCommentRepliesPath as buildCommentRepliesPath,
	fetchPostParentCommentsPage as fetchPostParentCommentsPage,
	fetchPostCommentRepliesPage as fetchPostCommentRepliesPage,
} from "./postPaginationApi";
export {
	deletePostVote as deletePostItemVote,
	normalizePostReactionResponse as normalizePostReactionResponse,
	repostPost as repostPostItem,
	votePost as votePostItem,
} from "./postReactionsApi";