import { isValidUser } from "../user.schema";

describe("isValidUser", () => {
  it("returns true for valid user object", () => {
    const user = {
      id: "u1",
      displayName: "Test User",
      handle: "@testuser",
      initials: "TU",
      stats: {
        following: 10,
        followers: 20,
        news: 5,
        highlights: 2,
      },
    };
    expect(isValidUser(user)).toBe(true);
  });

  it("returns false for null", () => {
    expect(isValidUser(null)).toBeFalsy();
  });

  it("returns false for undefined", () => {
    expect(isValidUser(undefined)).toBeFalsy();
  });

  it("returns false for non-object", () => {
    expect(isValidUser("string")).toBe(false);
    expect(isValidUser(123)).toBe(false);
    expect(isValidUser([])).toBe(false);
  });

  it("returns false when id is missing or not string", () => {
    const user = {
      displayName: "Test",
      handle: "@test",
      initials: "T",
      stats: { following: 0, followers: 0 },
    };
    expect(isValidUser(user)).toBe(false);
    expect(isValidUser({ ...user, id: 123 })).toBe(false);
  });

  it("returns false when displayName is missing or not string", () => {
    const user = {
      id: "u1",
      handle: "@test",
      initials: "T",
      stats: { following: 0, followers: 0 },
    };
    expect(isValidUser(user)).toBe(false);
    expect(isValidUser({ ...user, displayName: null })).toBe(false);
  });

  it("returns false when handle is missing or not string", () => {
    const user = {
      id: "u1",
      displayName: "Test",
      initials: "T",
      stats: { following: 0, followers: 0 },
    };
    expect(isValidUser(user)).toBe(false);
    expect(isValidUser({ ...user, handle: 123 })).toBe(false);
  });

  it("returns false when initials is missing or not string", () => {
    const user = {
      id: "u1",
      displayName: "Test",
      handle: "@test",
      stats: { following: 0, followers: 0 },
    };
    expect(isValidUser(user)).toBe(false);
  });

  it("returns false when stats is missing", () => {
    const user = {
      id: "u1",
      displayName: "Test",
      handle: "@test",
      initials: "T",
    };
    expect(isValidUser(user)).toBe(false);
  });

  it("returns false when stats.following is not a number", () => {
    const user = {
      id: "u1",
      displayName: "Test",
      handle: "@test",
      initials: "T",
      stats: { following: "10", followers: 0 },
    };
    expect(isValidUser(user)).toBe(false);
  });

  it("returns false when stats.followers is not a number", () => {
    const user = {
      id: "u1",
      displayName: "Test",
      handle: "@test",
      initials: "T",
      stats: { following: 0, followers: "20" },
    };
    expect(isValidUser(user)).toBe(false);
  });

  it("returns true with extra fields", () => {
    const user = {
      id: "u1",
      displayName: "Test",
      handle: "@test",
      initials: "T",
      avatarUrl: "avatar.jpg",
      bio: "Bio",
      location: "Madrid",
      website: "https://example.com",
      joined: "2024-01-01",
      stats: {
        following: 10,
        followers: 20,
        news: 5,
        highlights: 2,
      },
    };
    expect(isValidUser(user)).toBe(true);
  });
});
