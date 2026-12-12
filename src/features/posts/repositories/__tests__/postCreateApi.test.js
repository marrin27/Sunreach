import http from "@/api/httpClient";
import { createNews, createOpinion, buildPostCreateRequest } from "../postCreateApi";

jest.mock("@/features/user/repositories/currentUser", () => ({
  getCurrentUser: () => ({ id: "current-user" }),
}));

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

describe("post creation API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("builds a global news request with normalized text, pages, and attachments", () => {
    const request = buildPostCreateRequest(
      {
        text: "  Main post  ",
        topic: "local",
        links: [" https://example.com "],
        media: [{ mediaId: "media-1" }],
        pages: [{ text: " Page one ", topic: "world" }],
      },
      { currentUserId: "user-1" }
    );

    expect(request).toEqual({
      type: "news",
      text: "Main post",
      container: { type: "user", id: "user-1" },
      visibility: { scope: "global" },
      attachments: {
        links: [{ url: "https://example.com" }],
        media: [{ mediaId: "media-1" }],
      },
      newsData: {
        tone: "local",
        pages: [
          {
            text: "Page one",
            tone: "world",
            attachments: { links: [], media: [] },
            position: 1,
          },
        ],
      },
    });
  });

  it("builds an opinion request with followers visibility", () => {
    const request = buildPostCreateRequest(
      { mode: "opinion", text: "A perspective", opinion: { type: "debate" } },
      { currentUserId: "user-2" }
    );

    expect(request).toMatchObject({
      type: "opinion",
      text: "A perspective",
      container: { type: "user", id: "user-2" },
      visibility: { scope: "followers" },
      opinionData: { tone: "Opinion" },
    });
  });

  it("rejects empty post text and missing user identity", () => {
    expect(() => buildPostCreateRequest({ text: " " }, { currentUserId: "user-1" })).toThrow(
      "Post text is required."
    );
    expect(() => buildPostCreateRequest({ text: "Post" }, { currentUserId: "" })).toThrow(
      "A backend user id is required to publish a post."
    );
  });

  it("creates news and opinions through the same posts endpoint", async () => {
    http.post.mockResolvedValue({
      item: {
        entityType: "news",
        entityId: "entity-1",
        publicId: "public-1",
        entity: { text: "Created post" },
        author: { _id: "user-1", handle: "@writer" },
      },
    });

    await expect(createNews({ text: "Created post" })).resolves.toMatchObject({
      publicId: "public-1",
      text: "Created post",
    });

    await createOpinion({ text: "Created opinion" });

    expect(http.post).toHaveBeenCalledTimes(2);
    expect(http.post).toHaveBeenNthCalledWith(
      1,
      "/posts",
      expect.objectContaining({ type: "news", text: "Created post" })
    );
    expect(http.post).toHaveBeenNthCalledWith(
      2,
      "/posts",
      expect.objectContaining({ type: "opinion", text: "Created opinion" })
    );
  });
});
