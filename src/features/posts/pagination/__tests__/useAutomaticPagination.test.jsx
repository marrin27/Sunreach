import { act, renderHook } from "@testing-library/react";

import useAutomaticPagination from "../useAutomaticPagination";

describe("useAutomaticPagination", () => {
  it("requests a page once for the current cursor", async () => {
    const loadNextPage = jest.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useAutomaticPagination({
        enabled: true,
        hasMore: true,
        isLoading: false,
        cursor: "cursor-1",
        loadNextPage,
      })
    );

    await act(async () => {
      result.current.requestNextPage();
      result.current.requestNextPage();
    });

    expect(loadNextPage).toHaveBeenCalledTimes(1);
    expect(loadNextPage).toHaveBeenCalledWith({ cursor: "cursor-1" });
  });

  it("does not request more pages after hasMore becomes false", async () => {
    const loadNextPage = jest.fn().mockResolvedValue(undefined);
    const { result, rerender } = renderHook(
      ({ hasMore }) =>
        useAutomaticPagination({
          enabled: true,
          hasMore,
          isLoading: false,
          cursor: "cursor-1",
          loadNextPage,
        }),
      { initialProps: { hasMore: true } }
    );

    await act(async () => {
      result.current.requestNextPage();
    });

    rerender({ hasMore: false });

    await act(async () => {
      result.current.requestNextPage();
    });

    expect(loadNextPage).toHaveBeenCalledTimes(1);
  });

  it("allows a new request when the cursor advances", async () => {
    const loadNextPage = jest.fn().mockResolvedValue(undefined);
    const { result, rerender } = renderHook(
      ({ cursor }) =>
        useAutomaticPagination({
          enabled: true,
          hasMore: true,
          isLoading: false,
          cursor,
          loadNextPage,
        }),
      { initialProps: { cursor: "cursor-1" } }
    );

    await act(async () => {
      result.current.requestNextPage();
    });

    rerender({ cursor: "cursor-2" });

    await act(async () => {
      result.current.requestNextPage();
    });

    expect(loadNextPage).toHaveBeenCalledTimes(2);
    expect(loadNextPage).toHaveBeenLastCalledWith({ cursor: "cursor-2" });
  });
});
