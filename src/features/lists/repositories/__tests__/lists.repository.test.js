jest.mock("@/api/apiRepository", () => ({
  isArrayPayload: (data) => Array.isArray(data),
  isObjectPayload: (data) => data && typeof data === "object" && !Array.isArray(data),
  resolveApiOrMock: jest.fn(({ mockResolver }) => Promise.resolve(mockResolver())),
  mutateApiOrMock: jest.fn(({ mockResolver }) => Promise.resolve(mockResolver())),
}));

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
  isMockApiMode: jest.fn(() => true),
  request: jest.fn(),
}));

jest.mock("@/features/user/repositories", () => ({
  ...jest.requireActual("@/features/user/repositories"),
  findUserById: jest.fn(() => null),
  getCurrentUser: jest.fn(() => ({
    id: "current-user",
    displayName: "Current User",
    handle: "current",
  })),
  hydrateUserEntry: jest.fn((entry) => entry),
}));

import http, { isMockApiMode, request } from "@/api/httpClient";
import { mutateApiOrMock, resolveApiOrMock } from "@/api/apiRepository";
import {
  addPostToList,
  createList,
  getListsOverview,
  getAllListPosts,
  findListById,
  listListPosts,
  listListsOverview,
  removeList,
  removePostFromList,
  savePublicList,
  updateListPostPosition,
  LISTS_OVERVIEW,
} from "../lists.repository";

describe("Lists API repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(true);
    resolveApiOrMock.mockImplementation(({ mockResolver }) => Promise.resolve(mockResolver()));
    mutateApiOrMock.mockImplementation(({ mockResolver }) => Promise.resolve(mockResolver()));
  });

  it("uses the authenticated lists endpoint and maps the DTO", async () => {
    isMockApiMode.mockReturnValue(false);
    resolveApiOrMock.mockResolvedValue({
      items: [
        {
          _id: "api-list-1",
          title: "Reading list",
          description: null,
          visibility: "private",
          defaultSort: "manual",
          createdByUserId: "current-user",
          createdAt: "2026-11-08T12:00:00Z",
          preview: {
            _id: "preview-post",
            publicId: "preview-public-id",
            authorId: "536ef68d6d6751de5b051561",
            text: "Preview content",
            type: "news",
          },
          newsCount: 3,
        },
      ],
      count: 1,
    });

    await expect(listListsOverview()).resolves.toEqual([
      expect.objectContaining({
        id: "api-list-1",
        routeId: "api-list-1",
        name: "Reading list",
        createdBy: expect.objectContaining({ isCurrentUser: true }),
        preview: expect.objectContaining({
          id: "preview-public-id",
          _id: "preview-post",
          displayName: "Monitortackle Collective",
          handle: "Monitortackle",
          text: "Preview content",
        }),
        newsCount: 3,
        news: [],
      }),
    ]);
    expect(resolveApiOrMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/lists", domain: "lists" })
    );
  });

  it("keeps the overview when a list preview has an unsupported legacy shape", async () => {
    isMockApiMode.mockReturnValue(false);
    resolveApiOrMock.mockResolvedValue({
      items: [
        {
          _id: "legacy-preview-list",
          name: "Legacy preview",
          description: "",
          createdByUserId: "current-user",
          preview: { entity: { _id: "old-post" }, author: { handle: "old-author" } },
        },
        {
          _id: "valid-preview-list",
          name: "Valid preview",
          description: "",
          createdByUserId: "current-user",
          preview: {
            _id: "preview-post",
            publicId: "preview-public-id",
            authorId: "536ef68d6d6751de5b051561",
            text: "Preview content",
            type: "news",
          },
        },
      ],
      count: 2,
    });

    const lists = await listListsOverview();

    expect(lists).toHaveLength(2);
    expect(lists[0].preview).toBeNull();
    expect(lists[1].preview).toEqual(
      expect.objectContaining({ text: "Preview content" })
    );
  });

  it("creates lists with the API's name and default-sort contract", async () => {
    mutateApiOrMock.mockResolvedValue({
      _id: "created-list",
      name: "Reading list",
      description: "Stories to read",
      visibility: "private",
      defaultSort: "manual",
      createdByUserId: "current-user",
    });

    await expect(
      createList({ name: " Reading list ", description: " Stories to read " })
    ).resolves.toEqual(
      expect.objectContaining({ id: "created-list", name: "Reading list" })
    );
    expect(mutateApiOrMock).toHaveBeenCalledWith(
      expect.objectContaining({
        path: "/lists",
        payload: {
          name: "Reading list",
          description: "Stories to read",
          visibility: "private",
          defaultSort: "manual",
        },
        domain: "lists",
      })
    );
  });

  it("creates a list without a description using an empty string", async () => {
    mutateApiOrMock.mockResolvedValue({
      _id: "created-list",
      name: "Reading list",
      description: "",
      visibility: "private",
      createdByUserId: "current-user",
    });

    await createList({ name: "Reading list" });

    expect(mutateApiOrMock).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          name: "Reading list",
          description: "",
        }),
      })
    );
  });

  it("loads list posts with server sorting and maps post relationships", async () => {
    isMockApiMode.mockReturnValue(false);
    http.get.mockResolvedValueOnce({
      items: [
        {
          _id: "list-item-1",
          listId: "a/list",
          postId: "backend-post-1",
          addedAt: "2026-11-08T12:00:00Z",
          position: 1000,
          post: { id: "public-post-1", _id: "backend-post-1", text: "Post body" },
        },
      ],
      count: 1,
      limit: 50,
      skip: 0,
    });

    const result = await listListPosts("a/list", { sort: "addedRecent", limit: 50 });

    expect(http.get).toHaveBeenCalledWith(
      "/lists/a%2Flist/posts?sort=addedRecent&limit=50&skip=0"
    );
    expect(result.items[0]).toEqual(
      expect.objectContaining({
        id: "public-post-1",
        _id: "backend-post-1",
        postId: "backend-post-1",
        listItemId: "list-item-1",
        text: "Post body",
      })
    );
  });

  it("applies the selected sort before pagination in mock mode", async () => {
    const list = getListsOverview().find((entry) => entry.news.length > 1);
    expect(list).toBeDefined();

    const manual = await listListPosts(list.id, { sort: "manual", limit: 50 });
    const addedRecent = await listListPosts(list.id, { sort: "addedRecent", limit: 50 });
    const addedFirst = await listListPosts(list.id, { sort: "addedFirst", limit: 50 });
    const recent = await listListPosts(list.id, { sort: "recent", limit: 50 });
    const oldest = await listListPosts(list.id, { sort: "oldest", limit: 50 });
    const popular = await listListPosts(list.id, { sort: "popular", limit: 50 });

    expect(manual.items.map((item) => item.position)).toEqual(
      [...manual.items.map((item) => item.position)].sort((a, b) => a - b)
    );
    expect(addedRecent.items.map((item) => item.postId)).toEqual(
      [...addedFirst.items].reverse().map((item) => item.postId)
    );
    expect(recent.items.map((item) => item.postId)).toEqual(
      [...oldest.items].reverse().map((item) => item.postId)
    );
    const popularities = popular.items.map((item) =>
      ["likes", "replies", "retweets", "views"].reduce(
        (total, key) => total + Number(item.post.stats?.[key] ?? 0),
        0
      )
    );
    expect(popularities).toEqual([...popularities].sort((a, b) => b - a));
  });

  it("paginates list contents up to the API's reported count", async () => {
    isMockApiMode.mockReturnValue(false);
    http.get
      .mockResolvedValueOnce({
        items: Array.from({ length: 50 }, (_, index) => ({
          _id: `item-${index}`,
          postId: `post-${index}`,
          post: { id: `post-${index}`, text: `Post ${index}` },
        })),
        count: 51,
      })
      .mockResolvedValueOnce({
        items: [{ _id: "item-50", postId: "post-50", post: { id: "post-50", text: "Post 50" } }],
        count: 51,
      });

    const result = await getAllListPosts("list-1", "manual");

    expect(result.items).toHaveLength(51);
    expect(http.get).toHaveBeenCalledTimes(2);
    expect(http.get.mock.calls[1][0]).toContain("skip=50");
  });

  it("uses the documented save, post mutation, and position endpoints", async () => {
    isMockApiMode.mockReturnValue(false);

    await savePublicList("list-1");
    await removeList("saved-list");
    await addPostToList("list-1", "post-1");
    await updateListPostPosition("list-1", "post-1", 2000);
    await removePostFromList("list-1", "post-1");

    expect(request.mock.calls).toEqual([
      ["/lists/list-1", { method: "POST" }],
      ["/lists/saved-list", { method: "DELETE" }],
      ["/lists/list-1/posts/post-1", { method: "POST" }],
      ["/lists/list-1/posts/post-1/position", { method: "PATCH", body: { position: 2000 } }],
      ["/lists/list-1/posts/post-1", { method: "DELETE" }],
    ]);
  });
});

