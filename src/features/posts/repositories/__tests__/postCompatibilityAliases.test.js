jest.mock("@/dataSource/canonicalLists", () => ({
  listCanonicalLists: () => [],
}));

import {
  adaptFeedDocumentToUiEntity,
  adaptPostDocumentToUiEntity,
  adaptFeedEnvelopeItemToNews,
  adaptPostEnvelopeItemToNews,
  adaptFeedDetailResponse,
  adaptPostDetailResponse,
  buildFeedDetailPath,
  buildPostDetailPath,
  findFeedByIdOrPublicId,
  findPostByIdOrPublicId,
  listFeedDocuments,
  listPostDocuments,
  normalizeFeedReactionResponse,
  normalizePostReactionResponse,
  voteFeedItem,
  votePost,
} from "../index";
import {
  adaptPostEnvelopeItemToNews as adapterAdaptPostEnvelopeItemToNews,
} from "../feedEnvelopeAdapter";
import {
  adaptPostDetailResponse as detailAdaptPostDetailResponse,
  buildPostDetailPath as detailBuildPostDetailPath,
  fetchPostRouteDetail,
} from "../feedDetailApi";
import {
  buildPostCommentsPath,
  fetchPostParentCommentsPage,
  fetchPostCommentRepliesPage,
} from "../feedPaginationApi";
import {
  deletePostVote,
  normalizePostReactionResponse as reactionNormalizePostReactionResponse,
  repostPost,
  votePost as reactionVotePost,
} from "../feedReactionsApi";

describe("post compatibility aliases", () => {
  it("keeps post-oriented repository exports behaviorally identical", () => {
    expect(adaptPostDocumentToUiEntity).toBe(adaptFeedDocumentToUiEntity);
    expect(adaptPostEnvelopeItemToNews).toBe(adaptFeedEnvelopeItemToNews);
    expect(adapterAdaptPostEnvelopeItemToNews).toBe(adaptFeedEnvelopeItemToNews);
    expect(findPostByIdOrPublicId).toBe(findFeedByIdOrPublicId);
    expect(listPostDocuments).toBe(listFeedDocuments);
    expect(adaptPostDetailResponse).toBe(adaptFeedDetailResponse);
    expect(detailAdaptPostDetailResponse).toBe(adaptFeedDetailResponse);
    expect(buildPostDetailPath).toBe(buildFeedDetailPath);
    expect(detailBuildPostDetailPath).toBe(buildFeedDetailPath);
    expect(normalizePostReactionResponse).toBe(normalizeFeedReactionResponse);
    expect(reactionNormalizePostReactionResponse).toBe(normalizeFeedReactionResponse);
    expect(votePost).toBe(voteFeedItem);
    expect(reactionVotePost).toBe(voteFeedItem);
    expect(repostPost).toBeDefined();
    expect(deletePostVote).toBeDefined();
    expect(fetchPostRouteDetail).toBeDefined();
    expect(buildPostCommentsPath).toBeDefined();
    expect(fetchPostParentCommentsPage).toBeDefined();
    expect(fetchPostCommentRepliesPage).toBeDefined();
  });
});