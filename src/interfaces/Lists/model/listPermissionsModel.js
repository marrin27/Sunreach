/**
 * Derives list actions from ownership and the reserved watch-later list.
 *
 * Watch Later behaves like an owned system list: it can be edited and receive
 * news, but it cannot be deleted or removed as a saved external list.
 *
 * @param {object|null|undefined} list List entity from the lists repository.
 * @returns {{isWatchLater: boolean, canEdit: boolean, canDelete: boolean, canRemoveSaved: boolean, canAddNews: boolean}}
 */
export function getListPermissions(list) {
  const isOwnList = Boolean(list?.createdBy?.isCurrentUser);
  const isWatchLater = list?.id === "ver-mas-tarde";

  return {
    isWatchLater,
    canEdit: isOwnList || isWatchLater,
    canDelete: isOwnList && !isWatchLater,
    canRemoveSaved: !isOwnList && !isWatchLater,
    canAddNews: isOwnList || isWatchLater,
  };
}

/**
 * Builds the compact metadata label used by overview and detail surfaces.
 *
 * The label intentionally contains only creator, visibility, and news count,
 * matching the Lists UI contract that avoids descriptions and visibility chips
 * in list overview rows.
 *
 * @param {object|null|undefined} list List entity.
 * @param {Function} [t] Translation function with fallback support.
 * @returns {string} Human-readable metadata joined by middle dots.
 */
export function buildListMetaLabel(list, t = (_key, _params, fallback) => fallback) {
  const isOwnList = Boolean(list?.createdBy?.isCurrentUser);
  const creatorLabel = isOwnList
    ? list?.createdBy?.displayName || t("lists.meta.you", {}, "Tú")
    : list?.createdBy?.displayName || t("lists.meta.unknownAuthor", {}, "Autor desconocido");
  const visibilityLabel =
    list?.visibility === "public"
      ? t("lists.meta.visibilityPublic", {}, "Pública")
      : t("lists.meta.visibilityPrivate", {}, "Privada");
  const newsCountLabel = t("lists.meta.newsCount", { count: list?.news?.length ?? 0 }, `${list?.news?.length ?? 0} noticias`);

  return [creatorLabel, visibilityLabel, newsCountLabel].join(" · ");
}
