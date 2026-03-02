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

export function buildListMetaLabel(list) {
  const isOwnList = Boolean(list?.createdBy?.isCurrentUser);
  const creatorLabel = isOwnList
    ? list?.createdBy?.displayName || "Tú"
    : list?.createdBy?.displayName || "Autor desconocido";
  const visibilityLabel = list?.visibility === "public" ? "Pública" : "Privada";
  const postCountLabel = `${list?.posts?.length ?? 0} noticias`;

  return [creatorLabel, visibilityLabel, postCountLabel].join(" · ");
}
