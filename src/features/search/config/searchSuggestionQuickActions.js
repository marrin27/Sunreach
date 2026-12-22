/**
 * Query-template actions shown before profile suggestions in the search bar.
 *
 * Templates are resolved by `buildSearchSuggestionEntries`; this file only owns
 * action identity, icon choice, and the query shape that will be submitted.
 */
export const SEARCH_SUGGESTION_QUICK_ACTIONS = [
  {
    id: "current-query",
    icon: "fa-magnifying-glass",
    labelTemplate: 'Search for "{query}"',
    queryTemplate: "{query}",
  },
  {
    id: "hashtag-query",
    icon: "fa-hashtag",
    labelTemplate: "#{query}",
    queryTemplate: "#{query}",
  },
  {
    id: "profile-query",
    icon: "fa-user",
    labelKeyTemplate: "search.suggestionsLabel",
    queryTemplate: "{query}",
  },
];
