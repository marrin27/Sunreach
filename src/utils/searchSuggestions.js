const QUERY_TOKEN_REGEX = /\{query\}/g;

const safeTemplate = (value, fallback = "{query}") =>
  typeof value === "string" ? value : fallback;

const replaceQueryToken = (template, queryValue) =>
  safeTemplate(template).replace(QUERY_TOKEN_REGEX, queryValue);

export function buildSearchSuggestionEntries({
  query,
  actions = [],
  profiles = [],
  t,
  fallbackQueryLabel = "tu búsqueda",
}) {
  const normalizedQuery = typeof query === "string" ? query.trim() : "";
  const fallbackLabel = normalizedQuery || fallbackQueryLabel;

  const actionEntries = actions.map((action) => {
    const labelTemplate = action.labelKeyTemplate
      ? t?.(action.labelKeyTemplate, { query: fallbackLabel }, fallbackLabel)
      : replaceQueryToken(action.labelTemplate, fallbackLabel);

    return {
      ...action,
      type: "action",
      displayLabel: labelTemplate,
      queryValue: replaceQueryToken(action.queryTemplate, normalizedQuery),
    };
  });

  const profileEntries = profiles.map((profile) => ({
    ...profile,
    type: "profile",
    queryValue: profile.handle,
  }));

  return [...actionEntries, ...profileEntries];
}
