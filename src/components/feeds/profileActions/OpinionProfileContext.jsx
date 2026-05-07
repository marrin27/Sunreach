import { createProfileOpenContext } from "./createProfileOpenContext";

/**
 * OpinionProfileContext manages profile opening actions within opinion contexts.
 * 
 * Factory-generated context created by createProfileOpenContext().
 * Provides a specialized scope for opinion-related profile interactions.
 * 
 * @example
 * const { openProfile } = useOpinionProfileAction();
 * openProfile({ handle: '@username' });
 */
const {
  ProfileOpenContext: OpinionProfileContext,
  ProfileOpenProvider: OpinionProfileProvider,
  useProfileOpenAction: useOpinionProfileAction,
} = createProfileOpenContext();

export { OpinionProfileProvider, useOpinionProfileAction };

export default OpinionProfileContext;
