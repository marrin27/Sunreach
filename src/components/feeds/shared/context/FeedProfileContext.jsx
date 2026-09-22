import { createProfileOpenContext } from "./createProfileOpenContext";

/**
 * FeedProfileContext manages the "open author profile" action across feed
 * surfaces — news, opinion, and anything else that renders a feed item.
 *
 * Previously split into NewsProfileContext/OpinionProfileContext, but no real
 * caller ever gave News and Opinion different handlers: every actual usage
 * (Profile.page.jsx, ForumDetail.page.jsx, FeedDetailPanel.jsx,
 * FeedMediaViewer.jsx) wraps both with the identical callback. Meanwhile
 * FeedItemCard.jsx — the single generic renderer for both types — only ever
 * read the News context, regardless of the item's actual type. Splitting the
 * context bought nothing and created a real footgun: wrapping only one of
 * the two silently broke profile opening depending on which internal
 * component happened to read which context. One context, one source of truth.
 *
 * @example
 * const openProfile = useFeedProfileAction();
 * openProfile({ handle: '@username' });
 */
const {
  ProfileOpenContext: FeedProfileContext,
  ProfileOpenProvider: FeedProfileProvider,
  useProfileOpenAction: useFeedProfileAction,
} = createProfileOpenContext();

export { FeedProfileProvider, useFeedProfileAction };

export const PostProfileProvider = FeedProfileProvider;
export const usePostProfileAction = useFeedProfileAction;

export default FeedProfileContext;