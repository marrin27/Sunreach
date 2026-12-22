import http from "@/api/httpClient";
import {
  listNotificationItemsPage,
  listNotificationSources,
} from "../notification.repository";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

describe("notification repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("requests notifications with the page limit and cursor", async () => {
    http.get.mockResolvedValue({ items: [], nextCursor: null, hasMore: false });

    await listNotificationItemsPage({ cursor: "cursor-1", limit: 10 });

    expect(http.get).toHaveBeenCalledWith("/notifications?limit=10&cursor=cursor-1");
  });

  it("rejects a malformed notifications payload", async () => {
    http.get.mockResolvedValue({ results: [] });

    await expect(listNotificationItemsPage()).rejects.toThrow(
      "Invalid notifications response"
    );
  });

  it("preserves reply targets from reply notifications", async () => {
    http.get.mockResolvedValue({
      items: [{
        _id: "notification-1",
        type: "replies",
        eventText: "Replied to your comment",
        source: {
          kind: "reply",
          postId: "post-1",
          commentId: "comment-1",
          replyId: "reply-1",
        },
        post: {
          entity: {
            id: "post-1",
            publicId: "post-1",
            type: "news",
            text: "Post body",
            container: { type: "user", id: "user-1", routeId: "reader" },
          },
          author: { id: "user-1", handle: "reader", displayName: "Reader" },
        },
        reply: {
          id: "reply-1",
          text: "Reply body",
          author: { id: "user-2", handle: "responder", displayName: "Responder" },
        },
      }],
      nextCursor: null,
      hasMore: false,
    });

    const page = await listNotificationItemsPage();

    expect(page.items).toEqual([
      expect.objectContaining({
        targetNewsId: "post-1",
        targetCommentId: "comment-1",
        targetReplyId: "reply-1",
      }),
    ]);
  });

  it("maps featured sources and strips the leading @ from handles", async () => {
    http.get.mockResolvedValue([
      {
        id: "user-1",
        handle: "@dailyobject",
        displayName: "Daily Object",
        initials: "DO",
        avatarUrl: null,
        bio: "",
      },
    ]);

    const result = await listNotificationSources();

    expect(http.get).toHaveBeenCalledWith("/featured-sources");
    expect(result).toEqual([
      expect.objectContaining({ id: "user-1", handle: "dailyobject" }),
    ]);
  });

  it("rejects a malformed sources payload", async () => {
    http.get.mockResolvedValue({ items: [] });

    await expect(listNotificationSources()).rejects.toThrow(
      "Invalid notification sources response"
    );
  });
});
