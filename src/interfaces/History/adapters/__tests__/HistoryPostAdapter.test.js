import { expectOpenPostDetailCall } from "../../../../test-utils/posts/postAdapterContractTestUtils";
import { createHistoryPostBehaviorContract } from "../HistoryPostAdapter";

describe("HistoryPostAdapter", () => {
  it("card delegates to global openPostDetail without building manual routes", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const rememberHistoryState = jest.fn();
    const onFallbackDetail = jest.fn();
    const contract = createHistoryPostBehaviorContract({
      openPostDetail,
      rememberHistoryState,
      onFallbackDetail,
    });
    const news = { id: "history-news-1" };

    const result = contract.onOpenDetail(news, { conversationMode: "contribution" });

    expect(result).toBe(true);
    expect(rememberHistoryState).toHaveBeenCalled();
    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: { conversationMode: "contribution" },
    });
    expect(onFallbackDetail).not.toHaveBeenCalled();
  });

  it("media preserves mediaId/mediaType when delegating to openDetail", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    const contract = createHistoryPostBehaviorContract({ openPostDetail });
    const news = { id: "history-news-1" };

    const result = contract.onOpenMedia(news, { id: "history-media-1", type: "video" });

    expect(result).toBe(true);
    expectOpenPostDetailCall(openPostDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "history-media-1",
        mediaType: "video",
      },
    });
  });

  it("uses local fallback only if there is no routed opening", () => {
    const onFallbackDetail = jest.fn();
    const contract = createHistoryPostBehaviorContract({ onFallbackDetail });
    const news = { id: "history-news-1" };

    expect(contract.onOpenDetail(news)).toBe(false);
    expect(onFallbackDetail).toHaveBeenCalledWith(news, {});
  });
});
