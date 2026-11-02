import {
  createPostNavigationContract,
  normalizeDetailOrigin,
  resolvePostReturnPath,
} from "../postNavigationContract";
import { postEntityResolver } from "@/features/posts/repositories/postEntity.repository";
import { hasUserHandle } from "@/features/user/repositories/selectors";

// Mock the repository to return the requested entity for test data
jest.mock("@/features/posts/repositories/postEntity.repository", () => ({
  ...jest.requireActual("@/features/posts/repositories/postEntity.repository"),
  postEntityResolver: {
    resolveScoped: jest.fn((type, id, scopeContext = {}) => {
      // Return a minimal entity with container for scope derivation
      const forumId = scopeContext?.forum ?? scopeContext?.scopeSegment;
      if (scopeContext?.scopeType === "forum" && forumId) {
        return {
          id,
          type,
          handle: "@tu_redaccion",
          container: { type: "forum", id: forumId },
        };
      }
      return {
        id,
        type,
        handle: "@tu_redaccion",
        container: { type: "user", id: "user-1" },
      };
    }),
  },
}));

// Mock hasUserHandle to return true for test handles
jest.mock("@/features/user/repositories/selectors", () => ({
  ...jest.requireActual("@/features/user/repositories/selectors"),
  hasUserHandle: jest.fn((handle) => {
    // Allow test handles
    if (handle === "@tu_redaccion" || handle === "@Dailyobject") return true;
    return false;
  }),
}));

