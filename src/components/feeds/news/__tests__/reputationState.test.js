import { getReputationState } from "../reputationState";
import { NEWS_REPUTATION_STATUS } from "@/features/feeds/entities/news/reputationStatus";

jest.mock("@/utils/date", () => ({
  formatRelativeTime: jest.fn((_date, _opts) => "hace 2h"),
}));

describe("getReputationState", () => {
  it("returns default state for null news", () => {
    const result = getReputationState(null);
    expect(result).toMatchObject({
      status: NEWS_REPUTATION_STATUS.PENDING,
      label: "Pending verification",
      icon: "fa-solid fa-circle-question",
      updatedLabel: "",
      score: null,
    });
  });

  it("returns default state for undefined news", () => {
    const result = getReputationState(undefined);
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.PENDING);
  });

  it("resolves status from reputation.status", () => {
    const result = getReputationState({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED },
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.VERIFIED);
    expect(result.label).toBe("Verified");
    expect(result.icon).toBe("fa-solid fa-circle-check");
  });

  it("resolves status from reputationStatus field", () => {
    const result = getReputationState({
      reputationStatus: NEWS_REPUTATION_STATUS.FALSE,
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.FALSE);
  });

  it("resolves status from trustStatus field", () => {
    const result = getReputationState({
      trustStatus: NEWS_REPUTATION_STATUS.DISPUTED,
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.DISPUTED);
  });

  it("falls back to default for invalid status", () => {
    const result = getReputationState({
      reputation: { status: "invalid" },
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.PENDING);
  });

  it("handles string reputation (legacy shape)", () => {
    const result = getReputationState({
      reputation: NEWS_REPUTATION_STATUS.VERIFIED,
    });
    expect(result.status).toBe(NEWS_REPUTATION_STATUS.VERIFIED);
  });

  it("generates updatedLabel for completed status with updatedAt", () => {
    const result = getReputationState({
      reputation: {
        status: NEWS_REPUTATION_STATUS.VERIFIED,
        updatedAt: "2024-10-18T10:00:00.000Z",
      },
    });
    expect(result.updatedLabel).toBe("hace 2h");
  });

  it("returns empty updatedLabel for PENDING status", () => {
    const result = getReputationState({
      reputation: {
        status: NEWS_REPUTATION_STATUS.PENDING,
        updatedAt: "2024-10-18T10:00:00.000Z",
      },
    });
    expect(result.updatedLabel).toBe("");
  });

  it("returns empty updatedLabel when updatedAt is missing", () => {
    const result = getReputationState({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED },
    });
    expect(result.updatedLabel).toBe("");
  });

  it("passes through score when valid", () => {
    const result = getReputationState({
      reputation: {
        status: NEWS_REPUTATION_STATUS.VERIFIED,
        score: 85,
      },
    });
    expect(result.score).toBe(85);
  });

  it("clamps score to 0-120 range", () => {
    const resultNegative = getReputationState({
      reputation: {
        status: NEWS_REPUTATION_STATUS.VERIFIED,
        score: -10,
      },
    });
    expect(resultNegative.score).toBe(0);

    const resultOver = getReputationState({
      reputation: {
        status: NEWS_REPUTATION_STATUS.VERIFIED,
        score: 200,
      },
    });
    expect(resultOver.score).toBe(120);
  });

  it("omits score when not finite", () => {
    const result = getReputationState({
      reputation: {
        status: NEWS_REPUTATION_STATUS.VERIFIED,
        score: "high",
      },
    });
    expect(result).not.toHaveProperty("score");
  });

  it("uses translation function when provided", () => {
    const t = jest.fn((key, _params, fallback) => `translated:${fallback}`);
    const result = getReputationState(
      { reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED } },
      { t }
    );
    expect(result.label).toBe("translated:Verified");
    expect(result.description).toContain("translated:");
    expect(t).toHaveBeenCalled();
  });

  it("returns correct config for each status", () => {
    const statuses = [
      { status: NEWS_REPUTATION_STATUS.VERIFIED, label: "Verified", icon: "fa-solid fa-circle-check" },
      { status: NEWS_REPUTATION_STATUS.PENDING, label: "Pending verification", icon: "fa-solid fa-circle-question" },
      { status: NEWS_REPUTATION_STATUS.DISPUTED, label: "Disputed", icon: "fa-solid fa-circle-exclamation" },
      { status: NEWS_REPUTATION_STATUS.FALSE, label: "False", icon: "fa-solid fa-circle-xmark" },
      { status: NEWS_REPUTATION_STATUS.UNAVAILABLE, label: "Unavailable", icon: "fa-solid fa-circle-minus" },
      { status: NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION, label: "Misrepresented as opinion", icon: "fa-solid fa-triangle-exclamation" },
    ];
    statuses.forEach(({ status, label, icon }) => {
      const result = getReputationState({
        reputation: { status },
      });
      expect(result.status).toBe(status);
      expect(result.label).toBe(label);
      expect(result.icon).toBe(icon);
    });
  });

  it("handles reputationUpdatedAt fallback", () => {
    const result = getReputationState({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED },
      reputationUpdatedAt: "2024-10-18T10:00:00.000Z",
    });
    expect(result.updatedLabel).toBe("hace 2h");
  });

  it("handles trustUpdatedAt fallback", () => {
    const result = getReputationState({
      reputation: { status: NEWS_REPUTATION_STATUS.VERIFIED },
      trustUpdatedAt: "2024-10-18T10:00:00.000Z",
    });
    expect(result.updatedLabel).toBe("hace 2h");
  });
});
