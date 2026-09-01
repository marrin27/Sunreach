import {
  NEWS_REPUTATION_STATUS,
  NEWS_REPUTATION_STATUS_VALUES,
  DEFAULT_NEWS_REPUTATION_STATUS,
  COMPLETED_NEWS_REPUTATION_STATUSES,
  isCompletedReputationStatus,
  isValidReputationStatus,
  NEWS_REPUTATION_SEVERITY_BY_STATUS,
  getNewsReputationSeverity,
  resolveNewsReputationStatusFromScore,
} from "../reputationStatus";
import { REPUTATION_SEVERITY } from "../../reputationSeverity";

describe("NEWS_REPUTATION_STATUS", () => {
  it("has all expected statuses", () => {
    expect(NEWS_REPUTATION_STATUS.VERIFIED).toBe("verified");
    expect(NEWS_REPUTATION_STATUS.PENDING).toBe("pending");
    expect(NEWS_REPUTATION_STATUS.DISPUTED).toBe("disputed");
    expect(NEWS_REPUTATION_STATUS.FALSE).toBe("false");
    expect(NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION).toBe("disguised-as-opinion");
    expect(NEWS_REPUTATION_STATUS.UNAVAILABLE).toBe("unavailable");
    expect(NEWS_REPUTATION_STATUS.DEVELOPING).toBe("developing");
  });

  it("is frozen", () => {
    expect(Object.isFrozen(NEWS_REPUTATION_STATUS)).toBe(true);
  });
});

describe("NEWS_REPUTATION_STATUS_VALUES", () => {
  it("contains all status values", () => {
    expect(NEWS_REPUTATION_STATUS_VALUES).toEqual([
      "verified",
      "pending",
      "disputed",
      "false",
      "disguised-as-opinion",
      "developing",
      "unavailable",
    ]);
  });

  it("is frozen", () => {
    expect(Object.isFrozen(NEWS_REPUTATION_STATUS_VALUES)).toBe(true);
  });
});

describe("DEFAULT_NEWS_REPUTATION_STATUS", () => {
  it("is PENDING", () => {
    expect(DEFAULT_NEWS_REPUTATION_STATUS).toBe(NEWS_REPUTATION_STATUS.PENDING);
  });
});

describe("COMPLETED_NEWS_REPUTATION_STATUSES", () => {
  it("contains all completed statuses", () => {
    expect(COMPLETED_NEWS_REPUTATION_STATUSES).toEqual([
      NEWS_REPUTATION_STATUS.VERIFIED,
      NEWS_REPUTATION_STATUS.DISPUTED,
      NEWS_REPUTATION_STATUS.FALSE,
      NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION,
    ]);
  });

  it("does not include PENDING", () => {
    expect(COMPLETED_NEWS_REPUTATION_STATUSES).not.toContain(
      NEWS_REPUTATION_STATUS.PENDING
    );
  });

  it("does not include UNAVAILABLE", () => {
    expect(COMPLETED_NEWS_REPUTATION_STATUSES).not.toContain(
      NEWS_REPUTATION_STATUS.UNAVAILABLE
    );
  });

  it("is frozen", () => {
    expect(Object.isFrozen(COMPLETED_NEWS_REPUTATION_STATUSES)).toBe(true);
  });
});

describe("isCompletedReputationStatus", () => {
  it("returns true for completed statuses", () => {
    COMPLETED_NEWS_REPUTATION_STATUSES.forEach((status) => {
      expect(isCompletedReputationStatus(status)).toBe(true);
    });
  });

  it("returns false for PENDING", () => {
    expect(isCompletedReputationStatus(NEWS_REPUTATION_STATUS.PENDING)).toBe(false);
  });

  it("returns false for UNAVAILABLE", () => {
    expect(isCompletedReputationStatus(NEWS_REPUTATION_STATUS.UNAVAILABLE)).toBe(false);
  });

  it("returns false for unknown status", () => {
    expect(isCompletedReputationStatus("unknown")).toBe(false);
  });

  it("returns false for empty string", () => {
    expect(isCompletedReputationStatus("")).toBe(false);
  });
});

