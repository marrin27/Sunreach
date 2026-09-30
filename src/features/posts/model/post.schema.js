/**
 * Post entity schema definitions.
 *
 * This module documents the public post shape used by the Posts feature.
 * It is intentionally lightweight and intended for discovery via JSDoc.
 */

/**
 * @typedef {Object} PostStats
 * @property {number} replies
 * @property {number} retweets
 * @property {number} likes
 * @property {number} dislikes
 * @property {number} views
 */

/**
 * @typedef {Object} PostAttachment
 * @property {Array<Object>} media
 * @property {Array<Object>} links
 */

/**
 * @typedef {Object} PostForumInfo
 * @property {string} id
 * @property {string} title
 * @property {string} routeId
 * @property {string} routeSlug
 * @property {string|null} bannerUrl
 * @property {string|null} bannerAlt
 */

/**
 * @typedef {Object} PostEntity
 * @property {string} id
 * @property {string} publicId
 * @property {string} type
 * @property {string} displayName
 * @property {string} handle
 * @property {string} initials
 * @property {string|null} avatarUrl
 * @property {boolean} isVerified
 * @property {string} authorId
* @property {string|null} publishedAt
  * @property {string|null} updatedAt
  * @property {string} text
 * @property {PostStats} stats
 * @property {PostAttachment} attachments
 * @property {string|null} media
 * @property {PostForumInfo|null} forum
 */

/**
 * Legacy name retained while individual post entities migrate to PostEntity.
 *
 * @typedef {PostEntity} PostEntity
 */
