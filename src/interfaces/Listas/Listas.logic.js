import { LIMITS } from "../../shared/config/constants";

export function buildListsIndex(lists = []) {
  return lists.reduce((map, list) => {
    const limitedPosts = Array.isArray(list.posts)
      ? list.posts.slice(0, LIMITS.listPostsMaxCount)
      : [];

    map.set(list.id, { ...list, posts: limitedPosts });
    return map;
  }, new Map());
}

export function formatListMeta(list) {
  const isOwnList = Boolean(list.createdBy?.isCurrentUser);
  const creatorLabel = isOwnList
    ? list.createdBy?.handle
      ? `${list.createdBy.handle} (Tú)`
      : "Tú"
    : list.createdBy?.handle || "Autor desconocido";
  const visibilityLabel = list.visibility === "public" ? "Pública" : "Privada";
  const postCountLabel = `${list.posts?.length ?? 0} noticias`;

  return [creatorLabel, visibilityLabel, postCountLabel].join(" · ");
}

export function buildListPreviewModel(list) {
  const previewPost = list.posts?.[0] ?? null;
  const previewText = previewPost?.text ?? "";

  return {
    previewPost,
    previewLineClamp: Math.min(14, Math.max(3, Math.ceil(previewText.length / 70))),
    canShowMediaPreview: Boolean(
      (previewPost?.media || previewPost?.video || previewPost?.links?.length) &&
        previewText.length < 650
    ),
    metaLabel: formatListMeta(list),
  };
}
