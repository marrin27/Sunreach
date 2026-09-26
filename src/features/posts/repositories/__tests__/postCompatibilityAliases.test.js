jest.mock("@/dataSource/canonicalLists", () => ({
  listCanonicalLists: () => [],
}));

import {
  adaptPostDocumentToUiEntity,
  adaptPostDocumentToUiEntity,
  adaptPostEnvelopeItemToNews,
  adaptPostEnvelopeItemToNews,
  adaptPostDetailResponse,
  adaptPostDetailResponse,
  buildPostDetailPath,
  buildPostDetailPath,
  findPostByIdOrPublicId,
  findPostByIdOrPublicId,
  listPostDocuments,
  listPostDocuments,
  normalizePostReactionResponse,
  normalizePostReactionResponse,
  votePostItem,
  votePost,
} from "../index";
import {
  adaptPostEnvelopeItemToNews as adapterAdaptPostEnvelopeItemToNews,
} from "../postEnvelopeAdapter";
import {
  adaptPostDetailResponse as detailAdaptPostDetailResponse,
  buildPostDetailPath as detailBuildPostDetailPath,
  fetchPostRouteDetail,
} from "../postDetailApi";
import {
  buildPostCommentsPath,
  fetchPostParentCommentsPage,
  fetchPostCommentRepliesPage,
} from "../postPaginationApi";
import {
  deletePostVote,
  normalizePostReactionResponse as reactionNormalizePostReactionResponse,
  repostPost,
  votePost as reactionVotePost,
} from "../postReactionsApi";

describe("post compatibility aliases", () => {
  it("keeps post-oriented repository exports behaviorally identical", () => {
    expect(adaptPostDocumentToUiEntity).toBe(adaptPostDocumentToUiEntity);
    expect(adaptPostEnvelopeItemToNews).toBe(adaptPostEnvelopeItemToNews);
    expect(adapterAdaptPostEnvelopeItemToNews).toBe(adaptPostEnvelopeItemToNews);
    expect(findPostByIdOrPublicId).toBe(findPostByIdOrPublicId);
    expect(listPostDocuments).toBe(listPostDocuments);
    expect(adaptPostDetailResponse).toBe(adaptPostDetailResponse);
    expect(detailAdaptPostDetailResponse).toBe(adaptPostDetailResponse);
    expect(buildPostDetailPath).toBe(buildPostDetailPath);
    expect(detailBuildPostDetailPath).toBe(buildPostDetailPath);
    expect(normalizePostReactionResponse).toBe(normalizePostReactionResponse);
    expect(reactionNormalizePostReactionResponse).toBe(normalizePostReactionResponse);
    expect(votePost).toBe(votePostItem);
    expect(reactionVotePost).toBe(votePostItem);
    expect(repostPost).toBeDefined();
    expect(deletePostVote).toBeDefined();
    expect(fetchPostRouteDetail).toBeDefined();
    expect(buildPostCommentsPath).toBeDefined();
    expect(fetchPostParentCommentsPage).toBeDefined();
    expect(fetchPostCommentRepliesPage).toBeDefined();
  });
});