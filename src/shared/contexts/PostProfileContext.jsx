import { createProfileOpenContext } from "./createProfileOpenContext";

const {
  ProfileOpenContext: PostProfileContext,
  ProfileOpenProvider: PostProfileProvider,
  useProfileOpenAction: usePostProfileAction,
} = createProfileOpenContext();

export { PostProfileProvider, usePostProfileAction };

export default PostProfileContext;
