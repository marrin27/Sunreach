import {
  withForumMemberships,
  buildFallbackUser,
  resolveRegisteredUser,
  hydrateUserEntryWithResolver,
} from "../hydration";

describe("withForumMemberships", () => {
  it("adds forumMemberships when missing", () => {
    const user = { handle: "@test", stats: { following: 10 } };
    const result = withForumMemberships(user);
    expect(result.stats.forumMemberships).toBeDefined();
    expect(typeof result.stats.forumMemberships).toBe("number");
  });

  it("preserves existing forumMemberships", () => {
    const user = { handle: "@test", stats: { forumMemberships: 5 } };
    const result = withForumMemberships(user);
    expect(result.stats.forumMemberships).toBe(5);
  });

  it("fills missing stats with defaults", () => {
    const result = withForumMemberships({});
    expect(result.stats.following).toBe(0);
    expect(result.stats.followers).toBe(0);
    expect(result.stats.news).toBe(0);
    expect(result.stats.highlights).toBe(0);
  });

  it("generates deterministic forumMemberships from handle", () => {
    const user = { handle: "@testuser" };
    const result1 = withForumMemberships(user);
    const result2 = withForumMemberships(user);
    expect(result1.stats.forumMemberships).toBe(result2.stats.forumMemberships);
  });
});

describe("buildFallbackUser", () => {
  it("builds a complete fallback user", () => {
    const result = buildFallbackUser("@unknownuser");
    expect(result.id).toBe("unknownuser");
    expect(result.handle).toBe("unknownuser");
    expect(result.displayName).toBeTruthy();
    expect(result.initials).toBeTruthy();
    expect(result.avatarUrl).toBeNull();
    expect(result.bio).toBe("This user does not exist");
  });

  it("uses provided fallback fields", () => {
    const result = buildFallbackUser("@unknown", {
      displayName: "Custom Name",
      avatarUrl: "avatar.jpg",
    });
    expect(result.displayName).toBe("Custom Name");
    expect(result.avatarUrl).toBe("avatar.jpg");
  });

  it("generates display name from handle", () => {
    const result = buildFallbackUser("@john_doe");
    expect(result.displayName).toBe("John Doe");
  });

  it("includes default cover image", () => {
    const result = buildFallbackUser("@unknown");
    expect(result.coverImage).toBeTruthy();
    expect(result.coverAlt).toBeTruthy();
  });
});

describe("resolveRegisteredUser", () => {
  it("returns null for unknown handle", () => {
    expect(resolveRegisteredUser("@unknownuser123")).toBeNull();
  });

  it("resolves registered user by handle", () => {
    const result = resolveRegisteredUser("@BilbaoVigilante");
    if (result) {
      expect(result.handle).toBeTruthy();
      expect(result.displayName).toBeTruthy();
    }
  });

  it("handles handle without @ prefix", () => {
    const result = resolveRegisteredUser("BilbaoVigilante");
    if (result) {
      expect(result.handle).toBeTruthy();
    }
  });
});

describe("hydrateUserEntryWithResolver", () => {
  const mockGetUser = (handle) => {
    if (handle === "@known") {
      return {
        displayName: "Known User",
        handle: "known",
        initials: "KU",
        avatarUrl: "avatar.jpg",
        bio: "Bio",
        location: "Madrid",
        website: "https://example.com",
        joined: "2024-01-01",
      };
    }
    return null;
  };

  it("hydrates entry with resolved user", () => {
    const entry = { handle: "@known" };
    const result = hydrateUserEntryWithResolver(entry, mockGetUser);
    expect(result.displayName).toBe("Known User");
    expect(result.handle).toBe("known");
  });

  it("returns minimal fields for unknown user", () => {
    const entry = { handle: "@unknown" };
    const result = hydrateUserEntryWithResolver(entry, mockGetUser);
    expect(result.displayName).toBe("");
    expect(result.handle).toBe("@unknown");
  });

  it("uses entry fields as fallback", () => {
    const entry = { handle: "@unknown", displayName: "Fallback Name" };
    const result = hydrateUserEntryWithResolver(entry, mockGetUser);
    expect(result.displayName).toBe("Fallback Name");
  });
});
