const QUERY_TOKEN_REGEX = /\{query\}/g;

const safeTemplate = (value, fallback = "{query}") =>
  typeof value === "string" ? value : fallback;

const replaceQueryToken = (template, queryValue) =>
  safeTemplate(template).replace(QUERY_TOKEN_REGEX, queryValue);

/**
 * Builds the mixed action/profile suggestion list for the global search UI.
 *
 * Action templates receive both a displaand thebel and a query value, while
 * profiles keep their handle as the executable query. Missing query text falls
 * back to a localized label so quick actions can still render before typing.
 *
 * @param {object} options
 * @param {string} options.query Current search input.
 * @param {Array<object>} [options.actions=[]] Quick action templates.
 * @param {Array<object>} [options.profiles=[]] Profile suggestions.
 * @param {Function} options.t Translation function.
 * @param {string} [options.fallbackQueryLabel] Label used for empty queries.
 * @returns {Array<object>} Suggestion entries with `type`, `displayLabel`, and `queryValue`.
 */
export function buildSearchSuggestionEntries({
  query,
  actions = [],
  profiles = [],
  t,
  fallbackQueryLabel = "tu busqueda",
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
