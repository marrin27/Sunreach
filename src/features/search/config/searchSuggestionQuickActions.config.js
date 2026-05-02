export const SEARCH_SUGGESTION_QUICK_ACTIONS = [
  {
    id: "current-query",
    icon: "fa-magnifying-glass",
    labelTemplate: 'Buscar "{query}"',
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
