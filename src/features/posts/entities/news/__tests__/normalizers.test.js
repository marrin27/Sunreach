import {
  buildNewsReputation,
  shiftNewsDates,
  resolveNewsDateOffset,
  NEWS_REFERENCE_DATE,
  DAY_MS,
  HOUR_MS,
  MINUTE_MS,
} from "../normalizers";
import { NEWS_REPUTATION_STATUS } from "../reputationStatus";

describe("NEWS_REFERENCE_DATE", () => {
  it("is the expected seed date", () => {
    expect(NEWS_REFERENCE_DATE).toBe("2024-10-18T12:00:00.000Z");
  });
});

describe("date constants", () => {
  it("MINUTE_MS is 60000", () => {
    expect(MINUTE_MS).toBe(60 * 1000);
  });

  it("HOUR_MS is 3600000", () => {
    expect(HOUR_MS).toBe(60 * 60 * 1000);
  });

  it("DAY_MS is 86400000", () => {
    expect(DAY_MS).toBe(24 * 60 * 60 * 1000);
  });
});

describe("buildNewsReputation", () => {
  it("returns default status with null updatedAt when news is null", () => {
    const result = buildNewsReputation(null);
    expect(result).toEqual({
      status: NEWS_REPUTATION_STATUS.PENDING,
      updatedAt: null,
      score: null,
    });
  });

  it("returns default status with null updatedAt when news is undefined", () => {
    const result = buildNewsReputation(undefined);
    expect(result).toEqual({
      status: NEWS_REPUTATION_STATUS.PENDING,
      updatedAt: null,
      score: null,
    });
  });

  it("uses existing valid reputation status from reputation.status", () => {
    const result = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED },
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.VERIFIED);
  });

  it("uses reputationStatus field when reputation is absent", () => {
    const result = buildNewsReputation({
      reputationStatus: NEWS_REPUTATION_STATUS.DISPUTED,
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.DISPUTED);
  });

  it("uses trustStatus field when others are absent", () => {
    const result = buildNewsReputation({
      trustStatus: NEWS_REPUTATION_STATUS.FALSE,
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.FALSE);
  });

  it("falls back to default status for invalid status values", () => {
    const result = buildNewsReputation({
      reputation: { status: "invalid-status" },
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.PENDING);
  });

  it("sets updatedAt to null for PENDING status", () => {
    const result = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.PENDING },
    });
    expect(result.updatedAt).toBeNull();
  });

  it("sets updatedAt to null for UNAVAILABLE status", () => {
    const result = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.UNAVAILABLE },
    });
    expect(result.updatedAt).toBeNull();
  });

  it("uses existing updatedAt for completed status", () => {
    const updatedAt = "2024-10-18T10:00:00.000Z";
    const result = buildNewsReputation({
      reputation: {
        status: NEWS_REPUTATION_STATUS.VERIFIED,
        updatedAt,
      },
    });
    expect(result.updatedAt).toBe(updatedAt);
  });

  it("falls back to reputationUpdatedAt when reputation.updatedAt is absent", () => {
    const updatedAt = "2024-10-18T08:00:00.000Z";
    const result = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED },
      reputationUpdatedAt: updatedAt,
    });
    expect(result.updatedAt).toBe(updatedAt);
  });

  it("computes updatedAt from referenceTime when no timestamp exists", () => {
    const referenceTime = "2024-10-18T12:00:00.000Z";
    const result = buildNewsReputation(
      { reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED } },
      0,
      referenceTime
    );
    const expected = new Date(
      new Date(referenceTime).getTime() - 6 * HOUR_MS
    ).toISOString();
    expect(result.updatedAt).toBe(expected);
  });

  it("adjusts computed updatedAt by index", () => {
    const referenceTime = "2024-10-18T12:00:00.000Z";
    const result = buildNewsReputation(
      { reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED } },
      2,
      referenceTime
    );
    const expected = new Date(
      new Date(referenceTime).getTime() - (6 + 2 * 3) * HOUR_MS
    ).toISOString();
    expect(result.updatedAt).toBe(expected);
  });

  it("passes through score when present and valid", () => {
    const result = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED, score: 85 },
    });
    expect(result.score).toBe(85);
  });

  it("clamps score to 0-120 range", () => {
    const resultNegative = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED, score: -10 },
    });
    expect(resultNegative.score).toBe(0);

    const resultOver = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED, score: 200 },
    });
    expect(resultOver.score).toBe(120);
  });

  it("omits score when not a finite number", () => {
    const result = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED, score: "high" },
    });
    expect(result).not.toHaveProperty("score");
  });

  it("omits score when null", () => {
    const result = buildNewsReputation({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED, score: null },
    });
    expect(result).not.toHaveProperty("score");
  });
});

