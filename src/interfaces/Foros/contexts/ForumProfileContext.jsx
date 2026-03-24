import { createProfileOpenContext } from "../../../shared/contexts/createProfileOpenContext";

const {
  ProfileOpenContext: ForumProfileContext,
  ProfileOpenProvider: ForumProfileProvider,
  useProfileOpenAction: useForumProfileAction,
} = createProfileOpenContext();

export { ForumProfileProvider, useForumProfileAction };

export default ForumProfileContext;
