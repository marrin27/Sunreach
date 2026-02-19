export function adaptPostToFeedItem(post = {}) {
  return {
    id: post.id,
    author: {
      displayName: post.displayName,
      handle: post.handle,
      initials: post.initials,
      avatarUrl: post.avatarUrl ?? post.avatar,
      avatarColor: post.avatarColor,
    },
    createdAt: post.postedAt,
    text: post.text,
    media: [post.media, ...(post.attachments?.media ?? [])].filter(Boolean),
    links: post.attachments?.links ?? [],
    poll: null,
    metaBadges: [],
    actionsData: post.stats ?? {},
    raw: post,
  };
}

export function adaptOpinionToFeedItem(opinion = {}) {
  const createdByProfile = opinion.createdBy ?? {};
  return {
    id: opinion.id,
    author: {
      displayName: createdByProfile.displayName ?? opinion.displayName,
      handle: createdByProfile.handle ?? opinion.handle,
      initials: createdByProfile.initials ?? opinion.initials,
      avatarUrl: createdByProfile.avatarUrl ?? opinion.avatarUrl,
      avatarColor: createdByProfile.avatarColor ?? opinion.avatarColor,
    },
    createdAt: opinion.postedAt,
    text: opinion.context,
    media: Array.isArray(opinion.media) ? opinion.media.filter(Boolean) : [],
    links: Array.isArray(opinion.links) ? opinion.links.filter(Boolean) : [],
    poll: opinion.poll ?? null,
    metaBadges: [],
    actionsData: opinion.stats ?? {},
    raw: opinion,
  };
}
