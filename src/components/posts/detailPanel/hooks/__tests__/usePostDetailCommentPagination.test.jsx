import { act, renderHook } from "@testing-library/react";
import { fetchPostCommentRepliesPage } from "@/features/posts/repositories/postPaginationApi";
import { usePostDetailCommentPagination } from "../usePostDetailCommentPagination";

jest.mock("@/features/posts/repositories/postPaginationApi", () => ({
  fetchPostCommentRepliesPage: jest.fn(),
  fetchPostParentCommentsPage: jest.fn(),
}));

describe("usePostDetailCommentPagination", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("uses a loaded comment's reply cursor when pagination state has no entry", async () => {
    const routeParams = { scope: "user", ownerSlug: "reader", postType: "news", publicId: "post-1" };
    const selectedComment = {
      id: "comment-1",
      replies: [],
      repliesNextCursor: "reply-cursor",
      hasMoreReplies: true,
    };
    const currentNews = {
      id: "post-1",
      postRouteParams: routeParams,
      comments: [selectedComment],
    };
    const setCurrentNews = jest.fn();
    fetchPostCommentRepliesPage.mockResolvedValue({
      items: [{ id: "reply-2" }],
      nextCursor: null,
      hasMore: false,
    });

    const { result } = renderHook(() => usePostDetailCommentPagination({
      currentNews,
      setCurrentNews,
      resolvedNews: null,
      selectedCommentId: selectedComment.id,
      selectedComment,
      conversationMode: "comments",
      scrollContainerRef: { current: null },
    }));

    await act(async () => {
      await result.current.loadNextRepliesPage();
    });

    expect(fetchPostCommentRepliesPage).toHaveBeenCalledWith(routeParams, "comment-1", {
      cursor: "reply-cursor",
    });
    expect(setCurrentNews).toHaveBeenCalledTimes(1);
  });
});
