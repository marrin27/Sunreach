import {
  getFeedOwnerSlug,
  getFeedRouteParts,
  getFeedRouteScope,
  normalizeFeedType,
  normalizeRouteScope,
  getPostOwnerSlug,
  getPostRouteParts,
  getPostRouteScope,
  normalizePostType,
  normalizePostRouteScope,
} from "../postRouteParams";
import {
  getPostOwnerSlug as indexGetPostOwnerSlug,
  getPostRouteParts as indexGetPostRouteParts,
  getPostRouteScope as indexGetPostRouteScope,
  normalizePostType as indexNormalizePostType,
  normalizePostRouteScope as indexNormalizePostRouteScope,
} from "../index";

describe("post route compatibility aliases", () => {
  it("preserves post route helper behavior under post names", () => {
    expect(getPostOwnerSlug).toBe(getFeedOwnerSlug);
    expect(getPostRouteParts).toBe(getFeedRouteParts);
    expect(getPostRouteScope).toBe(getFeedRouteScope);
    expect(normalizePostType).toBe(normalizeFeedType);
    expect(normalizePostRouteScope).toBe(normalizeRouteScope);
    expect(indexGetPostOwnerSlug).toBe(getFeedOwnerSlug);
    expect(indexGetPostRouteParts).toBe(getFeedRouteParts);
    expect(indexGetPostRouteScope).toBe(getFeedRouteScope);
    expect(indexNormalizePostType).toBe(normalizeFeedType);
    expect(indexNormalizePostRouteScope).toBe(normalizeRouteScope);
  });
});