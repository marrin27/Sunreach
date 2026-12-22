import { act, renderHook, waitFor } from "@testing-library/react";

import useHomePostState from "../useHomePostState";
import { listNewsPage } from "../../feature-data/home.api";
import { listFollowingUserSummaries } from "@/features/following/repositories/following.repository";

jest.mock("../../feature-data/home.api", () => ({
  __esModule: true,
  listNewsPage: jest.fn(),
}));

jest.mock("@/features/following/repositories/following.repository", () => ({
  __esModule: true,
  listFollowingUserSummaries: jest.fn(),
}));

const emptyPage = { items: [], nextCursor: null, hasMore: false };

describe("useHomePostState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listNewsPage.mockResolvedValue(emptyPage);
    listFollowingUserSummaries.mockResolvedValue([]);
  });

  it("loads the users post when Home opens on following", async () => {
    renderHook(() =>
      useHomePostState({
        shouldRenderFullLayout: true,
        initialActivePostTab: "following",
        routeIdentity: "home:following",
      })
    );

    await waitFor(() => {
      expect(listNewsPage).toHaveBeenCalledWith({
        source: "users",
        types: ["news"],
        limit: 50,
      });
    });

    await waitFor(() => {
      expect(listFollowingUserSummaries).toHaveBeenCalledTimes(1);
    });
  });

  it("loads the forums post when the Home tab changes to forums", async () => {
    const { result } = renderHook(() =>
      useHomePostState({
        shouldRenderFullLayout: true,
        initialActivePostTab: "following",
        routeIdentity: "home:following",
      })
    );

    await waitFor(() => {
      expect(listNewsPage).toHaveBeenCalledWith({
        source: "users",
        types: ["news"],
        limit: 50,
      });
    });

    act(() => {
      result.current.setActivePostTab("forums");
    });

    await waitFor(() => {
      expect(listNewsPage).toHaveBeenCalledWith({
        source: "forums",
        types: ["news"],
        limit: 50,
      });
    });
  });

  it("does not show authors outside the authenticated following list", async () => {
    listFollowingUserSummaries.mockResolvedValue([
      {
        id: "followed-user",
        displayName: "Fuente Seguida",
        handle: "@FuenteSeguida",
      },
    ]);
    listNewsPage.mockResolvedValue({ ...emptyPage, items: [
      {
        id: "news-followed",
        authorId: "followed-user",
        displayName: "Fuente Seguida",
        handle: "@FuenteSeguida",
        text: "News from a followed source",
        publishedAt: "2026-05-20T10:00:00.000Z",
        comments: [],
      },
      {
        id: "news-unfollowed",
        authorId: "unfollowed-user",
        displayName: "Unfollowed Source",
        handle: "@unfollowedSource",
        text: "News from an unfollowed source",
        publishedAt: "2026-05-20T10:00:00.000Z",
        comments: [],
      },
    ] });

    const { result } = renderHook(() =>
      useHomePostState({
        shouldRenderFullLayout: true,
        initialActivePostTab: "following",
        routeIdentity: "home:following",
      })
    );

    await waitFor(() => {
      expect(result.current.timelineNews).toHaveLength(1);
    });

    expect(result.current.timelineNews[0]).toEqual(
      expect.objectContaining({
        id: "news-followed",
        handle: "@FuenteSeguida",
      })
    );
    expect(result.current.subscriptions).toEqual([
      expect.objectContaining({
        displayName: "Fuente Seguida",
        handle: "@FuenteSeguida",
      }),
    ]);
  });

  describe("load more", () => {
    const buildNews = (id) => ({
      id,
      authorId: "followed-user",
      displayName: "Fuente Seguida",
      handle: "@FuenteSeguida",
      text: id,
      publishedAt: "2026-05-20T10:00:00.000Z",
      comments: [],
    });

    const renderHome = () =>
      renderHook(() =>
        useHomePostState({
          shouldRenderFullLayout: true,
          initialActivePostTab: "following",
          routeIdentity: "home:following",
        })
      );

    beforeEach(() => {
      listFollowingUserSummaries.mockResolvedValue([
        { id: "followed-user", displayName: "Fuente Seguida", handle: "@FuenteSeguida" },
      ]);
    });

    it("exposes no further page when the backend reports none", async () => {
      const { result } = renderHome();

      await waitFor(() => expect(result.current.isLoadingNews).toBe(false));

      expect(result.current.newsPagination.hasMore).toBe(false);
    });

    it("appends the next page with the stored cursor and drops duplicates", async () => {
      listNewsPage
        .mockResolvedValueOnce({ items: [buildNews("a")], nextCursor: "cursor-1", hasMore: true })
        .mockResolvedValueOnce({ items: [buildNews("a"), buildNews("b")], nextCursor: null, hasMore: false });
      const { result } = renderHome();

      await waitFor(() => expect(result.current.newsPagination.hasMore).toBe(true));
      await act(async () => {
        await result.current.newsPagination.onLoadMore();
      });

      expect(listNewsPage).toHaveBeenLastCalledWith({
        source: "users",
        types: ["news"],
        limit: 50,
        cursor: "cursor-1",
      });
      expect(result.current.timelineNews.map((entry) => entry.id)).toEqual(["a", "b"]);
      expect(result.current.newsPagination.hasMore).toBe(false);
    });

    it("keeps the loaded posts and allows a retry when a page fails", async () => {
      listNewsPage
        .mockResolvedValueOnce({ items: [buildNews("a")], nextCursor: "cursor-1", hasMore: true })
        .mockRejectedValueOnce(new Error("failed"));
      const { result } = renderHome();

      await waitFor(() => expect(result.current.newsPagination.hasMore).toBe(true));
      await act(async () => {
        await result.current.newsPagination.onLoadMore();
      });

      expect(result.current.timelineNews).toHaveLength(1);
      expect(result.current.newsPagination.error).toBeInstanceOf(Error);
      expect(result.current.newsPagination.hasMore).toBe(true);
      expect(result.current.newsPagination.isLoading).toBe(false);
    });
  });
});
