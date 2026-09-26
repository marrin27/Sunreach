import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
  resolvePostInteraction,
} from "../PostInteractionRouter";
import {
  FEED_BEHAVIOR_MODE,
  POST_BEHAVIOR_MODE,
  createPostBehaviorContract,
  createPostBehaviorContract,
} from "../PostBehaviorContract";
import {
  PostInteractionContext,
  PostInteractionProvider,
  PostInteractionContext,
  PostInteractionProvider,
  usePostInteraction,
  usePostInteraction,
} from "../context/PostInteractionContext";

describe("post interaction compatibility aliases", () => {
  it("preserves the post interaction contract under post names", () => {
    expect(POST_INTERACTION_ACTION).toBe(FEED_INTERACTION_ACTION);
    expect(POST_INTERACTION_RESULT).toBe(FEED_INTERACTION_RESULT);
    expect(resolvePostInteraction).toBe(resolvePostInteraction);
    expect(POST_BEHAVIOR_MODE).toBe(FEED_BEHAVIOR_MODE);
    expect(createPostBehaviorContract).toBe(createPostBehaviorContract);
  });

  it("keeps the context API aligned under post names", () => {
    expect(PostInteractionContext).toBe(PostInteractionContext);
    expect(PostInteractionProvider).toBe(PostInteractionProvider);
    expect(usePostInteraction).toBe(usePostInteraction);
  });
});