describe("postNavigationContract cross-view regression", () => {
  const baseSnapshot = {
    home: { scrollTop: 180 },
    forums: { activeTab: "all", scrollTop: 120 },
    lists: { activeListId: "lista-1", scrollTop: 340 },
    "profile:@tu_redaccion": { activeTab: "news", scrollTop: 260 },
  };

  const setup = (activeSection, activeUserHandle = null) => {
    const navigateToPath = jest.fn();
    const rememberViewState = jest.fn();
    const getViewState = jest.fn((viewKey, fallback) => baseSnapshot[viewKey] ?? fallback);

    const contract = createPostNavigationContract({
      activeSection,
      activeUserHandle,
      getViewState,
      rememberViewState,
      navigateToPath,
    });

    return { contract, navigateToPath, rememberViewState };
  };

  it.each([
    ["Home", "home", null, "home", "/u/tu_redaccion/news/news-1"],
    ["Forums", "forums", null, "forums", "/u/tu_redaccion/news/news-1"],
    ["Lists", "lists", null, "lists", "/u/tu_redaccion/news/news-1"],
    ["Profile", "profile", "@tu_redaccion", "profile:@tu_redaccion", "/u/tu_redaccion/news/news-1"],
  ])(
    "%s: first click opens canonical detail and preserves origin snapshot",
    async (_label, section, handle, expectedOriginKey, expectedPath) => {
      const { contract, navigateToPath, rememberViewState } = setup(section, handle);

      const detailOrigin = await contract.openPostDetail({
        entityType: "news",
        entity: { id: "news-1", handle: "@tu_redaccion" },
      });

      expect(detailOrigin).toEqual(
        expect.objectContaining({
          originViewKey: expectedOriginKey,
          postSelection: expect.objectContaining({ type: "news", id: "news-1" }),
        })
      );
      expect(rememberViewState).toHaveBeenCalledWith(
        expectedOriginKey,
        expect.objectContaining({
          postSelection: expect.objectContaining({ type: "news", id: "news-1" }),
        })
      );
      expect(navigateToPath).toHaveBeenCalledWith(
        expect.stringContaining(expectedPath),
        expect.objectContaining({
          state: expect.objectContaining({
            detailOrigin: expect.objectContaining({ originViewKey: expectedOriginKey }),
            postEntity: expect.objectContaining({ id: "news-1" }),
          }),
        })
      );
    }
  );

  it("opens news media on canonical segmented /photo route", async () => {
    const { contract, navigateToPath } = setup("Home");

    await contract.openPostDetail({
      entityType: "news",
      entity: { id: "news-1", handle: "@tu_redaccion" },
      options: { mediaId: "media-main" },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/news-1/photo/media-main"),
      expect.objectContaining({
        state: expect.objectContaining({
          detailOrigin: expect.objectContaining({
            postSelection: expect.objectContaining({ type: "news", id: "news-1" }),
            mediaId: "media-main",
          }),
        }),
      })
    );
    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("returnTo=%2F"),
      expect.any(Object)
    );
  });

  it("resolves canonical routes for opinion and news", async () => {
    const { contract, navigateToPath } = setup("forums");

    await contract.openPostDetail({ entityType: "opinion", entity: { id: "op-9", handle: "@tu_redaccion" } });
    await contract.openPostDetail({ entityType: "news", entity: { id: "news-7", handle: "@tu_redaccion" } });

    expect(navigateToPath).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/u/tu_redaccion/opinion/op-9"),
      expect.objectContaining({ state: expect.any(Object) })
    );
    expect(navigateToPath).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("/u/tu_redaccion/news/news-7"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("uses handle-based scope when the entity has an author", async () => {
    const { contract, navigateToPath } = setup("Home");

    await contract.openPostDetail({
      entityType: "news",
      entity: { id: "news-33", handle: "@tu_redaccion" },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/news-33"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("prioritizes forum scope when the post is forumOnly", async () => {
    const { contract, navigateToPath } = setup("forums");

    await contract.openPostDetail({
      entityType: "news",
      entity: {
        id: "news-44",
        forumOnly: true,
        forumName: "Forum Alertas Urbanas",
        handle: "@tu_redaccion",
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/f/forum-alertas-urbanas/news/news-44"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("derives forum routeContext in Forums view from the entity even if news has an author", async () => {
    const { contract, navigateToPath } = setup("forums");

    await contract.openPostDetail({
      entityType: "news",
      entity: {
        id: "forum-news-77",
        handle: "@tu_redaccion",
        forumId: "forum-tech",
        forum: { routeId: "forum-tech" },
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/f/forum-tech/news/forum-news-77"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("uses the forum route slug when forum metadata contains both slug and database ID", async () => {
    const { contract, navigateToPath } = setup("forums");

    await contract.openPostDetail({
      entityType: "news",
      entity: {
        id: "forum-news-88",
        forumId: "forum-database-id",
        forum: {
          id: "forum-database-id",
          routeId: "community+sports",
        },
        container: { type: "forum", id: "forum-database-id" },
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/f/community+sports/news/forum-news-88"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("uses a post's public route id instead of its database id", async () => {
    const { contract, navigateToPath } = setup("Home");
    postEntityResolver.resolveScoped.mockResolvedValueOnce({
      id: "database-post-id",
      entityId: "database-post-id",
      type: "news",
      handle: "@tu_redaccion",
      container: { type: "user", id: "user-1" },
    });

    await contract.openPostDetail({
      entityType: "news",
      entity: {
        id: "public-route-id",
        entityId: "database-post-id",
        handle: "@tu_redaccion",
      },
    });

    expect(postEntityResolver.resolveScoped).toHaveBeenLastCalledWith(
      "news",
      "database-post-id",
      null
    );
    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/public-route-id"),
      expect.any(Object)
    );
  });

  it("uses the forum title when route slug fields are empty", async () => {
    const { contract, navigateToPath } = setup("forums");

    await contract.openPostDetail({
      entityType: "news",
      entity: {
        id: "forum-news-89",
        forumId: "forum-database-id",
        forum: { id: "forum-database-id", title: "Test Forum", routeSlug: "" },
        container: { type: "forum", id: "forum-database-id" },
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/f/test-forum/news/forum-news-89"),
      expect.any(Object)
    );
  });

  it("falls back to author scope when Forums has no forum metadata as a controlled fallback", async () => {
    const { contract, navigateToPath } = setup("forums");

    await contract.openPostDetail({
      entityType: "news",
      entity: {
        id: "forum-news-without-forum",
        handle: "@tu_redaccion",
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/forum-news-without-forum"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it.each([
    ["home", "/home"],
    ["forums", "/forums/tabs/home"],
    ["lists", "/lists/lista-1"],
    ["profile:@tu_redaccion", "/u/tu_redaccion/tabs/news"],
  ])("%s: closing media/detail returns to the correct origin", (originViewKey, expectedPath) => {
    const detailOrigin = normalizeDetailOrigin({
      originViewKey,
      originSnapshot: baseSnapshot[originViewKey] ?? { scrollTop: 0 },
      postSelection: { type: "news", id: "news-1", ownerViewKey: originViewKey, snapshot: baseSnapshot[originViewKey] ?? { scrollTop: 0 } },
      mediaId: "news-1-media-main",
    });

    expect(resolvePostReturnPath(detailOrigin, "/home")).toBe(expectedPath);
  });

  it("closePostSelection prioritizes originPath and maintains strict aliases", () => {
    const { contract, navigateToPath } = setup("Home");
    const detailOrigin = normalizeDetailOrigin({
      originViewKey: "forums",
      originPath: "/history/tabs/news",
      postSelection: { type: "news", id: "news-1", ownerViewKey: "forums", snapshot: { activeTab: "Home" } },
    });

    expect(contract.closePostDetail).toBe(contract.closePostSelection);
    expect(contract.closePostMedia).toBe(contract.closePostSelection);

    const targetPath = contract.closePostSelection({ detailOrigin, fallbackPath: "/home" });

    expect(targetPath).toBe("/history/tabs/news");
    expect(navigateToPath).toHaveBeenCalledWith("/history/tabs/news", { replace: true });
  });

  it("resolvePostReturnPath reconstructs by snapshot/owner and then uses explicit fallback", () => {
    const reconstructed = resolvePostReturnPath({
      postSelection: {
        type: "news",
        id: "news-1",
        ownerViewKey: "notifications",
        snapshot: { activeTab: "menciones" },
      },
    });

    expect(reconstructed).toBe("/notifications/tabs/menciones");

    const fallbackToOwnerSection = resolvePostReturnPath(
      {
        postSelection: {
          type: "news",
          id: "news-1",
          ownerViewKey: "notifications",
          snapshot: {},
        },
      },
      ""
    );

    expect(fallbackToOwnerSection).toBe("/notifications/tabs/all");
  });

  it("navigates to fallback when closePostDetail is called without detailOrigin", () => {
    const { contract, navigateToPath } = setup("Home");

    const targetPath = contract.closePostDetail();

    expect(targetPath).toBe("/home");
    expect(navigateToPath).toHaveBeenCalledWith("/home", { replace: true });
  });
});