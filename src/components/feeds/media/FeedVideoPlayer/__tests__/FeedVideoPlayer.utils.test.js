import { formatVideoTime } from "../FeedVideoPlayer.utils";

describe("FeedVideoPlayer utils", () => {
  it("formats video times in minutes and seconds", () => {
    expect(formatVideoTime(0)).toBe("0:00");
    expect(formatVideoTime(9.9)).toBe("0:09");
    expect(formatVideoTime(65.2)).toBe("1:05");
  });

  it("normalizes invalid values", () => {
    expect(formatVideoTime(Number.NaN)).toBe("0:00");
    expect(formatVideoTime(-4)).toBe("0:00");
  });
});
