import { expectOpenFeedDetailCall } from "../../../../test-utils/feeds/feedAdapterContractTestUtils";
import { createHistoryFeedBehaviorContract } from "../HistoryFeedAdapter";

describe("HistoryFeedAdapter", () => {
  it("card delegates to global openFeedDetail without building manual routes", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const rememberHistoryState = jest.fn();
    const onFallbackDetail = jest.fn();
    const contract = createHistoryFeedBehaviorContract({
      openFeedDetail,
      rememberHistoryState,
      onFallbackDetail,
    });
    const news = { id: "historial-news-1" };

    const result = contract.onOpenDetail(news, { conversationMode: "contribution" });

    expect(result).toBe(true);
    expect(rememberHistoryState).toHaveBeenCalled();
    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: { conversationMode: "contribution" },
    });
    expect(onFallbackDetail).not.toHaveBeenCalled();
  });

  it("media preserves mediaId/mediaType when delegating to openDetail", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    const contract = createHistoryFeedBehaviorContract({ openFeedDetail });
    const news = { id: "historial-news-1" };

    const result = contract.onOpenMedia(news, { id: "historial-media-1", type: "video" });

    expect(result).toBe(true);
    expectOpenFeedDetailCall(openFeedDetail, {
      entityType: "news",
      entity: news,
      options: {
        mediaId: "historial-media-1",
        mediaType: "video",
      },
    });
  });

  it("uses local fallback only if there is no routed opening", () => {
    const onFallbackDetail = jest.fn();
    const contract = createHistoryFeedBehaviorContract({ onFallbackDetail });
    const news = { id: "historial-news-1" };

    expect(contract.onOpenDetail(news)).toBe(false);
    expect(onFallbackDetail).toHaveBeenCalledWith(news, {});
  });
});
