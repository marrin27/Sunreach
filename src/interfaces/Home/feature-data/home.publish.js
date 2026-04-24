/**
 * Publica el borrador del compositor de Home y devuelve el contenido creado.
 *
 * Contrato de retorno para consumidores como `useComposerState`:
 * - `createdItem`: entidad creada (`news` u `opinion`).
 * - `createdType`: "news" | "opinion".
 * - `forumOnly`: `true` cuando el contenido se publica solo en foro.
 * - `shouldAppendToTimeline`: `true` cuando Home debe añadir el resultado al `newsCollection`.
 */
export async function publishHomeComposerDraft(payload, deps = {}) {
  const {
    createNews,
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
    const newsedAt = new Date().toISOString();
    const createdOpinion = {
      id: `draft-opinion-${Date.now()}`,
      displayName: currentUser.displayName,
      handle: currentUser.handle,
      initials: currentUser.initials,
      avatarUrl: currentUser.avatarUrl,
      avatarColor: currentUser.avatarColor,
      context: payload?.text ?? "",
      newsedAt,
      postedAt: newsedAt,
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

  const newNews = await createNews(payload);

  if (targetForumIds.length) {
    targetForumIds.forEach((forumId) => {
      publishForoDraftPublication?.({
        forumId,
        news: newNews,
        forumOnly,
      });
    });
    dispatchForoPublishedEvent?.();
  }

  return {
    createdItem: newNews,
    createdType: "news",
    forumOnly,
    shouldAppendToTimeline: !forumOnly,
  };
}

export default publishHomeComposerDraft;
