import { createProfileOpenContext } from "./createProfileOpenContext";

/**
 * NewsProfileContext manages profile opening actions within news contexts.
 * 
 * Factory-generated context created by createProfileOpenContext().
 * Provides a specialized scope for news-related profile interactions.
 * 
 * @example
 * const { openProfile } = useNewsProfileAction();
 * openProfile({ handle: '@username' });
 */
const {
  ProfileOpenContext: NewsProfileContext,
  ProfileOpenProvider: NewsProfileProvider,
  useProfileOpenAction: useNewsProfileAction,
} = createProfileOpenContext();

export { NewsProfileProvider, useNewsProfileAction };

export default NewsProfileContext;
