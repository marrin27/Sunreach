import {
  getSearchPeopleResults,
  getSearchNewsResults,
  getSearchSuggestionUsers,
  SEARCH_PEOPLE_RESULTS,
  SEARCH_NEWS_RESULTS,
} from "../search.repository";

describe("getSearchPeopleResults", () => {
  it("returns an array", () => {
    const result = getSearchPeopleResults();
    expect(Array.isArray(result)).toBe(true);
  });

  it("has people with required fields when not empty", () => {
    const results = getSearchPeopleResults();
    if (results.length > 0) {
      results.forEach((person) => {
        expect(person.id).toBeTruthy();
        expect(person.displayName).toBeTruthy();
        expect(person.handle).toBeTruthy();
        expect(person.initials).toBeTruthy();
      });
    }
  });

  it("includes role field when not empty", () => {
    const results = getSearchPeopleResults();
    if (results.length > 0) {
      results.forEach((person) => {
        expect(person.role).toBeTruthy();
      });
    }
  });
});

describe("getSearchNewsResults", () => {
  it("returns an array of news results", () => {
    const result = getSearchNewsResults();
    expect(Array.isArray(result)).toBe(true);
  });

  it("hydrates news with user identity", () => {
    const results = getSearchNewsResults();
    results.forEach((news) => {
      expect(news.displayName).toBeDefined();
      expect(news.handle).toBeDefined();
    });
  });
});

describe("getSearchSuggestionUsers", () => {
  it("returns at most 4 suggestions", () => {
    const result = getSearchSuggestionUsers();
    expect(result.length).toBeLessThanOrEqual(4);
  });

  it("returns a subset of people results", () => {
    const suggestions = getSearchSuggestionUsers();
    const allPeople = getSearchPeopleResults();
    if (allPeople.length > 0) {
      expect(suggestions[0]).toEqual(allPeople[0]);
    }
  });
});

describe("SEARCH_PEOPLE_RESULTS", () => {
  it("is an array", () => {
    expect(Array.isArray(SEARCH_PEOPLE_RESULTS)).toBe(true);
  });
});

describe("SEARCH_NEWS_RESULTS", () => {
  it("is an array", () => {
    expect(Array.isArray(SEARCH_NEWS_RESULTS)).toBe(true);
  });
});
