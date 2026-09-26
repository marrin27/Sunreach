import {
  getPostOwnerSlug,
  getPostRouteParts,
  getPostRouteScope,
  normalizePostType,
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
    expect(getPostOwnerSlug).toBe(getPostOwnerSlug);
    expect(getPostRouteParts).toBe(getPostRouteParts);
    expect(getPostRouteScope).toBe(getPostRouteScope);
    expect(normalizePostType).toBe(normalizePostType);
    expect(normalizePostRouteScope).toBe(normalizeRouteScope);
    expect(indexGetPostOwnerSlug).toBe(getPostOwnerSlug);
    expect(indexGetPostRouteParts).toBe(getPostRouteParts);
    expect(indexGetPostRouteScope).toBe(getPostRouteScope);
    expect(indexNormalizePostType).toBe(normalizePostType);
    expect(indexNormalizePostRouteScope).toBe(normalizeRouteScope);
  });
});