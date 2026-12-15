import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./ListDetail.module.css";
import { LIST_LIMITS } from "@/features/lists/model/listLimits";
import { useI18n } from "@/i18n/I18nContext";
import { useListDetailContext } from "./contexts/ListDetailContext";
import { buildListMetaLabel, getListPermissions } from "@/features/lists/model/listPermissionsModel";
import ListDetailHeader from "./parts/ListDetailHeader/ListDetailHeader";
import ListDetailNews from "./parts/ListDetailNews/ListDetailNews";
import { useUserLists } from "@/features/lists/contexts/ListsUserContext";
import { useFeedback } from "@/components/feedback/contexts";

const API_SORT_BY_UI_SORT = {
  recent: "recent",
  oldest: "oldest",
  "added-desc": "addedRecent",
  "added-asc": "addedFirst",
  popular: "popular",
  manual: "manual",
};

const UI_SORT_BY_API_SORT = {
  recent: "recent",
  oldest: "oldest",
  addedRecent: "added-desc",
  addedFirst: "added-asc",
  popular: "popular",
  manual: "manual",
};
/**
 * Renders the detailed view for one list.
 *
 * The layout mirrors TrendDetail: fixed header, clean description area, and a
 * full-column news timeline. Sort preferences are sent to the Lists API; manual
 * reordering is persisted through the list-position endpoint.
 *
 * @param {Object} props - Detail props.
 * @param {Object|null} props.list - Active list entity.
 * @returns {import("react").ReactElement|null} List detail screen.
 */
export default function ListDetail({ list }) {
  const { t } = useI18n();
  const { showFeedback } = useFeedback();
  const {
    onBack,
    postBehaviorContract,
    onEditNews,
    onOpenMenu,
    onEditList,
    onDeleteList,
    onRemoveSavedList,
    onAddNewsToList,
    openMenuListId,
  } = useListDetailContext();
  const {
    loadListPosts,
    listPostsLoadingId,
    listPostsErrorId,
    movePostToIndex,
    clearListPosts,
    persistListSort,
    lists,
    saveList,
    unsaveList,
  } = useUserLists();

  const listId = String(list?.id ?? "");
  const [sortState, setSortState] = useState(() => ({
    listId,
    sortMode: UI_SORT_BY_API_SORT[list?.defaultSort] ?? "manual",
  }));
  const sortMode =
    sortState.listId === listId
      ? sortState.sortMode
      : UI_SORT_BY_API_SORT[list?.defaultSort] ?? "manual";
  const setSortMode = (nextSortMode) =>
    setSortState({ listId, sortMode: nextSortMode });

  useEffect(() => {
    if (listId) {
      loadListPosts(listId, API_SORT_BY_UI_SORT[sortMode] ?? "manual");
    }
  }, [listId, loadListPosts, sortMode]);

  // Latest values read by the leave handler below. They live in refs so that
  // handler keeps stable dependencies, and are refreshed in an effect: React
  // runs every cleanup before the next effect bodies, so when the handler fires
  // the refs still describe the list being left, not the one being opened.
  const leaveStateRef = useRef(null);
  useEffect(() => {
    leaveStateRef.current = {
      sortMode,
      persistedSort: list?.defaultSort ?? "manual",
      // Only the creator's private lists keep the chosen sort; public and saved
      // lists treat sorting as a view choice.
      canPersist: Boolean(list?.createdBy?.isCurrentUser) && list?.visibility !== "public",
      notifyFailure: () =>
        showFeedback({
          message: t("lists.errors.actionFailed", {}, "The list action could not be completed."),
        }),
    };
  });

  // On leaving the list: save the sort chosen in an owned private list (lazy
  // persistence), then drop the loaded posts so the next visit never flashes
  // the order of this one before the list is loaded again.
  useEffect(
    () => () => {
      if (!listId) return;
      const leaving = leaveStateRef.current;
      const nextSort = API_SORT_BY_UI_SORT[leaving?.sortMode] ?? "manual";
      if (leaving?.canPersist && nextSort !== leaving.persistedSort) {
        persistListSort(listId, nextSort, leaving.persistedSort).catch((error) => {
          leaving.notifyFailure();
          // eslint-disable-next-line no-console
          console.error("List sort could not be saved", error);
        });
      }
      clearListPosts(listId);
    },
    [clearListPosts, persistListSort, listId]
  );

  const limitedNews = useMemo(
    () =>
      Array.isArray(list?.news)
        ? list.news.slice(0, LIST_LIMITS.newsMaxCount)
        : [],
    [list?.news]
  );

  if (!list) {
    return null;
  }

  const metaLabel = buildListMetaLabel(list, t);
  const permissions = getListPermissions(list);
  const isMenuOpen = openMenuListId === list.id;
  // Other users' public lists can be saved (or unsaved) from the detail header.
  const canSaveList = list.visibility === "public" && !list.createdBy?.isCurrentUser;
  const isListSaved =
    canSaveList &&
    lists.some((entry) => String(entry.id) === String(list.id) && !entry.isExternal);
  const handleToggleSaveList = () => {
    const request = isListSaved ? unsaveList(list.id) : saveList(list);
    request.catch((error) => {
      showFeedback({
        message: t("lists.errors.actionFailed", {}, "The list action could not be completed."),
      });
      // eslint-disable-next-line no-console
      console.error("Public list could not be saved", error);
    });
  };

  const descriptionParagraphs = (list.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section className={styles.detailMain} aria-label={t("lists.detailOf", { name: list.name }, `Details of ${list.name}`)}>
      <ListDetailHeader
        list={list}
        metaLabel={metaLabel}
        isMenuOpen={isMenuOpen}
        permissions={permissions}
        onBack={onBack}
        onOpenMenu={onOpenMenu}
        onEditList={onEditList}
        onDeleteList={onDeleteList}
        onRemoveSavedList={onRemoveSavedList}
        onAddNewsToList={onAddNewsToList}
        canSaveList={canSaveList}
        isListSaved={isListSaved}
        onToggleSaveList={handleToggleSaveList}
      />

      <div className={styles.detailBody}>
        {descriptionParagraphs.length > 0 ? (
          descriptionParagraphs.map((paragraph, index) => (
            <p key={`${list.id}-paragraph-${index}`}>{paragraph}</p>
          ))
        ) : (
          <p className={styles.detailBodyFallback}>{t("lists.noDescription", {}, "This list doesn't have a description yet.")}</p>
        )}
      </div>

      <ListDetailNews
        listName={list.name}
        hasNews={limitedNews.length > 0}
        isLoading={
          listPostsLoadingId === listId || (!list.newsLoaded && listPostsErrorId !== listId)
        }
        hasLoadError={listPostsErrorId === listId}
        listId={listId}
        news={limitedNews}
        sortMode={sortMode}
        isPublicList={list.visibility === "public"}
        canReorder={permissions.canEdit && list.visibility !== "public"}
        onMovePost={movePostToIndex}
        onSortChange={setSortMode}
        postBehaviorContract={postBehaviorContract}
        onEditNews={onEditNews}
      />
    </section>
  );
}
