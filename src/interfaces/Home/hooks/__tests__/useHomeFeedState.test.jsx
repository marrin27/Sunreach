import { act, renderHook, waitFor } from "@testing-library/react";

import useHomeFeedState from "../useHomeFeedState";
import { listNews } from "../../feature-data/home.api";

jest.mock("../../feature-data/home.api", () => ({
  __esModule: true,
  listNews: jest.fn(),
}));

describe("useHomeFeedState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listNews.mockResolvedValue([]);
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
});
