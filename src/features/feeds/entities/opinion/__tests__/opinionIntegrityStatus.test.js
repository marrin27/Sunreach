import {
  OPINION_INTEGRITY_STATUS,
  DEFAULT_OPINION_INTEGRITY_STATUS,
  getOpinionIntegritySeverity,
  isValidOpinionIntegrityStatus,
} from "../opinionIntegrityStatus";
import { REPUTATION_SEVERITY } from "../../reputationSeverity";

describe("OPINION_INTEGRITY_STATUS", () => {
  it("has all expected statuses", () => {
    expect(OPINION_INTEGRITY_STATUS.NORMAL).toBe("normal");
    expect(OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS).toBe("disguised-as-news");
  });
});

describe("DEFAULT_OPINION_INTEGRITY_STATUS", () => {
  it("is NORMAL", () => {
    expect(DEFAULT_OPINION_INTEGRITY_STATUS).toBe("normal");
  });
});

describe("getOpinionIntegritySeverity", () => {
  it("returns correct severity for each status", () => {
    expect(getOpinionIntegritySeverity("normal")).toBe(REPUTATION_SEVERITY.NEUTRAL);
    expect(getOpinionIntegritySeverity("disguised-as-news")).toBe(REPUTATION_SEVERITY.DANGER);
  });

  it("returns neutral for unknown status", () => {
    expect(getOpinionIntegritySeverity("unknown")).toBe(REPUTATION_SEVERITY.NEUTRAL);
  });
});

describe("isValidOpinionIntegrityStatus", () => {
  it("returns true for valid statuses", () => {
    expect(isValidOpinionIntegrityStatus("normal")).toBe(true);
    expect(isValidOpinionIntegrityStatus("disguised-as-news")).toBe(true);
  });

  it("returns false for invalid statuses", () => {
    expect(isValidOpinionIntegrityStatus("invalid")).toBe(false);
    expect(isValidOpinionIntegrityStatus("")).toBe(false);
  });
});
