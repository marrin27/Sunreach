/**
 * Post entity schema definitions.
 *
 * This module documents the public post shape used by the Posts feature.
 * It is intentionally lightweight and intended for discovery via JSDoc.
 */

/**
 * @typedef {Object} FeedStats
 * @property {number} replies
 * @property {number} retweets
 * @property {number} likes
 * @property {number} dislikes
 * @property {number} views
 */

/**
 * @typedef {Object} FeedAttachment
 * @property {Array<Object>} media
 * @property {Array<Object>} links
 */

/**
 * @typedef {Object} FeedForumInfo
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
 * @property {string|null} newsedAt
 * @property {string|null} publishedAt
 * @property {string} text
 * @property {FeedStats} stats
 * @property {FeedAttachment} attachments
 * @property {string|null} media
 * @property {FeedForumInfo|null} forum
 */

/**
 * Legacy name retained while individual post entities migrate to PostEntity.
 *
 * @typedef {PostEntity} FeedEntity
 */
