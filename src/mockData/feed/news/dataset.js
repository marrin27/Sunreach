import { NEWS_ATTACHMENTS_BY_ID } from "./attachments";
import { NEWS_COMMENTS_BY_ID } from "./comments";
import { NEWS_CORE_DATASET } from "./core";

/**
 * Fixed seed date used to keep relative mock news timelines stable.
 *
 * @type {string}
 */
export const NEWS_REFERENCE_DATE = "2024-10-18T10:15:00.000Z";

/**
 * Canonical news dataset with comments and attachments merged by id.
 *
 * @type {Array<Object>}
 */
export const NEWS_DATASET = NEWS_CORE_DATASET.map((newsItem) => {
  const hasComments = Object.prototype.hasOwnProperty.call(NEWS_COMMENTS_BY_ID, newsItem.id);
  const hasAttachments = Object.prototype.hasOwnProperty.call(NEWS_ATTACHMENTS_BY_ID, newsItem.id);

  return {
    ...newsItem,
    ...(hasComments ? { comments: NEWS_COMMENTS_BY_ID[newsItem.id] } : {}),
    ...(hasAttachments ? { attachments: NEWS_ATTACHMENTS_BY_ID[newsItem.id] } : {}),
  };
});
