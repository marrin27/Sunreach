import {
  CURRENT_USER_INITIALS,
  CURRENT_USER_AVATAR_URL,
  EMPTY_REPLIES,
  combineClassNames,
  resolveUserForEntry,
  buildAvatarPlaceholder,
  parseMarginOffsets,
  formatMention,
  resolveRelativeTimestamp,
  getScrollParent,
  buildTargetKey,
  mapCommentMediaItems,
} from "../threadUtils";

jest.mock("@/utils/date", () => ({
  formatRelativeTime: jest.fn((date) => `relative:${date}`),
}));

jest.mock("@/features/user/repositories/selectors", () => ({
  resolveUserByHandle: jest.fn(),
}));

import { resolveUserByHandle } from "@/features/user/repositories/selectors";

describe("constants", () => {
  it("CURRENT_USER_INITIALS is TU", () => {
    expect(CURRENT_USER_INITIALS).toBe("TU");
  });

  it("CURRENT_USER_AVATAR_URL is empty string", () => {
    expect(CURRENT_USER_AVATAR_URL).toBe("");
  });

  it("EMPTY_REPLIES is an empty array", () => {
    expect(EMPTY_REPLIES).toEqual([]);
  });
});

describe("combineClassNames", () => {
  it("joins truthy class names with spaces", () => {
    expect(combineClassNames("text-lg", "active", "mt-2")).toBe("text-lg active mt-2");
  });

  it("filters out falsy values", () => {
    expect(combineClassNames("text-lg", false, undefined, null, "active")).toBe(
      "text-lg active"
    );
  });

  it("returns empty string when all falsy", () => {
    expect(combineClassNames(false, undefined, null)).toBe("");
  });

  it("handles conditional expressions", () => {
    const isActive = true;
    const isDisabled = false;
    expect(combineClassNames("base", isActive && "active", isDisabled && "disabled")).toBe(
      "base active"
    );
  });
});

describe("resolveUserForEntry", () => {
  beforeEach(() => {
    resolveUserByHandle.mockReset();
  });

  it("returns null for null entry", () => {
    expect(resolveUserForEntry(null)).toBeNull();
  });

  it("returns null for undefined entry", () => {
    expect(resolveUserForEntry(undefined)).toBeNull();
  });

  it("returns profile when found by handle", () => {
    const profile = { handle: "@user", displayName: "User" };
    resolveUserByHandle.mockReturnValue(profile);
    const entry = { handle: "@user" };
    expect(resolveUserForEntry(entry)).toEqual(profile);
  });

  it("falls back to entry when profile not found", () => {
    resolveUserByHandle.mockReturnValue(null);
    const entry = { handle: "@unknown", displayName: "Unknown" };
    expect(resolveUserForEntry(entry)).toEqual(entry);
  });
});

describe("buildAvatarPlaceholder", () => {
  it("returns null when both handle and initials are falsy", () => {
    expect(buildAvatarPlaceholder(null, null)).toBeNull();
  });

  it("returns null when handle is empty and initials is empty", () => {
    expect(buildAvatarPlaceholder("", "")).toBeNull();
  });

  it("builds URL with handle", () => {
    const url = buildAvatarPlaceholder("@username", "AB");
    expect(url).toContain("avatar.vercel.sh");
    expect(url).toContain("username");
    expect(url).toContain("text=AB");
  });

  it("strips @ prefix from handle", () => {
    const url = buildAvatarPlaceholder("@username", null);
    expect(url).toContain("username");
    expect(url).not.toContain("%40");
  });

  it("defaults to 'profile' when handle is empty but initials present", () => {
    const url = buildAvatarPlaceholder(null, "AB");
    expect(url).toContain("profile");
  });

  it("limits initials to 2 characters", () => {
    const url = buildAvatarPlaceholder("user", "ABCD");
    expect(url).toContain("text=AB");
  });

  it("uppercases initials", () => {
    const url = buildAvatarPlaceholder("user", "ab");
    expect(url).toContain("text=AB");
  });

  it("handles whitespace-only handle", () => {
    const url = buildAvatarPlaceholder("   ", "AB");
    expect(url).toContain("profile");
  });
});

describe("parseMarginOffsets", () => {
  it("returns zeros for empty string", () => {
    expect(parseMarginOffsets("")).toEqual({ top: 0, bottom: 0 });
  });

  it("returns zeros for null", () => {
    expect(parseMarginOffsets(null)).toEqual({ top: 0, bottom: 0 });
  });

  it("returns zeros for undefined", () => {
    expect(parseMarginOffsets(undefined)).toEqual({ top: 0, bottom: 0 });
  });

  it("handles single value", () => {
    expect(parseMarginOffsets("10")).toEqual({ top: 10, bottom: 10 });
  });

  it("handles two values (top/bottom = first)", () => {
    expect(parseMarginOffsets("10 20")).toEqual({ top: 10, bottom: 10 });
  });

  it("handles three values (top, horizontal, bottom)", () => {
    expect(parseMarginOffsets("10 20 30")).toEqual({ top: 10, bottom: 30 });
  });

  it("returns 0 for non-numeric values", () => {
    expect(parseMarginOffsets("auto")).toEqual({ top: 0, bottom: 0 });
  });

  it("trims whitespace", () => {
    expect(parseMarginOffsets("  10  ")).toEqual({ top: 10, bottom: 10 });
  });
});

