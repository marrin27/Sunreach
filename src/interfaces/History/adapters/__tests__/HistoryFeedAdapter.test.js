import { expectOpenFeedDetailCall } from "../../../../test-utils/feeds/feedAdapterContractTestUtils";
import { createHistoryFeedBehaviorContract } from "../HistoryFeedAdapter";

describe("HistoryFeedAdapter", () => {
  it("card delega en openFeedDetail global sin construir rutas manuales", () => {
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

  it("media conserva mediaId/mediaType al delegar en openDetail", () => {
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

  it("usa fallback local solo si no existe apertura routed", () => {
    const onFallbackDetail = jest.fn();
    const contract = createHistoryFeedBehaviorContract({ onFallbackDetail });
    const news = { id: "historial-news-1" };

    expect(contract.onOpenDetail(news)).toBe(false);
    expect(onFallbackDetail).toHaveBeenCalledWith(news, {});
  });
});
