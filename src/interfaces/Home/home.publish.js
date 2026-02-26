/**
 * Publica el borrador del compositor de Home y devuelve el contenido creado.
 *
 * Contrato de retorno para consumidores como `useComposerState`:
 * - `createdItem`: entidad creada (`post` u `opinion`).
 * - `createdType`: "post" | "opinion".
 * - `forumOnly`: `true` cuando el contenido se publica solo en foro.
 * - `shouldAppendToTimeline`: `true` cuando Home debe añadir el resultado al `postCollection`.
 */
export async function publishHomeComposerDraft(payload, deps = {}) {
  const {
    createPost,
    currentUser,
    publishForoDraftOpinion,
    publishForoDraftPublication,
    dispatchForoPublishedEvent,
  } = deps;

  const forumVisibility = payload?.forumVisibility ?? null;
  const targetForumIds = Array.isArray(forumVisibility?.forumIds)
    ? forumVisibility.forumIds.filter(Boolean)
    : [];
  const forumOnly = forumVisibility?.onlyInForum === true;

  if (payload?.mode === "opinion") {
    const createdAt = new Date().toISOString();
    const createdOpinion = {
      id: `draft-opinion-${Date.now()}`,
      displayName: currentUser.displayName,
      handle: currentUser.handle,
      initials: currentUser.initials,
      avatarUrl: currentUser.avatarUrl,
      avatarColor: currentUser.avatarColor,
      context: payload?.text ?? "",
      postedAt: createdAt,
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
        publishForoDraftOpinion?.({
          forumId,
          opinion: createdOpinion,
          forumOnly,
        });
      });
      dispatchForoPublishedEvent?.();
    }

    return {
      createdItem: createdOpinion,
      createdType: "opinion",
      forumOnly,
      shouldAppendToTimeline: false,
    };
  }

  const newPost = await createPost(payload);

  if (targetForumIds.length) {
    targetForumIds.forEach((forumId) => {
      publishForoDraftPublication?.({
        forumId,
        post: newPost,
        forumOnly,
      });
    });
    dispatchForoPublishedEvent?.();
  }

  return {
    createdItem: newPost,
    createdType: "post",
    forumOnly,
    shouldAppendToTimeline: !forumOnly,
  };
}

export default publishHomeComposerDraft;
