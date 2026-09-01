import { computeFeedStatsFields } from "../feedStatsFields";

describe("computeFeedStatsFields", () => {
  it("maps raw stats to shared field names", () => {
    const stats = {
      comments: 5,
      reposts: 3,
      likes: 10,
      dislikes: 2,
      views: 100,
    };
    expect(computeFeedStatsFields(stats)).toEqual({
      replies: 5,
      retweets: 3,
      likes: 10,
      dislikes: 2,
      views: 100,
    });
  });

  it("returns zeros for empty input", () => {
    expect(computeFeedStatsFields()).toEqual({
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    });
  });

  it("handles missing fields", () => {
    expect(computeFeedStatsFields({ likes: 5 })).toEqual({
      replies: 0,
      retweets: 0,
      likes: 5,
      dislikes: 0,
      views: 0,
    });
  });

  it("converts string values to numbers", () => {
    expect(computeFeedStatsFields({ likes: "10", views: "100" })).toEqual({
      replies: 0,
      retweets: 0,
      likes: 10,
      dislikes: 0,
      views: 100,
    });
  });

  it("handles null/undefined values", () => {
    expect(computeFeedStatsFields({ likes: null, views: undefined })).toEqual({
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    });
  });
});
