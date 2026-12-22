import openPostDetailIfAvailable from "../openPostDetailIfAvailable";

describe("openPostDetailIfAvailable", () => {
  it("returns false when openPostDetail is not a function", () => {
    const result = openPostDetailIfAvailable({ entityType: "news", entity: { id: "news-1" } });

    expect(result).toBe(false);
  });

  it("returns false when the entity has no id", () => {
    const openPostDetail = jest.fn();

    const result = openPostDetailIfAvailable({ openPostDetail, entityType: "news", entity: {} });

    expect(result).toBe(false);
    expect(openPostDetail).not.toHaveBeenCalled();
  });

  it("returns false when entityType is missing", () => {
    const openPostDetail = jest.fn();

    const result = openPostDetailIfAvailable({ openPostDetail, entityType: null, entity: { id: "news-1" } });

    expect(result).toBe(false);
    expect(openPostDetail).not.toHaveBeenCalled();
  });

  it("calls openPostDetail with the normalized payload and returns its result", () => {
    const openPostDetail = jest.fn(() => ({ originViewKey: "home" }));
    const entity = { id: "news-1" };
    const options = { mediaId: "media-1" };

    const result = openPostDetailIfAvailable({ openPostDetail, entityType: "news", entity, options });

    expect(openPostDetail).toHaveBeenCalledWith({ entityType: "news", entity, options });
    expect(result).toBe(true);
  });

  it("returns false when openPostDetail rejects the open request", () => {
    const openPostDetail = jest.fn(() => null);

    const result = openPostDetailIfAvailable({ openPostDetail, entityType: "news", entity: { id: "news-1" } });

    expect(result).toBe(false);
  });
});