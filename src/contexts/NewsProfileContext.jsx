import { createProfileOpenContext } from "./createProfileOpenContext";

const {
  ProfileOpenContext: NewsProfileContext,
  ProfileOpenProvider: NewsProfileProvider,
  useProfileOpenAction: useNewsProfileAction,
} = createProfileOpenContext();

export { NewsProfileProvider, useNewsProfileAction };

export default NewsProfileContext;
