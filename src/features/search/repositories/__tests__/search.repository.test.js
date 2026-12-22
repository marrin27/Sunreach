import http from "@/api/httpClient";
import {
  listSearchNewsResults,
  listSearchPeopleResults,
  listSearchSuggestionUsers,
} from "../search.repository";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

describe("search repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("skips the backend for an empty people query", async () => {
    await expect(listSearchPeopleResults({ query: "   " })).resolves.toEqual([]);
    expect(http.get).not.toHaveBeenCalled();
  });

  it("maps backend people results", async () => {
    http.get.mockResolvedValue({
      items: [
        {
          id: "user-1",
          handle: "reporter",
          displayName: "Reporter One",
          initials: "RO",
          avatarUrl: null,
          bio: "Desk reporter",
        },
      ],
    });

    const result = await listSearchPeopleResults({ query: "reporter" });

    expect(http.get).toHaveBeenCalledWith("/search/people?q=reporter&limit=20");
    expect(result).toEqual([
      expect.objectContaining({
        id: "user-1",
        handle: "reporter",
        displayName: "Reporter One",
        role: "",
      }),
    ]);
  });

  it("rejects a malformed people payload", async () => {
    http.get.mockResolvedValue({ results: [] });

    await expect(listSearchPeopleResults({ query: "reporter" })).rejects.toThrow(
      "Invalid people search response"
    );
  });

  it("skips the backend for an empty news query", async () => {
    await expect(listSearchNewsResults({ query: "" })).resolves.toEqual([]);
    expect(http.get).not.toHaveBeenCalled();
  });

  it("rejects a malformed news payload", async () => {
    http.get.mockResolvedValue({ results: [] });

    await expect(listSearchNewsResults({ query: "news" })).rejects.toThrow(
      "Invalid news search response"
    );
  });

  it("loads suggestion users from the discover endpoint", async () => {
    http.get.mockResolvedValue({
      items: [{ id: "user-2", handle: "editor", displayName: "Editor Two" }],
    });

    const result = await listSearchSuggestionUsers();

    expect(http.get).toHaveBeenCalledWith("/users/discover?limit=4");
    expect(result).toHaveLength(1);
    expect(result[0].handle).toBe("editor");
  });
});
