import { formatNumber } from "../numbers";

describe("formatNumber", () => {
  it("formats numbers less than 1000 as plain numbers", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(1)).toBe("1");
    expect(formatNumber(999)).toBe("999");
  });

  it("formats thousands with K suffix", () => {
    expect(formatNumber(1000)).toBe("1K");
    expect(formatNumber(1500)).toBe("1,5K");
    expect(formatNumber(50000)).toBe("50K");
  });

  it("formats millions with M suffix", () => {
    expect(formatNumber(1000000)).toBe("1M");
    expect(formatNumber(2500000)).toBe("2,5M");
    expect(formatNumber(50000000)).toBe("50M");
  });

  it("formats billions with B suffix", () => {
    expect(formatNumber(1000000000)).toBe("1B");
    expect(formatNumber(3500000000)).toBe("3,5B");
  });

  it("handles string numeric input", () => {
    expect(formatNumber("1500")).toBe("1,5K");
    expect(formatNumber("2500000")).toBe("2,5M");
  });

  it("returns 0 for non-finite values", () => {
    expect(formatNumber(Infinity)).toBe("0");
    expect(formatNumber(-Infinity)).toBe("0");
    expect(formatNumber(NaN)).toBe("0");
  });

  it("returns 0 for non-numeric strings", () => {
    expect(formatNumber("not a number")).toBe("0");
  });

  it("uses one decimal for values under 10", () => {
    expect(formatNumber(1500)).toBe("1,5K");
    expect(formatNumber(2500000)).toBe("2,5M");
  });

  it("uses no decimals for values 10 and above", () => {
    expect(formatNumber(15000)).toBe("15K");
    expect(formatNumber(25000000)).toBe("25M");
  });

});
