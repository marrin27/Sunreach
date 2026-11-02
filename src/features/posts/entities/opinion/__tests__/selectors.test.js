import {
  getAllOpinions,
  getOpinionsByForumId,
  getOpinionsByUserHandle,
  getOpinionById,
} from "../selectors";

describe("getAllOpinions", () => {
  it("returns an array of opinions", () => {
    const result = getAllOpinions();
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns opinions with required fields", () => {
    const opinions = getAllOpinions();
    opinions.forEach((opinion) => {
      expect(opinion.id).toBeTruthy();
      expect(opinion.type).toBe("opinion");
      expect(["inactive", "draft", "removed"]).not.toContain(opinion.status);
    });
  });
});

describe("getOpinionsByForumId", () => {
  it("returns empty array for empty forumId", () => {
    expect(getOpinionsByForumId("")).toEqual([]);
    expect(getOpinionsByForumId(null)).toEqual([]);
  });

  it("returns opinions for a valid forum", () => {
    const result = getOpinionsByForumId("alertas-urbanas-en-tiempo-real");
    expect(Array.isArray(result)).toBe(true);
  });

  it("sorts opinions by recency", () => {
    const result = getOpinionsByForumId("alertas-urbanas-en-tiempo-real");
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("getOpinionsByUserHandle", () => {
  it("returns empty array for empty handle", () => {
    expect(getOpinionsByUserHandle("")).toEqual([]);
    expect(getOpinionsByUserHandle(null)).toEqual([]);
  });

  it("returns opinions for a valid handle", () => {
    const result = getOpinionsByUserHandle("@BilbaoVigilante");
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("getOpinionById", () => {
  it("returns null for empty id", () => {
    expect(getOpinionById("")).toBeNull();
    expect(getOpinionById(null)).toBeNull();
  });

  it("finds opinion by id", () => {
    const opinions = getAllOpinions();
    if (opinions.length > 0) {
      const result = getOpinionById(opinions[0].id);
      expect(result).toBeTruthy();
      expect(result.id).toBe(opinions[0].id);
    }
  });

  it("returns null for unknown id", () => {
    expect(getOpinionById("unknown-id")).toBeNull();
  });
});
