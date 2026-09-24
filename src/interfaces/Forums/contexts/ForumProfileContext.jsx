import { createProfileOpenContext } from "@/components/posts/shared/context/createProfileOpenContext";

/**
 * Profile-open context scoped to Forums.
 *
 * Forums uses this wrapper so forum detail, member panels, and forum lists can
 * open profiles without importing the app shell navigation contract directly.
 */
const {
  ProfileOpenContext: ForumProfileContext,
  ProfileOpenProvider: ForumProfileProvider,
  useProfileOpenAction: useForumProfileAction,
} = createProfileOpenContext();

export { ForumProfileProvider, useForumProfileAction };

export default ForumProfileContext;
