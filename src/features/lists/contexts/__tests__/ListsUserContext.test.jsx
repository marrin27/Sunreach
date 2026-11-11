import { act, renderHook, waitFor } from "@testing-library/react";
import { isMockApiMode } from "@/api/httpClient";
import {
  addPostToList,
  getAllListPosts,
  listListsOverview,
  removePostFromList,
  removeList,
  updateListPostPosition,
} from "../../repositories/lists.repository";
import { UserListsProvider, useUserLists } from "../ListsUserContext";

jest.mock("@/api/httpClient", () => ({
  isMockApiMode: jest.fn(() => false),
}));

jest.mock("@/features/user/repositories", () => ({
  getCurrentUser: () => ({ id: "owner-1", displayName: "Owner", handle: "owner" }),
}));

jest.mock("../../repositories/lists.repository", () => ({
  addPostToList: jest.fn(),
  createList: jest.fn(),
  getAllListPosts: jest.fn(),
  listListsOverview: jest.fn(),
  removePostFromList: jest.fn(),
  removeList: jest.fn(),
  savePublicList: jest.fn(),
  updateListPostPosition: jest.fn(),
}));

describe("ListsUserProvider API-backed state", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isMockApiMode.mockReturnValue(false);
    listListsOverview.mockResolvedValue([
      {
        id: "list-1",
        routeId: "list-1",
        name: "Reading list",
        createdBy: { id: "owner-1", isCurrentUser: true },
        news: [
          { id: "post-a", _id: "db-a", postId: "db-a", text: "A", position: 1000 },
          { id: "post-b", _id: "db-b", postId: "db-b", text: "B", position: 2000 },
        ],
      },
      {
        id: "saved-list",
        routeId: "saved-list",
        name: "Saved list",
        createdBy: { id: "other-owner", isCurrentUser: false },
        news: [],
      },
    ]);
    removeList.mockResolvedValue(undefined);
  });

  it("persists manual post reordering through the position endpoint", async () => {
    const { result } = renderHook(() => useUserLists(), {
      wrapper: UserListsProvider,
    });

    await waitFor(() => expect(result.current.lists).toHaveLength(2));

    await act(async () => {
      await result.current.movePostInList("list-1", "post-b", "up");
    });

    expect(updateListPostPosition).toHaveBeenCalledWith("list-1", "db-b", 999);
    expect(result.current.lists[0].news.map((item) => item.id)).toEqual([
      "post-b",
      "post-a",
    ]);
    expect(getAllListPosts).not.toHaveBeenCalled();
  });

  it("refreshes list preview metadata after adding or removing a post", async () => {
    addPostToList.mockResolvedValue(undefined);
    removePostFromList.mockResolvedValue(undefined);
    getAllListPosts.mockResolvedValue({
      items: [
        { id: "post-a", _id: "db-a", postId: "db-a", text: "A" },
        { id: "post-b", _id: "db-b", postId: "db-b", text: "B" },
      ],
      count: 2,
    });

    const { result } = renderHook(() => useUserLists(), {
      wrapper: UserListsProvider,
    });

    await waitFor(() => expect(result.current.lists).toHaveLength(2));
    await act(async () => {
      await result.current.loadListPosts("list-1");
    });
    expect(listListsOverview).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.addNewsToList(
        { id: "post-c", _id: "db-c", text: "C" },
        "list-1"
      );
    });
    expect(listListsOverview).toHaveBeenCalledTimes(2);
    expect(result.current.lists[0].news.map((item) => item.id)).toEqual([
      "post-c",
      "post-a",
      "post-b",
    ]);

    await act(async () => {
      await result.current.removeNewsFromList("post-c", "list-1");
    });
    expect(listListsOverview).toHaveBeenCalledTimes(3);
    expect(result.current.lists[0].news.map((item) => item.id)).toEqual([
      "post-a",
      "post-b",
    ]);
  });

  it("removes own and saved lists from local state only after the endpoint succeeds", async () => {
    const { result } = renderHook(() => useUserLists(), {
      wrapper: UserListsProvider,
    });

    await waitFor(() => expect(result.current.lists).toHaveLength(2));
    removeList.mockRejectedValueOnce(new Error("Request failed"));

    await expect(result.current.removeList("saved-list")).rejects.toThrow("Request failed");
    expect(result.current.lists.map((list) => list.id)).toEqual(["list-1", "saved-list"]);

    removeList.mockResolvedValueOnce(undefined);
    await act(async () => {
      await result.current.removeList("list-1");
    });

    expect(removeList).toHaveBeenLastCalledWith("list-1");
    expect(result.current.lists.map((list) => list.id)).toEqual(["saved-list"]);
  });
});
