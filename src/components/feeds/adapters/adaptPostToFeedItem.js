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
