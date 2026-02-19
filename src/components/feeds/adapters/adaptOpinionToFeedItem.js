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
