/**
 * Explore feature schema definitions.
 *
 * Documenta las formas de los datos que utiliza Explore para sus tabs,
 * timelines y perfiles de voz.
 */

/**
 * @typedef {Object} ExploreTab
 * @property {string} id
 * @property {string} labelKey
 */

/**
 * @typedef {Object} ExploreTimelineEntry
 * @property {string} id
 * @property {string} topic
 * @property {string} activity
 * @property {string} [description]
 * @property {string} [media]
 * @property {string} [mediaAlt]
 * @property {string} [mentionsCount]
 * @property {Array<string>} [voices]
 */

/**
 * @typedef {Object} ExploreTimeline
 * @property {string} id
 * @property {Array<ExploreTimelineEntry>} entries
 */
