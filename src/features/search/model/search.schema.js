/**
 * Search feature schema definitions.
 *
 * Documents the shapes of search results and suggestions.
 */

/**
 * @typedef {Object} SearchSuggestion
 * @property {string} id
 * @property {string} label
 * @property {string} type
 * @property {string} [subtitle]
 */

/**
 * @typedef {Object} SearchResultItem
 * @property {string} id
 * @property {string} type
 * @property {string} title
 * @property {string} subtitle
 * @property {Object|null} metadata
 */
