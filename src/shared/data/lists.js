import { hydrateProfileEntry } from "./profiles";
import {
  LISTS_FEATURED_SOURCE_BLUEPRINTS,
  LISTS_OVERVIEW_BLUEPRINTS,
} from "./entities/lists";

const hydrateListReply = (reply) => ({
  ...reply,
  ...hydrateProfileEntry(reply),
});

const hydrateListComment = (comment) => ({
  ...comment,
  ...hydrateProfileEntry(comment),
  replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateListReply) : [],
});

const hydrateListPost = (post) => ({
  ...post,
  routeId: String(post.routeId ?? post.id),
  ...hydrateProfileEntry(post),
  comments: Array.isArray(post.comments) ? post.comments.map(hydrateListComment) : [],
});

const hydrateListEntry = (list) => ({
  ...list,
  routeId: String(list.routeId ?? list.id),
  createdBy: {
    ...list.createdBy,
    ...hydrateProfileEntry(list.createdBy),
  },
  posts: Array.isArray(list.posts) ? list.posts.map(hydrateListPost) : [],
});

const LISTS_OVERVIEW_BASE = LISTS_OVERVIEW_BLUEPRINTS;

export const LISTS_OVERVIEW = LISTS_OVERVIEW_BASE.map(hydrateListEntry);

export const LISTS_FEATURED_SOURCES = LISTS_FEATURED_SOURCE_BLUEPRINTS.map((source) => ({
  ...source,
  ...hydrateProfileEntry(source),
}));
