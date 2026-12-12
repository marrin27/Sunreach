/**
 * Builds secondary menu items for post content.
 *
 * Labels are represented with i18n keys and params so renderers can localize the
 * visible text. Every action is flagged `pending` because none of them has a
 * backend endpoint yet: `SecondaryOptionsMenu` shows a pending-feature notice
 * when one is chosen. Remove the flag from an item once its endpoint exists.
 *
 * @param {Object} [config={}] - Menu config.
 * @param {string} [config.contentLabel="contenido"] - Content label for i18n params.
 * @param {string} [config.authorLabel="user"] - Author label for i18n params.
 * @param {Function} config.onClose - Menu close handler.
 * @returns {Array<Object>} Secondary menu item definitions.
 */
export function buildSecondaryMenuItems({
  contentLabel = "contenido",
  authorLabel = "user",
  onClose,
} = {}) {
  const safeClose = typeof onClose === "function" ? onClose : () => {};

  const items = [
    {
      id: "mute-content",
      icon: "fa-solid fa-bell-slash",
      labelKey: "secondaryMenu.muteContent",
      labelParams: { contentLabel },
      onClick: safeClose,
    },
    {
      id: "hide-content",
      icon: "fa-solid fa-eye-slash",
      labelKey: "secondaryMenu.hideContent",
      labelParams: { contentLabel },
      onClick: safeClose,
    },
    { id: "divider-network", type: "divider" },
    {
      id: "subscribe-author",
      icon: "fa-solid fa-user-plus",
      labelKey: "secondaryMenu.subscribeAuthor",
      labelParams: { authorLabel },
      onClick: safeClose,
    },
    {
      id: "view-contributions",
      icon: "fa-solid fa-layer-group",
      labelKey: "secondaryMenu.viewContributions",
      onClick: safeClose,
    },
    {
      id: "mute-author",
      icon: "fa-solid fa-user-slash",
      labelKey: "secondaryMenu.muteAuthor",
      onClick: safeClose,
    },
    {
      id: "translate",
      icon: "fa-solid fa-language",
      labelKey: "secondaryMenu.translate",
      onClick: safeClose,
    },
    {
      id: "search-similar",
      icon: "fa-solid fa-magnifying-glass",
      labelKey: "secondaryMenu.searchSimilar",
      onClick: safeClose,
    },
  ];

  return items.map((item) => (item.type === "divider" ? item : { ...item, pending: true }));
}
