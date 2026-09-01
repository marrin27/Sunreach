import { USER_RECOMMENDATIONS } from "../user.recommendations";
import { USER_TIMELINES } from "../user.timeline";

describe("USER_RECOMMENDATIONS", () => {
  it("is a non-empty object", () => {
    expect(Object.keys(USER_RECOMMENDATIONS).length).toBeGreaterThan(0);
  });

  it("has normalized handle keys", () => {
    Object.keys(USER_RECOMMENDATIONS).forEach((key) => {
      expect(key).not.toMatch(/^@/);
      expect(key).toBe(key.toLowerCase());
    });
  });

  it("has mutualConnections and recommendedUsers arrays", () => {
    Object.values(USER_RECOMMENDATIONS).forEach((entry) => {
      expect(Array.isArray(entry.mutualConnections)).toBe(true);
      expect(Array.isArray(entry.recommendedUsers)).toBe(true);
    });
  });

  it("hydrates user identity fields", () => {
    const entry = USER_RECOMMENDATIONS["tu_redaccion"];
    if (entry && entry.mutualConnections.length > 0) {
      const user = entry.mutualConnections[0];
      expect(user.displayName).toBeTruthy();
      expect(user.handle).toBeTruthy();
      expect(user.initials).toBeTruthy();
    }
  });
});

describe("USER_TIMELINES", () => {
  it("is a non-empty object", () => {
    expect(Object.keys(USER_TIMELINES).length).toBeGreaterThan(0);
  });

  it("has normalized handle keys", () => {
    Object.keys(USER_TIMELINES).forEach((key) => {
      expect(key).not.toMatch(/^@/);
    });
  });

  it("has arrays of timeline entries", () => {
    Object.values(USER_TIMELINES).forEach((timeline) => {
      expect(Array.isArray(timeline)).toBe(true);
    });
  });

  it("timeline entries have required fields when present", () => {
    Object.values(USER_TIMELINES).forEach((timeline) => {
      timeline.forEach((entry) => {
        expect(entry.id).toBeTruthy();
        expect(entry.type).toBeTruthy();
      });
    });
  });
});
