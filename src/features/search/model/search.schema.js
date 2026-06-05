/**
 * Search feature schema definitions.
 *
 * Documenta las formas de los resultados de búsqueda y sugerencias.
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
