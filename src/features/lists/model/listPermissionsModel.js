import { formatDisplayHandle } from "@/utils/text";
/**
 * Derives list actions from ownership and the reserved watch-later list.
 *
 * Watch Later behaves like an owned system list: it can be edited and receive
 * news, but it cannot be deleted or removed. Other users' saved lists can be
 * removed without affecting their original list.
 *
 * @param {object|null|undefined} list List entity from the lists repository.
 * @returns {{isWatchLater: boolean, canEdit: boolean, canDelete: boolean, canRemoveSaved: boolean, canAddNews: boolean}}
 */
export function getListPermissions(list) {
  const isOwnList = Boolean(list?.createdBy?.isCurrentUser);
  const isWatchLater = list?.id === "ver-mas-tarde";
  const canRemoveSaved = Boolean(list) && !isOwnList && !isWatchLater;

  return {
    isWatchLater,
    canEdit: isOwnList || isWatchLater,
    canDelete: isOwnList && !isWatchLater,
    canRemoveSaved,
    canAddNews: isOwnList || isWatchLater,
  };
}

/**
 * Builds the compact metadata label used by overview and detail surfaces.
 *
 * The label contains the creator handle (with a single `@` prefix) when one
 * exists, then the visibility and the news count. It intentionally avoids
 * descriptions and visibility chips in list overview rows.
 *
 * @param {object|null|undefined} list List entity.
 * @param {Function} [t] Translation function with fallback support.
 * @returns {string} Human-readable metadata joined by middle dots.
 */
export function buildListMetaLabel(list, t = (_key, _params, fallback) => fallback) {
  const isOwnList = Boolean(list?.createdBy?.isCurrentUser);
  const creatorLabel =
    list?.createdBy?.displayName || t("lists.meta.unknownAuthor", {}, "Unknown author");
  const creatorHandle = formatDisplayHandle(list?.createdBy?.handle);
  // The user's own lists say so instead of repeating their handle.
  const creatorDisplay = isOwnList
    ? t("lists.meta.yours", {}, "Yours")
    : creatorHandle || creatorLabel;
  const visibilityLabel =
    list?.visibility === "public"
      ? t("lists.meta.visibilityPublic", {}, "Public")
      : t("lists.meta.visibilityPrivate", {}, "Private");
  const computedCount = Number.isFinite(list?.newsCount)
    ? list.newsCount
    : (list?.news?.length ?? 0);
  const newsCountLabel = t(
    "lists.meta.newsCount",
    { count: computedCount },
    `${computedCount} posts`
  );

  return [creatorDisplay, visibilityLabel, newsCountLabel].filter(Boolean).join(" · ");
}
