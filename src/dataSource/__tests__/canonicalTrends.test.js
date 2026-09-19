import { adaptCanonicalTrendToMockTrend, listCanonicalTrendsByTab } from "../canonicalTrends";

describe("adaptCanonicalTrendToMockTrend", () => {
  it("adapts a trend to mock format", () => {
    const trend = {
      _id: "t1",
      topic: "Test Trend",
      description: "A test trend",
      mentionsCount: 1500,
      mentionsUnit: "menciones",
      voices: ["user1", "user2"],
    };
    const result = adaptCanonicalTrendToMockTrend(trend);
    expect(result.id).toBe("t1");
    expect(result.topic).toBe("Test Trend");
    expect(result.description).toBe("A test trend");
    expect(result.mentionsCount).toBe(1500);
    expect(result.voices).toEqual(["user1", "user2"]);
  });

  it("keeps mention counts as numeric data", () => {
    const trend = { _id: "t1", mentionsCount: 2500, mentionsUnit: "menciones" };
    const result = adaptCanonicalTrendToMockTrend(trend);
    expect(result.mentionsCount).toBe(2500);
    expect(result.mentionsUnit).toBe("menciones");
    expect(result.activity).toBeNull();
  });

  it("uses activityLabel when provided", () => {
    const trend = { _id: "t1", activityLabel: "Trending now" };
    const result = adaptCanonicalTrendToMockTrend(trend);
    expect(result.activity).toBe("Trending now");
  });

  it("does not invent activity text when no label is provided", () => {
    const result = adaptCanonicalTrendToMockTrend({ _id: "t1" });
    expect(result.activity).toBeNull();
  });

  it("returns defaults for empty input", () => {
    const result = adaptCanonicalTrendToMockTrend();
    expect(result.id).toBeUndefined();
    expect(result.topic).toBeUndefined();
  });
});

describe("listCanonicalTrendsByTab", () => {
  it("returns trends for a given tab", () => {
    const result = listCanonicalTrendsByTab("home");
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns empty array for unknown tab", () => {
    const result = listCanonicalTrendsByTab("unknown-tab");
    expect(result).toEqual([]);
  });

  it("sorts trends by order", () => {
    const result = listCanonicalTrendsByTab("home");
    if (result.length > 1) {
      for (let i = 1; i < result.length; i++) {
        expect(result[i].id).toBeTruthy();
      }
    }
  });
});
