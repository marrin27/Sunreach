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
