import openFeedDetailIfAvailable from "../openFeedDetailIfAvailable";

describe("openFeedDetailIfAvailable", () => {
  it("returns false when openFeedDetail is not a function", () => {
    const result = openFeedDetailIfAvailable({ entityType: "news", entity: { id: "news-1" } });

    expect(result).toBe(false);
  });

  it("returns false when the entity has no id", () => {
    const openFeedDetail = jest.fn();

    const result = openFeedDetailIfAvailable({ openFeedDetail, entityType: "news", entity: {} });

    expect(result).toBe(false);
    expect(openFeedDetail).not.toHaveBeenCalled();
  });

  it("returns false when entityType is missing", () => {
    const openFeedDetail = jest.fn();

    const result = openFeedDetailIfAvailable({ openFeedDetail, entityType: null, entity: { id: "news-1" } });

    expect(result).toBe(false);
    expect(openFeedDetail).not.toHaveBeenCalled();
  });

  it("calls openFeedDetail with the normalized payload and returns its result", () => {
    const openFeedDetail = jest.fn(() => ({ originViewKey: "home" }));
    const entity = { id: "news-1" };
    const options = { mediaId: "media-1" };

    const result = openFeedDetailIfAvailable({ openFeedDetail, entityType: "news", entity, options });

    expect(openFeedDetail).toHaveBeenCalledWith({ entityType: "news", entity, options });
    expect(result).toBe(true);
  });

  it("returns false when openFeedDetail rejects the open request", () => {
    const openFeedDetail = jest.fn(() => null);

    const result = openFeedDetailIfAvailable({ openFeedDetail, entityType: "news", entity: { id: "news-1" } });

    expect(result).toBe(false);
  });
});