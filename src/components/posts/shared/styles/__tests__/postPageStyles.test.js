import {
  POST_PAGE_VARIANT,
  listMissingPostPageStyleKeys,
  listPostPageStyleGaps,
  resolvePostPageStyles,
} from "../postPageStyles";

describe("post page style contract", () => {
  it.each(Object.values(POST_PAGE_VARIANT))(
    "satisfies the post presentation class contract for the %s variant",
    (variant) => {
      expect(listMissingPostPageStyleKeys(variant)).toEqual([]);
    }
  );

  it("reports no gaps across every variant", () => {
    expect(listPostPageStyleGaps()).toEqual([]);
  });

  it("exposes a symmetric key set so one renderer can serve both variants", () => {
    const cardKeys = Object.keys(resolvePostPageStyles(POST_PAGE_VARIANT.CARD)).sort();
    const detailKeys = Object.keys(resolvePostPageStyles(POST_PAGE_VARIANT.DETAIL_ROW)).sort();

    expect(cardKeys).toEqual(detailKeys);
  });

  it("falls back to the card variant for an unknown variant", () => {
    expect(resolvePostPageStyles("nope")).toBe(
      resolvePostPageStyles(POST_PAGE_VARIANT.CARD)
    );
  });

  it("treats an unknown variant as missing every required key", () => {
    expect(listMissingPostPageStyleKeys("nope").length).toBeGreaterThan(0);
  });

  it("gives the detail row a header row class and the card none", () => {
    expect(resolvePostPageStyles(POST_PAGE_VARIANT.DETAIL_ROW).headerRow).toBeTruthy();
    expect(resolvePostPageStyles(POST_PAGE_VARIANT.CARD).headerRow).toBe("");
  });

  it("gives each variant distinct media grid classes", () => {
    const card = resolvePostPageStyles(POST_PAGE_VARIANT.CARD).mediaClasses;
    const detail = resolvePostPageStyles(POST_PAGE_VARIANT.DETAIL_ROW).mediaClasses;

    expect(card.mediaGrid).not.toBe(detail.mediaGrid);
    expect(card.mediaGridCountClass(4)).not.toBe(detail.mediaGridCountClass(4));
  });

  it("omits the card-only containerGrid class for the detail row", () => {
    expect(resolvePostPageStyles(POST_PAGE_VARIANT.DETAIL_ROW).mediaClasses.containerGrid).toBe("");
  });
});
