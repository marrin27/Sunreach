import { toArray } from "../collectionUtils";

describe("toArray", () => {
  it("returns the array as-is when given an array", () => {
    const input = [1, 2, 3];
    expect(toArray(input)).toEqual([1, 2, 3]);
  });

  it("returns an empty array for null", () => {
    expect(toArray(null)).toEqual([]);
  });

  it("returns an empty array for undefined", () => {
    expect(toArray(undefined)).toEqual([]);
  });

  it("returns an empty array for non-array values", () => {
    expect(toArray("string")).toEqual([]);
    expect(toArray(123)).toEqual([]);
    expect(toArray({})).toEqual([]);
    expect(toArray(true)).toEqual([]);
  });

  it("returns an empty array for an empty array", () => {
    expect(toArray([])).toEqual([]);
  });

  it("preserves array reference equality for arrays", () => {
    const input = [1, 2, 3];
    expect(toArray(input)).toBe(input);
  });
});
