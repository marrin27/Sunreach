import { createHistoryFeedBehaviorContract } from "../HistoryFeedAdapter";

describe("HistoryFeedAdapter", () => {
  it("card delega en openDetail sin construir rutas manuales", () => {
    const openDetail = jest.fn();
    const contract = createHistoryFeedBehaviorContract({ openDetail });
    const news = { id: "historial-news-1" };

    contract.onOpenDetail(news, { conversationMode: "discursion" });

    expect(openDetail).toHaveBeenCalledWith(news, { conversationMode: "discursion" });
  });

  it("media conserva mediaId/mediaType al delegar en openDetail", () => {
    const openDetail = jest.fn();
    const contract = createHistoryFeedBehaviorContract({ openDetail });
    const news = { id: "historial-news-1" };

    contract.onOpenMedia(news, { id: "historial-media-1", type: "video" });

    expect(openDetail).toHaveBeenCalledWith(news, {
      mediaId: "historial-media-1",
      mediaType: "video",
    });
  });
});
