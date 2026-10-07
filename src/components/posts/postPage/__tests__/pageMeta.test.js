import {
  resolvePageMeta,
  resolvePageOrdinalLabel,
  resolvePageTotalLabel,
  resolveTotalPageCount,
  shouldShowPageTotal,
} from "../pageMeta";

const t = (key, params, fallback) => fallback;

describe("resolveTotalPageCount", () => {
  it("counts the main page when pageCount is missing", () => {
    expect(resolveTotalPageCount({ id: "news-1" })).toBe(1);
    expect(resolveTotalPageCount(null)).toBe(1);
    expect(resolveTotalPageCount(undefined)).toBe(1);
  });

  it("counts the main page when pageCount is zero", () => {
    expect(resolveTotalPageCount({ pageCount: 0 })).toBe(1);
  });

  it("adds one to the extra pages reported by the backend", () => {
    expect(resolveTotalPageCount({ pageCount: 2 })).toBe(3);
  });

  it("treats malformed pageCount values as a single page", () => {
    expect(resolveTotalPageCount({ pageCount: "3" })).toBe(1);
    expect(resolveTotalPageCount({ pageCount: Number.NaN })).toBe(1);
    expect(resolveTotalPageCount({ pageCount: -5 })).toBe(1);
  });
});

describe("resolvePageTotalLabel", () => {
  it("falls back to a plural-free label for one page", () => {
    expect(resolvePageTotalLabel({ t, totalPages: 1 })).toBe("1 pages");
  });

  it("uses the total for multi-page posts", () => {
    expect(resolvePageTotalLabel({ t, totalPages: 3 })).toBe("3 pages");
  });
});

describe("resolvePageOrdinalLabel", () => {
  it("builds a one-based ordinal label", () => {
    expect(resolvePageOrdinalLabel({ t, ordinal: 3 })).toBe("Page 3");
  });
});

describe("shouldShowPageTotal", () => {
  it("hides the aggregate for single-page posts", () => {
    expect(shouldShowPageTotal({ totalPages: 1 })).toBe(false);
  });

  it("shows the aggregate for multi-page posts", () => {
    expect(shouldShowPageTotal({ totalPages: 2 })).toBe(true);
  });

  it("hides the aggregate when the row already carries an ordinal", () => {
    expect(shouldShowPageTotal({ totalPages: 3, hasOrdinalLabel: true })).toBe(false);
  });
});

describe("resolvePageMeta", () => {
  it("never exposes an aggregate label for a single-page post", () => {
    const meta = resolvePageMeta({ entity: { id: "news-1" }, t });

    expect(meta.totalPages).toBe(1);
    expect(meta.showTotalLabel).toBe(false);
    expect(meta.showOrdinalLabel).toBe(false);
    expect(meta.ordinalLabel).toBeNull();
  });

  it("exposes the aggregate for a multi-page post", () => {
    const meta = resolvePageMeta({ entity: { pageCount: 2 }, t });

    expect(meta.totalPages).toBe(3);
    expect(meta.showTotalLabel).toBe(true);
    expect(meta.totalLabel).toBe("3 pages");
  });

  it("prefers the ordinal label on rows that carry one", () => {
    const meta = resolvePageMeta({
      entity: { pageCount: 2 },
      t,
      showOrdinal: true,
      ordinal: 3,
    });

    expect(meta.ordinalLabel).toBe("Page 3");
    expect(meta.showOrdinalLabel).toBe(true);
    expect(meta.showTotalLabel).toBe(false);
    expect(meta.totalPages).toBe(3);
  });

  it("keeps a stable shape for callers that destructure every field", () => {
    expect(Object.keys(resolvePageMeta({ entity: null, t })).sort()).toEqual([
      "ordinalLabel",
      "showOrdinalLabel",
      "showTotalLabel",
      "totalLabel",
      "totalPages",
    ]);
  });
});
