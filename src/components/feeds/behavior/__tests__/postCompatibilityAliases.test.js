import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolveFeedInteraction,
  resolvePostInteraction,
} from "../FeedInteractionRouter";
import {
  FEED_BEHAVIOR_MODE,
  POST_BEHAVIOR_MODE,
  createFeedBehaviorContract,
  createPostBehaviorContract,
} from "../FeedBehaviorContract";
import {
  FeedInteractionContext,
  FeedInteractionProvider,
  PostInteractionContext,
  PostInteractionProvider,
  useFeedInteraction,
  usePostInteraction,
} from "../context/FeedInteractionContext";

describe("post interaction compatibility aliases", () => {
  it("preserves the post interaction contract under post names", () => {
    expect(POST_INTERACTION_ACTION).toBe(FEED_INTERACTION_ACTION);
    expect(POST_INTERACTION_RESULT).toBe(FEED_INTERACTION_RESULT);
    expect(resolvePostInteraction).toBe(resolveFeedInteraction);
    expect(POST_BEHAVIOR_MODE).toBe(FEED_BEHAVIOR_MODE);
    expect(createPostBehaviorContract).toBe(createFeedBehaviorContract);
  });

  it("keeps the context API aligned under post names", () => {
    expect(PostInteractionContext).toBe(FeedInteractionContext);
    expect(PostInteractionProvider).toBe(FeedInteractionProvider);
    expect(usePostInteraction).toBe(useFeedInteraction);
  });
});