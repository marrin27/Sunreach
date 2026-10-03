import {
  POST_VIEW_VARIANT,
  listMissingPostViewStyleKeys,
  listPostViewStyleGaps,
  resolvePostViewStyles,
} from "../postViewStyles";

describe("post view style contract", () => {
  it.each(Object.values(POST_VIEW_VARIANT))(
    "satisfies the shared class contract for the %s variant",
    (variant) => {
      expect(listMissingPostViewStyleKeys(variant)).toEqual([]);
    }
  );

  it("reports no gaps across every variant", () => {
    expect(listPostViewStyleGaps()).toEqual([]);
  });

  it("exposes a symmetric key set so one renderer can serve both variants", () => {
    const cardKeys = Object.keys(resolvePostViewStyles(POST_VIEW_VARIANT.CARD)).sort();
    const detailKeys = Object.keys(resolvePostViewStyles(POST_VIEW_VARIANT.DETAIL_ROW)).sort();

    expect(cardKeys).toEqual(detailKeys);
  });

  it("falls back to the card variant for an unknown variant", () => {
    expect(resolvePostViewStyles("nope")).toBe(
      resolvePostViewStyles(POST_VIEW_VARIANT.CARD)
    );
  });

  it("treats an unknown variant as missing every required key", () => {
    expect(listMissingPostViewStyleKeys("nope").length).toBeGreaterThan(0);
  });

  it("gives the detail row a header row class and the card none", () => {
    expect(resolvePostViewStyles(POST_VIEW_VARIANT.DETAIL_ROW).headerRow).toBeTruthy();
    expect(resolvePostViewStyles(POST_VIEW_VARIANT.CARD).headerRow).toBe("");
  });

  it("gives each variant distinct media grid classes", () => {
    const card = resolvePostViewStyles(POST_VIEW_VARIANT.CARD).mediaClasses;
    const detail = resolvePostViewStyles(POST_VIEW_VARIANT.DETAIL_ROW).mediaClasses;

    expect(card.mediaGrid).not.toBe(detail.mediaGrid);
    expect(card.mediaGridCountClass(4)).not.toBe(detail.mediaGridCountClass(4));
  });

  it("omits the card-only containerGrid class for the detail row", () => {
    expect(resolvePostViewStyles(POST_VIEW_VARIANT.DETAIL_ROW).mediaClasses.containerGrid).toBe("");
  });
});
