import { useState } from "react";
import { POST_ITEM_TYPE, PostItemList } from "@/components/posts";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ListDetailNews.module.css";

/**
 * Renders the sortable news timeline inside list detail.
 *
 * Sorting is controlled by the parent detail page so the news array can be
 * sorted without coupling this presentational part to date or popularity logic.
 *
 * @param {Object} props - News section props.
 * @param {string} props.listName - Display name for accessible labels.
 * @param {boolean} props.hasNews - Whether the list contains news.
 * @param {Array<Object>} props.news - News entries in the selected API order.
 * @param {string} props.sortMode - Current sort id.
 * @param {Function} props.onSortChange - Sort change callback.
 * @param {Object} props.postBehaviorContract - Post behavior adapter contract.
 * @param {Function} props.onEditNews - Edit callback.
 * @returns {import("react").ReactElement} List detail news section.
 */
export default function ListDetailNews({
  listName,
  hasNews,
  isLoading,
  hasLoadError,
  listId,
  news,
  sortMode,
  canReorder,
  onMovePost,
  onSortChange,
  postBehaviorContract,
  onEditNews,
}) {
  const { t } = useI18n();
  const [orderError, setOrderError] = useState(false);

  const handleMovePost = async (item, direction) => {
    setOrderError(false);
    try {
      await onMovePost(listId, item.id, direction);
    } catch (error) {
      setOrderError(true);
      // eslint-disable-next-line no-console
      console.error("List post could not be reordered", error);
    }
  };

  return (
    <section className={styles.detailNews} aria-label={t("lists.savedPostsIn", { name: listName }, `Posts saved in ${listName}`)}>
      <header className={styles.newsHeader}>
        <h2 className={styles.newsTitle}>{t("lists.savedPosts", {}, "Saved posts")}</h2>
        <div className={styles.sortControl}>
          <span className={styles.sortIcon} aria-hidden>
            <i className="fa-solid fa-caret-down"></i>
          </span>
          <select
            className={styles.sortSelect}
            value={sortMode}
            onChange={(event) => onSortChange(event.target.value)}
            aria-label={t("lists.sortPosts", {}, "Sort posts")}
          >
            <option value="recent">{t("lists.sort.recent", {}, "Most recent first")}</option>
            <option value="oldest">{t("lists.sort.oldest", {}, "Oldest first")}</option>
            <option value="added-desc">{t("lists.sort.addedRecent", {}, "Recently added")}</option>
            <option value="added-asc">{t("lists.sort.addedFirst", {}, "Added first")}</option>
            <option value="popular">{t("lists.sort.popular", {}, "Most popular")}</option>
            <option value="manual">{t("lists.sort.manual", {}, "Manual")}</option>
          </select>
        </div>
      </header>

      <div className={styles.newsBody}>
        {isLoading ? (
          <p role="status">{t("lists.loadingPosts", {}, "Loading posts...")}</p>
        ) : hasLoadError ? (
          <p role="alert">{t("lists.errors.postsLoadFailed", {}, "Could not load this list's posts.")}</p>
        ) : !hasNews ? (
          <p className={styles.emptyListMessage}>{t("lists.emptyListDetail", {}, "You haven't saved posts in this list yet.")}</p>
        ) : (
          <>
            {orderError ? (
              <p role="alert">{t("lists.errors.actionFailed", {}, "The list action could not be completed.")}</p>
            ) : null}
            {canReorder && sortMode === "manual" ? (
              <div className={styles.reorderList}>
                {news.map((item, index) => (
                  <div className={styles.reorderItem} key={item.id}>
                    <div className={styles.reorderControls}>
                      <button
                        type="button"
                        disabled={index === 0}
                        aria-label={t("lists.movePostUp", { name: item.text ?? "" }, "Move post up: {{name}}")}
                        onClick={() => handleMovePost(item, "up")}
                      >
                        <i className="fa-solid fa-arrow-up" aria-hidden="true"></i>
                      </button>
                      <button
                        type="button"
                        disabled={index === news.length - 1}
                        aria-label={t("lists.movePostDown", { name: item.text ?? "" }, "Move post down: {{name}}")}
                        onClick={() => handleMovePost(item, "down")}
                      >
                        <i className="fa-solid fa-arrow-down" aria-hidden="true"></i>
                      </button>
                    </div>
                    <PostItemList
                      type={POST_ITEM_TYPE.news}
                      items={[item]}
                      showEmptyState={false}
                      postBehaviorContract={postBehaviorContract}
                      onEditNews={onEditNews}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <PostItemList
                type={POST_ITEM_TYPE.news}
                items={news}
                showEmptyState={false}
                postBehaviorContract={postBehaviorContract}
                onEditNews={onEditNews}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