describe("shiftNewsDates", () => {
  it("returns empty comments and pages arrays for empty news", () => {
    const result = shiftNewsDates({});
    expect(result.comments).toEqual([]);
    expect(result.pages).toEqual([]);
  });

  it("preserves null publishedAt when offset is 0", () => {
    const result = shiftNewsDates({ publishedAt: null }, 0);
    expect(result.publishedAt).toBeNull();
  });

  it("shifts publishedAt by the given offset", () => {
    const original = "2024-10-18T12:00:00.000Z";
    const offset = HOUR_MS;
    const result = shiftNewsDates({ publishedAt: original }, offset);
    expect(result.publishedAt).toBe(
      new Date(new Date(original).getTime() + offset).toISOString()
    );
  });

  it("shifts comment dates recursively", () => {
    const news = {
      publishedAt: "2024-10-18T12:00:00.000Z",
      comments: [
        {
          id: "c1",
          publishedAt: "2024-10-18T11:00:00.000Z",
          replies: [
            {
              id: "r1",
              publishedAt: "2024-10-18T10:00:00.000Z",
              replies: [],
            },
          ],
        },
      ],
    };
    const offset = HOUR_MS;
    const result = shiftNewsDates(news, offset);

    expect(result.comments[0].publishedAt).toBe(
      new Date(new Date("2024-10-18T11:00:00.000Z").getTime() + offset).toISOString()
    );
    expect(result.comments[0].replies[0].publishedAt).toBe(
      new Date(new Date("2024-10-18T10:00:00.000Z").getTime() + offset).toISOString()
    );
  });

  it("shifts page dates and their comments", () => {
    const news = {
      publishedAt: "2024-10-18T12:00:00.000Z",
      pages: [
        {
          id: "p1",
          publishedAt: "2024-10-18T11:00:00.000Z",
          comments: [
            {
              id: "pc1",
              publishedAt: "2024-10-18T10:00:00.000Z",
              replies: [],
            },
          ],
        },
      ],
    };
    const offset = HOUR_MS;
    const result = shiftNewsDates(news, offset);

    expect(result.pages[0].publishedAt).toBe(
      new Date(new Date("2024-10-18T11:00:00.000Z").getTime() + offset).toISOString()
    );
    expect(result.pages[0].comments[0].publishedAt).toBe(
      new Date(new Date("2024-10-18T10:00:00.000Z").getTime() + offset).toISOString()
    );
  });

  it("preserves null dates in comments as null", () => {
    const news = {
      publishedAt: "2024-10-18T12:00:00.000Z",
      comments: [{ id: "c1", publishedAt: null, replies: [] }],
    };
    const result = shiftNewsDates(news, HOUR_MS);
    expect(result.comments[0].publishedAt).toBeNull();
  });

  it("handles news with no comments or pages", () => {
    const news = { id: "n1", publishedAt: "2024-10-18T12:00:00.000Z" };
    const result = shiftNewsDates(news, HOUR_MS);
    expect(result.comments).toEqual([]);
    expect(result.pages).toEqual([]);
  });
});

describe("resolveNewsDateOffset", () => {
  it("returns 0 when reference date equals NEWS_REFERENCE_DATE", () => {
    expect(resolveNewsDateOffset(NEWS_REFERENCE_DATE)).toBe(0);
  });

  it("returns positive offset for later dates", () => {
    const later = "2024-10-19T12:00:00.000Z";
    expect(resolveNewsDateOffset(later)).toBe(DAY_MS);
  });

  it("returns negative offset for earlier dates", () => {
    const earlier = "2024-10-17T12:00:00.000Z";
    expect(resolveNewsDateOffset(earlier)).toBe(-DAY_MS);
  });

  it("accepts Date objects", () => {
    const date = new Date("2024-10-18T18:00:00.000Z");
    expect(resolveNewsDateOffset(date)).toBe(6 * HOUR_MS);
  });
});
