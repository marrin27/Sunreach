import { formatRelativeTime } from "@/utils/date";
import { normalizeUserHandle as normalizeUserHandleFromDataset } from "@/features/user/repositories";
import { resolvePublishedAt } from "@/contracts/dateResolution";

/**
 * Adds relative-time labels to a comment and its direct replies.
 *
 * @param {object} comment Comment entity.
 * @param {number} currentNow Clock value used for relative labels.
 * @returns {object} Comment decorated for Home rendering.
 */
export function decorateComment(comment, currentNow) {
  return {
    ...comment,
    time: formatRelativeTime(resolvePublishedAt(comment), { now: currentNow }),
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      time: formatRelativeTime(resolvePublishedAt(reply), { now: currentNow }),
    })),
  };
}

/**
 * Adds Home-facing relative-time labels to a news item and comments.
 *
 * @param {object} news News entity.
 * @param {number} currentNow Clock value used for relative labels.
 * @returns {object} News item decorated for Home rendering.
 */
export function decorateNews(news, currentNow) {
  return {
    ...news,
    time: formatRelativeTime(resolvePublishedAt(news), { now: currentNow }),
    comments: (news.comments ?? []).map((comment) =>
      decorateComment(comment, currentNow)
    ),
  };
}

/**
 * Builds a lookup index for followed profiles.
 *
 * Profiles can be matched by normalized handle, id, or display name because
 * Home post items may carry different author identifiers.
 *
 * @param {Array<object>} followingUsers Followed profile records.
 * @returns {Map<string, object>} Profile lookup index.
 */
export function buildFollowingUserIndex(followingUsers) {
  const index = new Map();

  followingUsers.forEach((profile) => {
    if (profile.handle) {
      index.set(
        normalizeUserHandleFromDataset(profile.handle, profile.id),
        profile
      );
    }

    index.set(profile.id, profile);

    if (profile.displayName) {
      index.set(profile.displayName.toLowerCase(), profile);
    }
  });

  return index;
}

/**
 * Finds the followed profile that authored a Home post item.
 *
 * Post items can carry different author identifiers (handle, author id, item
 * id, display name), so every known key is tried against the index.
 *
 * @param {object} entry Home post item.
 * @param {Map<string, object>} followingUserIndex Followed profile index.
 * @param {Function} normalizeUserHandle Handle normalizer.
 * @returns {object|null} Followed profile or null when the author is not followed.
 */
export function findFollowedProfile(entry, followingUserIndex, normalizeUserHandle) {
  const normalizedHandle = entry.handle
    ? normalizeUserHandle(entry.handle, entry.id)
    : null;

  return (
    (normalizedHandle && followingUserIndex.get(normalizedHandle)) ||
    followingUserIndex.get(entry.authorId) ||
    followingUserIndex.get(entry.id) ||
    (entry.displayName
      ? followingUserIndex.get(String(entry.displayName).toLowerCase())
      : null) ||
    null
  );
}

/**
 * Builds the Home "following" filter bar from the real followed-users list.
 *
 * The bar must not depend on which posts happen to be loaded, otherwise it
 * would show fewer people than the Following page. Only the fields the bar
 * renders are kept.
 *
 * @param {Array<object>} followingUsers Followed profile records.
 * @returns {Array<object>} Subscription filter items.
 */
export function buildSubscriptions(followingUsers) {
  const seen = new Set();

  return followingUsers.reduce((items, profile) => {
    const id = profile.id ?? profile.handle;
    if (!id || seen.has(id)) {
      return items;
    }

    seen.add(id);
    items.push({
      id,
      displayName: profile.displayName ?? profile.handle ?? "Account",
      handle: profile.handle ?? null,
      avatarUrl: profile.avatarUrl ?? null,
      hasUnseenContent: profile.hasUnseenContent ?? false,
    });
    return items;
  }, []);
}

/**
 * Filters Home timeline news by the active followed profile id.
 *
 * @param {Array<object>} news Decorated Home news items.
 * @param {string|null} activeSubscriptionId Active followed profile id.
 * @param {Map<string, object>} followingUserIndex Followed profile index.
 * @param {Function} normalizeUserHandle Handle normalizer.
 * @returns {Array<object>} Filtered news items.
 */
export function filterTimelineNews(
  news,
  activeSubscriptionId,
  followingUserIndex,
  normalizeUserHandle
) {
  if (!activeSubscriptionId) {
    return news;
  }

  return news.filter(
    (entry) =>
      findFollowedProfile(entry, followingUserIndex, normalizeUserHandle)?.id ===
      activeSubscriptionId
  );
}
