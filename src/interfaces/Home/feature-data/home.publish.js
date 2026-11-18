/**
 * Publishes the Home composer draft and returns the created content.
 *
 * Return contract for consumers like `useComposerState`:
 * - `createdItem`: created entity (`news` or `opinion`).
 * - `createdType`: "news" | "opinion".
 * - `forumOnly`: `true` when content is published only in forum.
 * - `shouldAppendToTimeline`: `true` when Home should append the result to `newsCollection`.
 */
export async function publishHomeComposerDraft(payload, deps = {}) {
  const {
    createNews,
    createOpinion,
    currentUser,
    publishForumDraftOpinion,
    publishForumDraftPublication,
    dispatchForumPublishedEvent,
  } = deps;

  const forumVisibility = payload?.forumVisibility ?? null;
  const targetForumIds = Array.isArray(forumVisibility?.forumIds)
    ? forumVisibility.forumIds.filter(Boolean)
    : [];
  const forumOnly = forumVisibility?.onlyInForum === true;

  if (payload?.mode === "opinion") {
    const createdOpinion = createOpinion
      ? await createOpinion(payload)
      : {
          id: `draft-opinion-${Date.now()}`,
          displayName: currentUser.displayName,
          handle: currentUser.handle,
          avatarUrl: currentUser.avatarUrl,
          context: payload?.text ?? "",
          publishedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          format: payload?.opinion?.type ?? "default",
          status: "active",
          participantCount: 0,
          comments: [],
          stats: {
            replies: 0,
            retweets: 0,
            likes: 0,
            dislikes: 0,
            views: 0,
          },
          media: payload?.media ?? [],
          links: payload?.links ?? [],
        };

    if (targetForumIds.length) {
      targetForumIds.forEach((forumId) => {
        publishForumDraftOpinion?.({
          forumId,
          opinion: createdOpinion,
          forumOnly,
        });
      });
      dispatchForumPublishedEvent?.();
    }

    return {
      createdItem: createdOpinion,
      createdType: "opinion",
      forumOnly,
      shouldAppendToTimeline: false,
    };
  }

  const newNews = await createNews(payload);

  if (targetForumIds.length) {
    targetForumIds.forEach((forumId) => {
      publishForumDraftPublication?.({
        forumId,
        news: newNews,
        forumOnly,
      });
    });
    dispatchForumPublishedEvent?.();
  }

  return {
    createdItem: newNews,
    createdType: "news",
    forumOnly,
    shouldAppendToTimeline: !forumOnly,
  };
}

export default publishHomeComposerDraft;