describe("formatMention", () => {
  it("returns empty string for empty inputs", () => {
    expect(formatMention("", "")).toBe("");
  });

  it("returns empty string for null inputs", () => {
    expect(formatMention(null, null)).toBe("");
  });

  it("adds @ prefix to handle if missing", () => {
    expect(formatMention("username", "Display")).toBe("@username");
  });

  it("keeps @ prefix if already present", () => {
    expect(formatMention("@username", "Display")).toBe("@username");
  });

  it("falls back to displayName when handle is empty", () => {
    expect(formatMention("", "Display")).toBe("@Display");
  });

  it("prefers handle over displayName", () => {
    expect(formatMention("handle", "Display")).toBe("@handle");
  });

  it("trims whitespace from handle", () => {
    expect(formatMention("  username  ", "Display")).toBe("@username");
  });
});

describe("resolveRelativeTimestamp", () => {
  it("returns empty strings for null entry", () => {
    expect(resolveRelativeTimestamp(null)).toEqual({ relativeTime: "", time: "" });
  });

  it("returns empty strings for entry without dates", () => {
    expect(resolveRelativeTimestamp({ id: "c1" })).toEqual({ relativeTime: "", time: "" });
  });

  it("uses entry.relativeTime when present", () => {
    const result = resolveRelativeTimestamp({ relativeTime: "2h ago" });
    expect(result.relativeTime).toBe("2h ago");
    expect(result.time).toBe("2h ago");
  });
});

describe("getScrollParent", () => {
  it("returns window when no scrollable parent", () => {
    const element = document.createElement("div");
    document.body.appendChild(element);
    expect(getScrollParent(element)).toBe(window);
    document.body.removeChild(element);
  });

  it("returns window for null element", () => {
    expect(getScrollParent(null)).toBe(window);
  });
});

describe("buildTargetKey", () => {
  it("returns commentId-replyId for reply target", () => {
    expect(buildTargetKey({ commentId: "c1", replyId: "r1" })).toBe("c1-r1");
  });

  it("returns commentId only for comment target", () => {
    expect(buildTargetKey({ commentId: "c1" })).toBe("c1");
  });

  it("returns empty string for null target", () => {
    expect(buildTargetKey(null)).toBe("");
  });

  it("returns empty string for undefined target", () => {
    expect(buildTargetKey(undefined)).toBe("");
  });
});

describe("mapCommentMediaItems", () => {
  it("returns empty array for null comment", () => {
    expect(mapCommentMediaItems(null)).toEqual([]);
  });

  it("returns empty array for comment without media", () => {
    expect(mapCommentMediaItems({ id: "c1" })).toEqual([]);
  });

  it("maps primary media as string", () => {
    const result = mapCommentMediaItems({
      id: "c1",
      media: "https://example.com/image.jpg",
    });
    expect(result).toHaveLength(1);
    expect(result[0].url).toBe("https://example.com/image.jpg");
    expect(result[0].type).toBe("image");
  });

  it("maps primary media as object", () => {
    const result = mapCommentMediaItems({
      id: "c1",
      media: {
        url: "https://example.com/video.mp4",
        type: "video",
        alt: "Video alt",
      },
    });
    expect(result).toHaveLength(1);
    expect(result[0].url).toBe("https://example.com/video.mp4");
    expect(result[0].type).toBe("video");
    expect(result[0].alt).toBe("Video alt");
  });

  it("maps attachment media", () => {
    const result = mapCommentMediaItems({
      id: "c1",
      attachments: {
        media: ["https://example.com/att1.jpg", "https://example.com/att2.jpg"],
      },
    });
    expect(result).toHaveLength(2);
    expect(result[0].url).toBe("https://example.com/att1.jpg");
    expect(result[1].url).toBe("https://example.com/att2.jpg");
  });

  it("combines primary and attachment media", () => {
    const result = mapCommentMediaItems({
      id: "c1",
      media: "https://example.com/main.jpg",
      attachments: {
        media: ["https://example.com/att1.jpg"],
      },
    });
    expect(result).toHaveLength(2);
    expect(result[0].url).toBe("https://example.com/main.jpg");
    expect(result[1].url).toBe("https://example.com/att1.jpg");
  });

  it("limits to 4 media items", () => {
    const result = mapCommentMediaItems({
      id: "c1",
      media: "https://example.com/main.jpg",
      attachments: {
        media: [
          "https://example.com/1.jpg",
          "https://example.com/2.jpg",
          "https://example.com/3.jpg",
          "https://example.com/4.jpg",
        ],
      },
    });
    expect(result).toHaveLength(4);
  });

  it("skips attachment items without url", () => {
    const result = mapCommentMediaItems({
      id: "c1",
      attachments: {
        media: [{ alt: "no url" }, "https://example.com/valid.jpg"],
      },
    });
    expect(result).toHaveLength(1);
    expect(result[0].url).toBe("https://example.com/valid.jpg");
  });

  it("generates unique ids for items", () => {
    const result = mapCommentMediaItems({
      id: "c1",
      media: "https://example.com/main.jpg",
      attachments: {
        media: ["https://example.com/att.jpg"],
      },
    });
    expect(result[0].id).toBe("c1-media-main");
    expect(result[1].id).toBe("c1-attachment-0");
  });
});
