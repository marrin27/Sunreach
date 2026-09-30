import {
  buildNewsReputation,
  shiftNewsDates,
  resolveNewsDateOffset,
  NEWS_REFERENCE_DATE,
} from "../news/normalizers";
import {
  NEWS_REPUTATION_STATUS,
  DEFAULT_NEWS_REPUTATION_STATUS,
  isCompletedReputationStatus,
  isValidReputationStatus,
  getNewsReputationSeverity,
} from "../news/reputationStatus";
import { REPUTATION_SEVERITY } from "../reputationSeverity";

describe("buildNewsReputation", () => {
  it("returns default for null input", () => {
    const result = buildNewsReputation(null);
    expect(result.status).toBe(DEFAULT_NEWS_REPUTATION_STATUS);
    expect(result.updatedAt).toBeNull();
  });

  it("uses existing valid status", () => {
    const result = buildNewsReputation({ reputation: { status: "verified" } });
    expect(result.status).toBe("verified");
  });

  it("falls back to default for invalid status", () => {
    const result = buildNewsReputation({ reputation: { status: "invalid" } });
    expect(result.status).toBe(DEFAULT_NEWS_REPUTATION_STATUS);
  });

  it("sets updatedAt for completed statuses", () => {
    const result = buildNewsReputation({ reputation: { status: "verified" } });
    expect(result.updatedAt).toBeTruthy();
  });

  it("does not set updatedAt for pending status", () => {
    const result = buildNewsReputation({ reputation: { status: "pending" } });
    expect(result.updatedAt).toBeNull();
  });

  it("clamps score to 0-120 range", () => {
    const result = buildNewsReputation({ reputation: { status: "verified", score: 150 } });
    expect(result.score).toBe(120);
  });

  it("omits score when not provided", () => {
    const result = buildNewsReputation({ reputation: { status: "verified" } });
    expect(result.score).toBeUndefined();
  });
});

describe("shiftNewsDates", () => {
  it("shifts news date by offset", () => {
    const news = { publishedAt: "2026-05-20T10:00:00.000Z" };
    const result = shiftNewsDates(news, 3600000);
    expect(result.publishedAt).not.toBe(news.publishedAt);
  });

  it("shifts comments recursively", () => {
    const news = {
      publishedAt: "2026-05-20T10:00:00.000Z",
      comments: [{ publishedAt: "2026-05-20T10:00:00.000Z", replies: [] }],
    };
    const result = shiftNewsDates(news, 3600000);
    expect(result.comments[0].publishedAt).not.toBe(news.comments[0].publishedAt);
  });

  it("preserves null dates", () => {
    const news = { publishedAt: null };
    const result = shiftNewsDates(news, 3600000);
    expect(result.publishedAt).toBeNull();
  });

  it("handles zero offset", () => {
    const news = { publishedAt: "2026-05-20T10:00:00.000Z" };
    const result = shiftNewsDates(news, 0);
    expect(result.publishedAt).toBe(news.publishedAt);
  });
});

describe("resolveNewsDateOffset", () => {
  it("returns 0 for reference date", () => {
    expect(resolveNewsDateOffset(NEWS_REFERENCE_DATE)).toBe(0);
  });

  it("returns positive offset for later date", () => {
    const laterDate = new Date(new Date(NEWS_REFERENCE_DATE).getTime() + 86400000).toISOString();
    expect(resolveNewsDateOffset(laterDate)).toBe(86400000);
  });
});

describe("NEWS_REPUTATION_STATUS", () => {
  it("has all expected statuses", () => {
    expect(NEWS_REPUTATION_STATUS.VERIFIED).toBe("verified");
    expect(NEWS_REPUTATION_STATUS.PENDING).toBe("pending");
    expect(NEWS_REPUTATION_STATUS.DISPUTED).toBe("disputed");
    expect(NEWS_REPUTATION_STATUS.FALSE).toBe("false");
    expect(NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION).toBe("disguised-as-opinion");
    expect(NEWS_REPUTATION_STATUS.UNAVAILABLE).toBe("unavailable");
  });
});

describe("isCompletedReputationStatus", () => {
  it("returns true for completed statuses", () => {
    expect(isCompletedReputationStatus("verified")).toBe(true);
    expect(isCompletedReputationStatus("disputed")).toBe(true);
    expect(isCompletedReputationStatus("false")).toBe(true);
  });

  it("returns false for pending/unavailable", () => {
    expect(isCompletedReputationStatus("pending")).toBe(false);
    expect(isCompletedReputationStatus("unavailable")).toBe(false);
  });
});

describe("isValidReputationStatus", () => {
  it("returns true for valid statuses", () => {
    expect(isValidReputationStatus("verified")).toBe(true);
    expect(isValidReputationStatus("pending")).toBe(true);
  });

  it("returns false for invalid statuses", () => {
    expect(isValidReputationStatus("invalid")).toBe(false);
    expect(isValidReputationStatus("")).toBe(false);
  });
});

describe("getNewsReputationSeverity", () => {
  it("returns correct severity for each status", () => {
    expect(getNewsReputationSeverity("verified")).toBe(REPUTATION_SEVERITY.POSITIVE);
    expect(getNewsReputationSeverity("pending")).toBe(REPUTATION_SEVERITY.NEUTRAL);
    expect(getNewsReputationSeverity("disputed")).toBe(REPUTATION_SEVERITY.WARNING);
    expect(getNewsReputationSeverity("false")).toBe(REPUTATION_SEVERITY.DANGER);
  });

  it("returns neutral for unknown status", () => {
    expect(getNewsReputationSeverity("unknown")).toBe(REPUTATION_SEVERITY.NEUTRAL);
  });
});

describe("REPUTATION_SEVERITY", () => {
  it("has all expected severities", () => {
    expect(REPUTATION_SEVERITY.POSITIVE).toBe("positive");
    expect(REPUTATION_SEVERITY.NEUTRAL).toBe("neutral");
    expect(REPUTATION_SEVERITY.WARNING).toBe("warning");
    expect(REPUTATION_SEVERITY.DANGER).toBe("danger");
  });
});
