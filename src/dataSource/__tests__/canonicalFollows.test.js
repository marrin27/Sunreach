import { listCanonicalFollowingForHandle } from "../canonicalFollows";

describe("listCanonicalFollowingForHandle", () => {
  it("returns an array for a known handle", () => {
    const result = listCanonicalFollowingForHandle("@BilbaoVigilante");
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns empty array for unknown handle", () => {
    const result = listCanonicalFollowingForHandle("@unknownhandle");
    expect(result).toEqual([]);
  });

  it("returns users with required fields", () => {
    const result = listCanonicalFollowingForHandle("@BilbaoVigilante");
    result.forEach((user) => {
      expect(user._id).toBeTruthy();
      expect(user.displayName).toBeTruthy();
      expect(user.handle).toBeTruthy();
    });
  });

  it("is case-insensitive", () => {
    const result1 = listCanonicalFollowingForHandle("@BilbaoVigilante");
    const result2 = listCanonicalFollowingForHandle("@bilbaovigilante");
    expect(result1.length).toBe(result2.length);
  });
});
