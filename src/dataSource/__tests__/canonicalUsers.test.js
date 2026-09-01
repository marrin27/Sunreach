import {
  normalizeCanonicalHandle,
  stripBackendUserFields,
  getUserIdentity,
  CANONICAL_USERS,
} from "../canonicalUsers";

describe("normalizeCanonicalHandle", () => {
  it("lowercases and strips @ prefix", () => {
    expect(normalizeCanonicalHandle("@BilbaoVigilante")).toBe("bilbaovigilante");
  });

  it("lowercases handle without prefix", () => {
    expect(normalizeCanonicalHandle("BilbaoVigilante")).toBe("bilbaovigilante");
  });

  it("returns empty string for empty input", () => {
    expect(normalizeCanonicalHandle("")).toBe("");
  });

  it("trims whitespace before normalizing", () => {
    expect(normalizeCanonicalHandle("  @BilbaoVigilante  ")).toBe("bilbaovigilante");
  });
});

describe("stripBackendUserFields", () => {
  it("removes backend-only fields", () => {
    const user = {
      _id: "u1",
      displayName: "Test",
      passwordHash: "secret",
      emailNormalized: "test@test.com",
      handleNormalized: "test",
      isActive: true,
    };
    const result = stripBackendUserFields(user);
    expect(result).toEqual({ _id: "u1", displayName: "Test" });
    expect(result.passwordHash).toBeUndefined();
    expect(result.emailNormalized).toBeUndefined();
  });

  it("preserves all non-backend fields", () => {
    const user = {
      _id: "u1",
      displayName: "Test",
      handle: "@test",
      avatarUrl: "avatar.jpg",
    };
    const result = stripBackendUserFields(user);
    expect(result).toEqual(user);
  });

  it("returns empty object for empty input", () => {
    expect(stripBackendUserFields()).toEqual({});
  });
});

describe("getUserIdentity", () => {
  it("returns identity for a known user", () => {
    const identity = getUserIdentity("1b4bac296ff0cde34888e6a6");
    expect(identity).toBeTruthy();
    expect(identity.displayName).toBeTruthy();
    expect(identity.handle).toBeTruthy();
  });

  it("returns defaults for unknown user", () => {
    const identity = getUserIdentity("unknown-id");
    expect(identity.displayName).toBe("");
    expect(identity.handle).toBe("");
    expect(identity.avatarUrl).toBeNull();
  });

  it("strips @ prefix from handle", () => {
    const identity = getUserIdentity("1b4bac296ff0cde34888e6a6");
    expect(identity.handle).not.toMatch(/^@/);
  });
});

describe("CANONICAL_USERS", () => {
  it("is a non-empty array", () => {
    expect(CANONICAL_USERS.length).toBeGreaterThan(0);
  });

  it("has users without backend-only fields", () => {
    const user = CANONICAL_USERS[0];
    expect(user.passwordHash).toBeUndefined();
    expect(user.emailNormalized).toBeUndefined();
    expect(user.handleNormalized).toBeUndefined();
    expect(user.isActive).toBeUndefined();
  });

  it("has users with stripped handle prefix", () => {
    CANONICAL_USERS.forEach((user) => {
      expect(user.handle).not.toMatch(/^@/);
    });
  });

  it("has users with initials", () => {
    CANONICAL_USERS.forEach((user) => {
      expect(user.initials).toBeTruthy();
    });
  });
});