describe("isValidReputationStatus", () => {
  it("returns true for all valid statuses", () => {
    NEWS_REPUTATION_STATUS_VALUES.forEach((status) => {
      expect(isValidReputationStatus(status)).toBe(true);
    });
  });

  it("returns false for invalid status", () => {
    expect(isValidReputationStatus("invalid")).toBe(false);
  });

  it("returns false for empty string", () => {
    expect(isValidReputationStatus("")).toBe(false);
  });

  it("returns false for null", () => {
    expect(isValidReputationStatus(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isValidReputationStatus(undefined)).toBe(false);
  });
});

describe("NEWS_REPUTATION_SEVERITY_BY_STATUS", () => {
  it("maps VERIFIED to POSITIVE", () => {
    expect(NEWS_REPUTATION_SEVERITY_BY_STATUS[NEWS_REPUTATION_STATUS.VERIFIED]).toBe(
      REPUTATION_SEVERITY.POSITIVE
    );
  });

  it("maps PENDING to NEUTRAL", () => {
    expect(NEWS_REPUTATION_SEVERITY_BY_STATUS[NEWS_REPUTATION_STATUS.PENDING]).toBe(
      REPUTATION_SEVERITY.NEUTRAL
    );
  });

  it("maps DISPUTED to WARNING", () => {
    expect(NEWS_REPUTATION_SEVERITY_BY_STATUS[NEWS_REPUTATION_STATUS.DISPUTED]).toBe(
      REPUTATION_SEVERITY.WARNING
    );
  });

  it("maps FALSE to DANGER", () => {
    expect(NEWS_REPUTATION_SEVERITY_BY_STATUS[NEWS_REPUTATION_STATUS.FALSE]).toBe(
      REPUTATION_SEVERITY.DANGER
    );
  });

  it("maps DISGUISED_AS_OPINION to DANGER", () => {
    expect(
      NEWS_REPUTATION_SEVERITY_BY_STATUS[NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION]
    ).toBe(REPUTATION_SEVERITY.DANGER);
  });

  it("maps UNAVAILABLE to NEUTRAL", () => {
    expect(NEWS_REPUTATION_SEVERITY_BY_STATUS[NEWS_REPUTATION_STATUS.UNAVAILABLE]).toBe(
      REPUTATION_SEVERITY.NEUTRAL
    );
  });

  it("is frozen", () => {
    expect(Object.isFrozen(NEWS_REPUTATION_SEVERITY_BY_STATUS)).toBe(true);
  });
});

describe("getNewsReputationSeverity", () => {
  it("returns correct severity for each status", () => {
    expect(getNewsReputationSeverity(NEWS_REPUTATION_STATUS.VERIFIED)).toBe(
      REPUTATION_SEVERITY.POSITIVE
    );
    expect(getNewsReputationSeverity(NEWS_REPUTATION_STATUS.PENDING)).toBe(
      REPUTATION_SEVERITY.NEUTRAL
    );
    expect(getNewsReputationSeverity(NEWS_REPUTATION_STATUS.DISPUTED)).toBe(
      REPUTATION_SEVERITY.WARNING
    );
    expect(getNewsReputationSeverity(NEWS_REPUTATION_STATUS.FALSE)).toBe(
      REPUTATION_SEVERITY.DANGER
    );
    expect(getNewsReputationSeverity(NEWS_REPUTATION_STATUS.DISGUISED_AS_OPINION)).toBe(
      REPUTATION_SEVERITY.DANGER
    );
    expect(getNewsReputationSeverity(NEWS_REPUTATION_STATUS.UNAVAILABLE)).toBe(
      REPUTATION_SEVERITY.NEUTRAL
    );
  });

  it("returns NEUTRAL for unknown status", () => {
    expect(getNewsReputationSeverity("unknown")).toBe(REPUTATION_SEVERITY.NEUTRAL);
  });

  it("returns NEUTRAL for null", () => {
    expect(getNewsReputationSeverity(null)).toBe(REPUTATION_SEVERITY.NEUTRAL);
  });

  it("returns NEUTRAL for undefined", () => {
    expect(getNewsReputationSeverity(undefined)).toBe(REPUTATION_SEVERITY.NEUTRAL);
  });
});

describe("resolveNewsReputationStatusFromScore", () => {
  it("throws error indicating score thresholds not defined", () => {
    expect(() => resolveNewsReputationStatusFromScore(80, {})).toThrow(
      "Score thresholds not yet defined"
    );
  });

  it("throws for any score value", () => {
    expect(() => resolveNewsReputationStatusFromScore(0, null)).toThrow();
    expect(() => resolveNewsReputationStatusFromScore(120, null)).toThrow();
  });
});
