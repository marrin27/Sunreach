import { createProfileOpenContext } from "./createProfileOpenContext";

const {
  ProfileOpenContext: OpinionProfileContext,
  ProfileOpenProvider: OpinionProfileProvider,
  useProfileOpenAction: useOpinionProfileAction,
} = createProfileOpenContext();

export { OpinionProfileProvider, useOpinionProfileAction };

export default OpinionProfileContext;
