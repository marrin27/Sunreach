import {
  formatAbsoluteTime,
  formatRelativeTime,
  formatNewsRelativeTimeLabel,
  formatCreatedMonthYear,
} from "../date";

describe("formatAbsoluteTime", () => {
  it("returns an empty string for invalid date input", () => {
    expect(formatAbsoluteTime("not a date")).toBe("");
  });

  it("formats a valid date string", () => {
    const result = formatAbsoluteTime("2026-05-20T10:00:00.000Z");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });

  it("formats a Date instance", () => {
    const date = new Date("2026-05-20T10:00:00.000Z");
    const result = formatAbsoluteTime(date);
    expect(result).toBeTruthy();
  });
});

describe("formatRelativeTime", () => {
  const NOW = new Date("2026-05-20T12:00:00.000Z").getTime();

  it("returns an empty string for invalid date input", () => {
    expect(formatRelativeTime("not a date")).toBe("");
  });

  it("returns seconds for less than a minute", () => {
    const date = new Date(NOW - 30 * 1000).toISOString();
    expect(formatRelativeTime(date, { now: NOW })).toBe("30 s");
  });

  it("returns 1 second minimum for very recent timestamps", () => {
    const date = new Date(NOW - 100).toISOString();
    expect(formatRelativeTime(date, { now: NOW })).toBe("1 s");
  });

  it("returns minutes for less than an hour", () => {
    const date = new Date(NOW - 15 * 60 * 1000).toISOString();
    expect(formatRelativeTime(date, { now: NOW })).toBe("15 m");
  });

  it("returns hours for less than a day", () => {
    const date = new Date(NOW - 5 * 60 * 60 * 1000).toISOString();
    expect(formatRelativeTime(date, { now: NOW })).toBe("5 h");
  });

  it("returns days for less than a week", () => {
    const date = new Date(NOW - 3 * 24 * 60 * 60 * 1000).toISOString();
    expect(formatRelativeTime(date, { now: NOW })).toBe("3 d");
  });

  it("returns month and day for less than a year", () => {
    const date = new Date(NOW - 30 * 24 * 60 * 60 * 1000).toISOString();
    const result = formatRelativeTime(date, { now: NOW });
    expect(result).toBeTruthy();
    expect(result).not.toMatch(/\d+ [smhd]$/);
  });

  it("returns full date for more than a year", () => {
    const date = new Date(NOW - 400 * 24 * 60 * 60 * 1000).toISOString();
    const result = formatRelativeTime(date, { now: NOW });
    expect(result).toBeTruthy();
    expect(result).not.toMatch(/\d+ [smhd]$/);
  });
});

describe("formatNewsRelativeTimeLabel", () => {
  it("returns relative time for valid dates near now", () => {
    const date = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    expect(formatNewsRelativeTimeLabel(date, "")).toBe("5 m");
  });

  it("returns fallback for invalid dates", () => {
    expect(formatNewsRelativeTimeLabel("invalid", "hace un momento")).toBe("hace un momento");
  });

  it("returns empty fallback when no fallback provided", () => {
    expect(formatNewsRelativeTimeLabel("invalid")).toBe("");
  });
});

describe("formatCreatedMonthYear", () => {
  it("returns an empty string for invalid date input", () => {
    expect(formatCreatedMonthYear("not a date")).toBe("");
  });

  it("formats a valid date as month and year", () => {
    const result = formatCreatedMonthYear("2026-05-20T10:00:00.000Z");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });
});
