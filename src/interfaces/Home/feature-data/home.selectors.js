import { formatRelativeTime } from "../../../utils/date";
import { normalizeProfileHandle as normalizeProfileHandleFromDataset } from "../../../repositories/profile/normalizers";
import { resolveNewsedAt } from "../../../repositories/shared/dateContract";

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
    time: formatRelativeTime(resolveNewsedAt(comment), { now: currentNow }),
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      time: formatRelativeTime(resolveNewsedAt(reply), { now: currentNow }),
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
    time: formatRelativeTime(resolveNewsedAt(news), { now: currentNow }),
    comments: (news.comments ?? []).map((comment) =>
      decorateComment(comment, currentNow)
    ),
  };
}

/**
 * Builds a lookup index for followed profiles.
 *
 * Profiles can be matched by normalized handle, id, or display name because
 * Home feed items may carry different author identifiers.
 *
 * @param {Array<object>} followingProfiles Followed profile records.
 * @returns {Map<string, object>} Profile lookup index.
 */
export function buildFollowingProfileIndex(followingProfiles) {
  const index = new Map();

  followingProfiles.forEach((profile) => {
    if (profile.handle) {
      index.set(
        normalizeProfileHandleFromDataset(profile.handle, profile.id),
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
 * Builds subscription filter entries from Home news authors.
 *
 * @param {Array<object>} newsCollection Raw Home news collection.
 * @param {Map<string, object>} followingProfileIndex Followed profile index.
 * @param {Function} normalizeProfileHandle Handle normalizer.
 * @returns {Array<object>} Subscription filter items.
 */
export function buildSubscriptions(
  newsCollection,
  followingProfileIndex,
  normalizeProfileHandle
) {
  const map = new Map();

  newsCollection.forEach((entry) => {
    const key = entry.handle ?? entry.displayName ?? entry.id;
    if (!key || map.has(key)) {
      return;
    }

    const initials = entry.initials
      ? entry.initials
      : (entry.displayName ?? entry.handle ?? "Cuenta")
          .replace("@", "")
          .slice(0, 2)
          .toUpperCase();

    const normalizedHandle = entry.handle
      ? normalizeProfileHandle(entry.handle, entry.id)
      : null;

    const datasetProfile =
      (normalizedHandle && followingProfileIndex.get(normalizedHandle)) ||
      followingProfileIndex.get(entry.id) ||
      (entry.displayName
        ? followingProfileIndex.get(entry.displayName.toLowerCase())
        : null);

    map.set(key, {
      id: key,
      displayName: entry.displayName ?? entry.handle ?? "Cuenta",
      handle: entry.handle ?? null,
      initials,
      hasUnseenContent: datasetProfile?.hasUnseenContent ?? false,
      avatarColor: datasetProfile?.avatarColor ?? undefined,
    });
  });

  return Array.from(map.values());
}

/**
 * Filters Home timeline news by active subscription id.
 *
 * @param {Array<object>} news Decorated Home news items.
 * @param {string|null} activeSubscriptionId Active subscription id.
 * @returns {Array<object>} Filtered news items.
 */
export function filterTimelineNews(news, activeSubscriptionId) {
  if (!activeSubscriptionId) {
    return news;
  }

  return news.filter((news) => {
    const key = news.handle ?? news.displayName ?? news.id;
    return key === activeSubscriptionId;
  });
}
