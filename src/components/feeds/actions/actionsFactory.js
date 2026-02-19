const COMMON_ACTIONS = [
  { key: "replies", label: "Responder", icon: "fa-regular fa-comment-dots", activeIcon: "fa-solid fa-comment-dots", interactive: true },
  { key: "retweets", label: "Repostear", icon: "fa-regular fa-share-from-square", activeIcon: "fa-solid fa-share-from-square", interactive: true },
  { key: "likes", label: "Me gusta", icon: "fa-regular fa-thumbs-up", activeIcon: "fa-solid fa-thumbs-up", interactive: true },
  { key: "dislikes", label: "No me gusta", icon: "fa-regular fa-thumbs-down", activeIcon: "fa-solid fa-thumbs-down", interactive: true },
  { key: "views", label: "Visualizaciones", icon: "fa-solid fa-chart-simple", activeIcon: "fa-solid fa-chart-simple", interactive: false },
];

export function commonActions() {
  return COMMON_ACTIONS;
}

export function postExtraActions() {
  return [];
}

export function opinionExtraActions() {
  return [];
}

export function buildFeedItemActions(type = "post") {
  const extras = type === "opinion" ? opinionExtraActions() : postExtraActions();
  return [...commonActions(), ...extras];
}
