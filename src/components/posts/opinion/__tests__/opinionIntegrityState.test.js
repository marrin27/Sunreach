import { getOpinionIntegrityState } from "../opinionIntegrityState";
import {
  OPINION_INTEGRITY_STATUS,
  DEFAULT_OPINION_INTEGRITY_STATUS,
} from "@/features/posts/entities/opinion/opinionIntegrityStatus";

describe("getOpinionIntegrityState", () => {
  it("returns default state for null opinion", () => {
    const result = getOpinionIntegrityState(null);
    expect(result).toEqual({
      status: DEFAULT_OPINION_INTEGRITY_STATUS,
      icon: null,
      label: "",
      description: "",
    });
  });

  it("returns default state for undefined opinion", () => {
    const result = getOpinionIntegrityState(undefined);
    expect(result.status).toBe(DEFAULT_OPINION_INTEGRITY_STATUS);
  });

  it("resolves NORMAL status with empty label", () => {
    const result = getOpinionIntegrityState({
      integrityStatus: OPINION_INTEGRITY_STATUS.NORMAL,
    });
    expect(result).toEqual({
      status: OPINION_INTEGRITY_STATUS.NORMAL,
      icon: null,
      label: "",
      description: "",
    });
  });

  it("resolves DISGUISED_AS_NEWS status with warning config", () => {
    const result = getOpinionIntegrityState({
      integrityStatus: OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS,
    });
    expect(result.status).toBe(OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS);
    expect(result.icon).toBe("fa-solid fa-triangle-exclamation");
    expect(result.label).toBe("Misrepresented as news");
    expect(result.description).toContain("presents itself as neutral reporting");
  });

  it("resolves status from integrity.status field", () => {
    const result = getOpinionIntegrityState({
      integrity: { status: OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS },
    });
    expect(result.status).toBe(OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS);
  });

  it("falls back to default for invalid status", () => {
    const result = getOpinionIntegrityState({
      integrityStatus: "invalid",
    });
    expect(result.status).toBe(DEFAULT_OPINION_INTEGRITY_STATUS);
  });

  it("uses translation function when provided", () => {
    const t = jest.fn((key, _params, fallback) => `translated:${fallback}`);
    const result = getOpinionIntegrityState(
      { integrityStatus: OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS },
      { t }
    );
    expect(result.label).toBe("translated:Misrepresented as news");
    expect(result.description).toContain("translated:");
    expect(t).toHaveBeenCalled();
  });

  it("returns empty label/description for NORMAL with translation", () => {
    const t = jest.fn((key, _params, fallback) => fallback);
    const result = getOpinionIntegrityState(
      { integrityStatus: OPINION_INTEGRITY_STATUS.NORMAL },
      { t }
    );
    expect(result.label).toBe("");
    expect(result.description).toBe("");
  });
});
