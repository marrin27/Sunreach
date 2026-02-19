export const FEED_ITEM_SHAPE = {
  id: "string",
  author: {
    displayName: "string",
    handle: "string",
    initials: "string",
    avatarUrl: "string|null",
    avatarColor: "string|null",
  },
  createdAt: "string",
  text: "string",
  media: "array",
  links: "array",
  poll: "object|null",
  metaBadges: "array",
  actionsData: "object",
  raw: "object",
};
