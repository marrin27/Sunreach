/**
 * Page sizes requested from the backend.
 *
 * Change a value here to tune how many items each list asks for per request.
 * Every screen reads its limit from this object, so nothing else needs to be
 * edited. The backend enforces its own maximum per endpoint; values above it
 * are rejected with a validation error.
 */
export const PAGE_LIMITS = Object.freeze({
  /** Fallback for any paginated list that does not define its own limit. */
  default: 20,
  /** Home, forum and profile feeds (posts per page). */
  posts: 20,
  /** Parent comments per page in a post detail. */
  comments: 3,
  /** Replies per page inside one comment thread. */
  replies: 3,
  /** Reading history entries per page. */
  history: 50,
  /** Posts per page in a forum detail. */
  forumPosts: 20,
  /** Forums per request in discovery and forum search. */
  forumList: 50,
  /** Members listed per forum request. */
  forumMembers: 20,
  /** Search result entries per request (posts and users). */
  searchResults: 20,
  /** User suggestions shown in search. */
  searchSuggestionUsers: 4,
  /** "Who to follow" suggestions. */
  followingSuggestions: 10,
  /** Notifications per page. */
  notifications: 50,
  /** Items per page when a saved list is read in full. */
  listPosts: 50,
  /** Items per Explore timeline. */
  exploreTimelines: 50,
  /** Posts per page in a profile timeline. */
  profileTimeline: 20,
  /** Opinions per page in a profile timeline. */
  profileOpinions: 20,
});

/**
 * Whether comments and replies load their next page on their own while the
 * user scrolls. When false, only the "Show more" button loads more, so a thread
 * opens with its first replies and the user decides when to load the rest.
 */
export const AUTOMATIC_COMMENT_PAGINATION = false;

/**
 * Distance before the end of a list at which the next page is prefetched.
 * It uses the CSS margin syntax of IntersectionObserver `rootMargin`.
 */
export const PREFETCH_ROOT_MARGIN = "720px 0px 720px 0px";