describe("getListsOverview", () => {
  it("returns an array of lists", () => {
    const result = getListsOverview();
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns lists with required fields", () => {
    const lists = getListsOverview();
    lists.forEach((list) => {
      expect(list.id).toBeTruthy();
      expect(list.routeId).toBeTruthy();
      expect(list.name).toBeTruthy();
      expect(list.createdBy).toBeTruthy();
    });
  });

  it("hydrates createdBy with user data", () => {
    const lists = getListsOverview();
    lists.forEach((list) => {
      expect(list.createdBy.handle).toBeDefined();
    });
  });

  it("returns list posts as hydrated arrays when fixture relationships exist", () => {
    const lists = getListsOverview();

    expect(lists.length).toBeGreaterThan(0);
    lists.forEach((list) => {
      expect(Array.isArray(list.news)).toBe(true);
      list.news.forEach((news) => {
        expect(news.id).toBeTruthy();
        expect(news.text).toBeTruthy();
      });
    });
  });
});

describe("findListById", () => {
  it("returns null for empty id", () => {
    expect(findListById("")).toBeNull();
    expect(findListById(null)).toBeNull();
  });

  it("finds list by id", () => {
    const lists = getListsOverview();
    expect(lists.length).toBeGreaterThan(0);
    const result = findListById(lists[0].id);
    expect(result).toBeTruthy();
    expect(result.id).toBe(lists[0].id);
  });

  it("returns null for unknown id", () => {
    expect(findListById("unknown-id")).toBeNull();
  });
});

describe("LISTS_OVERVIEW", () => {
  it("is a non-empty array", () => {
    expect(LISTS_OVERVIEW.length).toBeGreaterThan(0);
  });
});
