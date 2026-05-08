/**
 * Builds secondary menu items for feed content.
 *
 * Labels are represented with i18n keys and params so renderers can localize the
 * visible text. Unknown actions currently close the menu through the provided
 * close handler.
 *
 * @param {Object} [config={}] - Menu config.
 * @param {string} [config.contentLabel="contenido"] - Content label for i18n params.
 * @param {string} [config.authorLabel="usuario"] - Author label for i18n params.
 * @param {Function} config.onClose - Menu close handler.
 * @returns {Array<Object>} Secondary menu item definitions.
 */
export function buildSecondaryMenuItems({
  contentLabel = "contenido",
  authorLabel = "usuario",
  onClose,
} = {}) {
  const safeClose = typeof onClose === "function" ? onClose : () => {};

  return [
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
}
