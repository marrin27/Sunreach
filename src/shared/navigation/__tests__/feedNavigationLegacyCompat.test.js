import {
  buildLegacyDetailOriginFields,
  buildLegacySelectionPayload,
  readLegacySelection,
} from "../feedNavigationLegacyCompat";

describe("feedNavigationLegacyCompat", () => {
  it("reconstruye feedSelection desde campos legacy de detalle", () => {
    expect(readLegacySelection({ postId: "post-1" })).toEqual(
      expect.objectContaining({ type: "post", id: "post-1" })
    );
    expect(readLegacySelection({ opinionId: "opinion-1" })).toEqual(
      expect.objectContaining({ type: "opinion", id: "opinion-1" })
    );
    expect(readLegacySelection({ newsId: "news-1" })).toEqual(
      expect.objectContaining({ type: "news", id: "news-1" })
    );
  });

  it("emite payload legacy con feedSelection compartido", () => {
    const selection = { type: "post", id: "post-1", ownerViewKey: "home" };

    expect(buildLegacySelectionPayload(selection)).toEqual({
      selectedPostId: "post-1",
      selectedOpinionId: null,
      selectedNewsId: null,
      selectedFeedEntity: selection,
      feedSelection: selection,
    });
  });

  it("emite solo las claves legacy de detalle presentes", () => {
    expect(buildLegacyDetailOriginFields({ type: "news", id: "news-1" })).toEqual({
      newsId: "news-1",
    });
  });
});
