import { act, renderHook, waitFor } from "@testing-library/react";

import useHomeFeedState from "../useHomeFeedState";
import { listNews } from "../../feature-data/home.api";
import { listFollowingProfiles } from "../../../../features/following/repositories/followingRepository";

jest.mock("../../feature-data/home.api", () => ({
  __esModule: true,
  listNews: jest.fn(),
}));

jest.mock("../../../../features/following/repositories/followingRepository", () => ({
  __esModule: true,
  listFollowingProfiles: jest.fn(),
}));

describe("useHomeFeedState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listNews.mockResolvedValue([]);
    listFollowingProfiles.mockResolvedValue([]);
  });

  it("loads the users feed when Home opens on following", async () => {
    renderHook(() =>
      useHomeFeedState({
        shouldRenderFullLayout: true,
        initialActiveFeedTab: "following",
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
      expect(listFollowingProfiles).toHaveBeenCalledTimes(1);
    });
  });

  it("loads the forums feed when the Home tab changes to forums", async () => {
    const { result } = renderHook(() =>
      useHomeFeedState({
        shouldRenderFullLayout: true,
        initialActiveFeedTab: "following",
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
      result.current.setActiveFeedTab("forums");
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
    listFollowingProfiles.mockResolvedValue([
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
        text: "Noticia de una fuente seguida",
        newsedAt: "2026-05-20T10:00:00.000Z",
        comments: [],
      },
      {
        id: "news-unfollowed",
        authorId: "unfollowed-user",
        displayName: "Fuente No Seguida",
        handle: "@FuenteNoSeguida",
        text: "Noticia de una fuente no seguida",
        newsedAt: "2026-05-20T10:00:00.000Z",
        comments: [],
      },
    ]);

    const { result } = renderHook(() =>
      useHomeFeedState({
        shouldRenderFullLayout: true,
        initialActiveFeedTab: "following",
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
