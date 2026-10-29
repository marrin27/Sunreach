import {
  getAllUsers,
  hydrateUserEntry,
  findUserById,
  hasUserHandle,
  createUserRef,
} from "../selectors";

describe("getAllUsers", () => {
  it("returns an array of users", () => {
    const result = getAllUsers();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("returns users with required fields", () => {
    const users = getAllUsers();
    users.forEach((user) => {
      expect(user.id).toBeTruthy();
      expect(user.displayName).toBeTruthy();
      expect(user.handle).toBeTruthy();
      expect(user.initials).toBeTruthy();
    });
  });
});

describe("hydrateUserEntry", () => {
  it("hydrates entry with user data", () => {
    const entry = { handle: "@BilbaoVigilante" };
    const result = hydrateUserEntry(entry);
    expect(result.displayName).toBeTruthy();
    expect(result.handle).toBeTruthy();
  });

  it("returns minimal fields for unknown handle", () => {
    const entry = { handle: "@unknownuser" };
    const result = hydrateUserEntry(entry);
    expect(result.handle).toBe("unknownuser");
  });
});

describe("findUserById", () => {
  it("returns null for empty id", () => {
    expect(findUserById("")).toBeNull();
    expect(findUserById(null)).toBeNull();
  });

  it("finds user by id", () => {
    const users = getAllUsers();
    if (users.length > 0) {
      const result = findUserById(users[0].id);
      expect(result).toBeTruthy();
      expect(result.id).toBe(users[0].id);
    }
  });
});

describe("hasUserHandle", () => {
  it("returns boolean", () => {
    expect(typeof hasUserHandle("@BilbaoVigilante")).toBe("boolean");
  });

  it("returns false for empty handle", () => {
    expect(hasUserHandle("")).toBe(false);
    expect(hasUserHandle(null)).toBe(false);
  });
});

describe("createUserRef", () => {
  it("returns normalized handle", () => {
    expect(createUserRef("BilbaoVigilante")).toBe("@bilbaovigilante");
  });

  it("returns null for empty input", () => {
    expect(createUserRef("")).toBeNull();
  });
});
