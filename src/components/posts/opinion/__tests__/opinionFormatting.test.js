import { formatOpinionStatus, formatOpinionFormat, resolveOpinionStatusId } from "../opinionFormatting";

describe("formatOpinionStatus", () => {
  it("returns active label for active status", () => {
    const result = formatOpinionStatus({ status: "active", participantCount: 10 });
    expect(result.label).toBe("Activo");
  });

  it("includes member count detail when active", () => {
    const result = formatOpinionStatus({ status: "active", participantCount: 25 });
    expect(result.label).toBe("Activo");
    expect(result.detail).toBe("25 miembros");
  });

  it("returns empty detail when participantCount is 0", () => {
    const result = formatOpinionStatus({ status: "active", participantCount: 0 });
    expect(result.detail).toBe("");
  });

  it("returns empty detail when participantCount is not finite", () => {
    const result = formatOpinionStatus({ status: "active", participantCount: "many" });
    expect(result.detail).toBe("");
  });

  it("returns inactive label for non-active status", () => {
    const result = formatOpinionStatus({ status: "inactive", participantCount: 10 });
    expect(result.label).toBe("Inactivo");
    expect(result.detail).toBe("");
  });

  it("returns inactive label for unknown status", () => {
    const result = formatOpinionStatus({ status: "unknown", participantCount: 10 });
    expect(result.label).toBe("Inactivo");
  });

  it("uses translation function when provided", () => {
    const t = jest.fn((key, params, fallback) => {
      if (params && params.count) {
        return fallback.replace("{{count}}", params.count);
      }
      return fallback;
    });
    const result = formatOpinionStatus({ status: "active", participantCount: 10 }, t);
    expect(result.label).toBe("Active");
    expect(result.detail).toBe("10 members");
    expect(t).toHaveBeenCalled();
  });

  it("formats participant count with formatNumber", () => {
    const result = formatOpinionStatus({ status: "active", participantCount: 1500 });
    expect(result.detail).toContain("miembros");
  });
});

describe("formatOpinionFormat", () => {
  it("returns empty string for undefined format", () => {
    expect(formatOpinionFormat(undefined)).toBe("");
  });

  it("returns empty string for null format", () => {
    expect(formatOpinionFormat(null)).toBe("");
  });

  it("returns empty string for default format", () => {
    expect(formatOpinionFormat("default")).toBe("");
  });

  it("returns Encuesta for poll format", () => {
    expect(formatOpinionFormat("poll")).toBe("Encuesta");
  });

  it("returns AMA for ama format", () => {
    expect(formatOpinionFormat("ama")).toBe("AMA");
  });

  it("returns Debate for debate format", () => {
    expect(formatOpinionFormat("debate")).toBe("Debate");
  });

  it("returns empty string for unknown format", () => {
    expect(formatOpinionFormat("unknown")).toBe("");
  });

  it("uses translation function when provided", () => {
    const t = jest.fn((key, _params, fallback) => `translated:${fallback}`);
    expect(formatOpinionFormat("poll", t)).toBe("translated:Poll");
    expect(formatOpinionFormat("ama", t)).toBe("translated:AMA");
    expect(formatOpinionFormat("debate", t)).toBe("translated:Debate");
    expect(t).toHaveBeenCalled();
  });
});

describe("resolveOpinionStatusId", () => {
  it("returns null for non-poll opinions, whatever the stored status", () => {
    expect(resolveOpinionStatusId({ isPoll: false, isPollClosed: false })).toBeNull();
    expect(resolveOpinionStatusId({ isPoll: false, isPollClosed: true, status: "inactive" })).toBeNull();
  });

  it("derives active/inactive from the poll end for polls", () => {
    expect(resolveOpinionStatusId({ isPoll: true, isPollClosed: false })).toBe("active");
    expect(resolveOpinionStatusId({ isPoll: true, isPollClosed: true })).toBe("inactive");
  });

  it("honors an explicit status on polls", () => {
    expect(resolveOpinionStatusId({ isPoll: true, isPollClosed: false, status: "inactive" })).toBe("inactive");
    expect(resolveOpinionStatusId({ isPoll: true, isPollClosed: true, status: "active" })).toBe("active");
  });
});
