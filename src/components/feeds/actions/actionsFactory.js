const COMMON_ACTIONS = [
  { key: "replies", labelKey: "feed.actions.reply", icon: "fa-regular fa-comment-dots", activeIcon: "fa-solid fa-comment-dots", interactive: true },
  { key: "retweets", labelKey: "feed.actions.renews", icon: "fa-regular fa-share-from-square", activeIcon: "fa-solid fa-share-from-square", interactive: true },
  { key: "likes", labelKey: "feed.actions.like", icon: "fa-regular fa-thumbs-up", activeIcon: "fa-solid fa-thumbs-up", interactive: true },
  { key: "dislikes", labelKey: "feed.actions.dislike", icon: "fa-regular fa-thumbs-down", activeIcon: "fa-solid fa-thumbs-down", interactive: true },
  { key: "views", labelKey: "feed.actions.views", icon: "fa-solid fa-chart-simple", activeIcon: "fa-solid fa-chart-simple", interactive: false },
];

export function commonActions() {
  return COMMON_ACTIONS;
}

export function newsExtraActions() {
  return [];
}

export function opinionExtraActions() {
  return [];
}

export function buildFeedItemActions(type = "news") {
  const extras = type === "opinion" ? opinionExtraActions() : newsExtraActions();
  return [...commonActions(), ...extras];
}
