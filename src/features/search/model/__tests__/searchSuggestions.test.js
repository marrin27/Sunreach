import { buildSearchSuggestionEntries } from "../searchSuggestions";

describe("buildSearchSuggestionEntries", () => {
  const mockT = (key, vars, fallback) => {
    if (vars?.query) {
      return fallback.replace("{query}", vars.query);
    }
    return fallback;
  };

  it("returns combined action and user entries", () => {
    const actions = [
      { labelTemplate: "Search for {query}", queryTemplate: "{query}" },
    ];
    const users = [{ handle: "@user1", displayName: "User 1" }];

    const result = buildSearchSuggestionEntries({
      query: "test",
      actions,
      users,
      t: mockT,
    });

    expect(result).toHaveLength(2);
    expect(result[0].type).toBe("action");
    expect(result[1].type).toBe("profile");
  });

  it("replaces query token in action label", () => {
    const actions = [
      { labelTemplate: "Search for {query}", queryTemplate: "{query}" },
    ];

    const result = buildSearchSuggestionEntries({
      query: "news",
      actions,
      users: [],
      t: mockT,
    });

    expect(result[0].displayLabel).toContain("news");
  });

  it("uses fallback label for empty query", () => {
    const actions = [
      { labelTemplate: "Search for {query}", queryTemplate: "{query}" },
    ];

    const result = buildSearchSuggestionEntries({
      query: "",
      actions,
      users: [],
      t: mockT,
      fallbackQueryLabel: "tu busqueda",
    });

    expect(result[0].displayLabel).toContain("tu busqueda");
  });

  it("sets user queryValue to handle", () => {
    const users = [{ handle: "@testuser", displayName: "Test" }];

    const result = buildSearchSuggestionEntries({
      query: "",
      actions: [],
      users,
      t: mockT,
    });

    expect(result[0].queryValue).toBe("@testuser");
  });

  it("handles translation function for action labels", () => {
    const actions = [
      { labelKeyTemplate: "search.action", labelTemplate: "Search {query}", queryTemplate: "{query}" },
    ];

    const t = (key, vars, fallback) => `translated:${vars?.query || ""}`;

    const result = buildSearchSuggestionEntries({
      query: "test",
      actions,
      users: [],
      t,
    });

    expect(result[0].displayLabel).toContain("translated:");
  });
});
