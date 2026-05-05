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
