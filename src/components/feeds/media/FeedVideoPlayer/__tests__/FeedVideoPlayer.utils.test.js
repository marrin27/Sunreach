import { formatVideoTime } from "../FeedVideoPlayer.utils";

describe("FeedVideoPlayer utils", () => {
  it("formatea tiempos de video en minutos y segundos", () => {
    expect(formatVideoTime(0)).toBe("0:00");
    expect(formatVideoTime(9.9)).toBe("0:09");
    expect(formatVideoTime(65.2)).toBe("1:05");
  });

  it("normaliza valores invalidos", () => {
    expect(formatVideoTime(Number.NaN)).toBe("0:00");
    expect(formatVideoTime(-4)).toBe("0:00");
  });
});
