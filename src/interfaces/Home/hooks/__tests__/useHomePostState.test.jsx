import { act, renderHook, waitFor } from "@testing-library/react";

import useHomePostState from "../useHomePostState";
import { listNews } from "../../feature-data/home.api";
import { listFollowingUserSummaries } from "@/features/following/repositories/following.repository";

jest.mock("../../feature-data/home.api", () => ({
  __esModule: true,
  listNews: jest.fn(),
}));

jest.mock("@/features/following/repositories/following.repository", () => ({
  __esModule: true,
  listFollowingUserSummaries: jest.fn(),
}));

describe("useHomePostState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listNews.mockResolvedValue([]);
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
      expect(listNews).toHaveBeenCalledWith({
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
      expect(listNews).toHaveBeenCalledWith({
        source: "users",
        types: ["news"],
        limit: 50,
      });
    });

    act(() => {
      result.current.setActivePostTab("forums");
    });

    await waitFor(() => {
      expect(listNews).toHaveBeenCalledWith({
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
    listNews.mockResolvedValue([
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
    ]);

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
});
