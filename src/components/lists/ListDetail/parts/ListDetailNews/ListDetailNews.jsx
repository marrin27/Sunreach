import { useCallback, useEffect, useRef, useState } from "react";
import { POST_ITEM_TYPE, PostItemList } from "@/components/posts";
import { useI18n } from "@/i18n/I18nContext";
import resolveLayoutScrollElement from "@/hooks/resolveLayoutScrollElement";
import styles from "./ListDetailNews.module.css";

const DRAG_SCROLL_EDGE_PX = 96;
const DRAG_SCROLL_MAX_PX = 18;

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
 * @param {boolean} props.canReorder - Whether the posts can be dragged into a new order.
 * @param {boolean} props.isPublicList - Public lists only offer view-only sorting.
 * @param {Function} props.onMovePost - Moves a post to a target index.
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
  isPublicList = false,
  onMovePost,
  onSortChange,
  postBehaviorContract,
  onEditNews,
}) {
  const { t } = useI18n();
  const [orderError, setOrderError] = useState(false);
  // Drag state rendered on screen: the dragged post and the index it would land on.
  const [drag, setDrag] = useState(null);
  // Drag data read synchronously by the DOM handlers: the dragged id and the
  // row heights measured at drag start (rows shift by those heights).
  const dragRef = useRef(null);
  const dragStartTimerRef = useRef(null);
  const listRef = useRef(null);
  const scrollFrameRef = useRef(null);
  const scrollElementRef = useRef(null);
  const scrollSpeedRef = useRef(0);

  const stopAutoScroll = useCallback(() => {
    if (scrollFrameRef.current !== null) {
      window.cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    }
    scrollElementRef.current = null;
    scrollSpeedRef.current = 0;
  }, []);

  const runAutoScroll = useCallback(() => {
    const scrollElement = scrollElementRef.current;
    const speed = scrollSpeedRef.current;
    if (!scrollElement || speed === 0) {
      stopAutoScroll();
      return;
    }

    scrollElement.scrollBy({ top: speed });
    scrollFrameRef.current = window.requestAnimationFrame(runAutoScroll);
  }, [stopAutoScroll]);

  const updateAutoScroll = useCallback((event) => {
    const layoutScroller = event.currentTarget.closest("[data-post-navigation-scroll-container]");
    const scrollElement = resolveLayoutScrollElement(layoutScroller);
    if (!scrollElement) {
      stopAutoScroll();
      return;
    }

    const bounds =
      scrollElement === document.scrollingElement
        ? { top: 0, bottom: window.innerHeight }
        : scrollElement.getBoundingClientRect();
    const edge = Math.min(DRAG_SCROLL_EDGE_PX, Math.max(48, (bounds.bottom - bounds.top) / 4));
    let speed = 0;

    if (event.clientY < bounds.top + edge) {
      const intensity = (bounds.top + edge - event.clientY) / edge;
      speed = -Math.max(3, DRAG_SCROLL_MAX_PX * intensity);
    } else if (event.clientY > bounds.bottom - edge) {
      const intensity = (event.clientY - (bounds.bottom - edge)) / edge;
      speed = Math.max(3, DRAG_SCROLL_MAX_PX * intensity);
    }

    if (speed === 0) {
      stopAutoScroll();
      return;
    }

    scrollElementRef.current = scrollElement;
    scrollSpeedRef.current = speed;
    if (scrollFrameRef.current === null) {
      scrollFrameRef.current = window.requestAnimationFrame(runAutoScroll);
    }
  }, [runAutoScroll, stopAutoScroll]);

  useEffect(() => stopAutoScroll, [stopAutoScroll]);

  const finishDrag = useCallback(() => {
    window.clearTimeout(dragStartTimerRef.current);
    dragStartTimerRef.current = null;
    dragRef.current = null;
    setDrag(null);
    stopAutoScroll();
  }, [stopAutoScroll]);

  useEffect(() => () => window.clearTimeout(dragStartTimerRef.current), []);

  /**
   * Resolves the slot under the pointer from the outer rows. They never move
   * while dragging, so the answer depends only on the pointer and not on the
   * rows that slide around; resolving it per moving row made the target flip
   * back and forth (flickering).
   *
   * @param {number} clientY - Pointer vertical position in the viewport.
   * @returns {number} Index of the slot the pointer is over.
   */
  const resolveSlotIndex = (clientY) => {
    const rows = Array.from(listRef.current?.children ?? []);
    const index = rows.findIndex((row) => clientY < row.getBoundingClientRect().bottom);
    return index === -1 ? Math.max(rows.length - 1, 0) : index;
  };

  /**
   * Vertical offset of one row while a post is dragged, so the rows between the
   * origin and the hovered slot make room (a gap) for the dragged post.
   *
   * @param {number} index - Row index in the current order.
   * @returns {number} Offset in pixels (0 when the row does not move).
   */
  const getRowOffset = (index) => {
    const heights = dragRef.current?.heights;
    if (!drag || !heights) return 0;
    const from = news.findIndex((entry) => entry.id === drag.id);
    const to = drag.overIndex;
    if (from < 0 || from === to) return 0;
    const sumHeights = (start, end) =>
      heights.slice(start, end).reduce((total, height) => total + height, 0);

    if (index === from) {
      // The dragged post sits in the gap: it moves past the rows it jumps over.
      return from < to ? sumHeights(from + 1, to + 1) : -sumHeights(to, from);
    }
    if (from < to && index > from && index <= to) return -heights[from];
    if (from > to && index >= to && index < from) return heights[from];
    return 0;
  };

  const commitMove = async (postId, targetIndex) => {
    setOrderError(false);
    try {
      await onMovePost(listId, postId, targetIndex);
    } catch (error) {
      setOrderError(true);
      // eslint-disable-next-line no-console
      console.error("List post could not be reordered", error);
    }
  };

  const handleHandleKeyDown = (event, item, index) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const targetIndex = event.key === "ArrowUp" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= news.length) return;
    commitMove(item.id, targetIndex);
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
            <option value="manual">
              {isPublicList
                ? t("lists.sort.listOrder", {}, "List order")
                : t("lists.sort.manual", {}, "Manual")}
            </option>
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
              <div
                ref={listRef}
                className={`${styles.reorderList} ${drag ? styles.isSorting : ""}`}
                onDragOver={(event) => {
                  if (!dragRef.current) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  updateAutoScroll(event);
                  const overIndex = resolveSlotIndex(event.clientY);
                  setDrag((current) =>
                    current?.overIndex === overIndex
                      ? current
                      : { id: dragRef.current?.id ?? current?.id, overIndex }
                  );
                }}
                onDrop={(event) => {
                  if (!dragRef.current) return;
                  event.preventDefault();
                  const draggedId = dragRef.current.id;
                  const targetIndex = resolveSlotIndex(event.clientY);
                  finishDrag();
                  commitMove(draggedId, targetIndex);
                }}
              >
                {news.map((item, index) => {
                  const isDragged = drag?.id === item.id;
                  const offset = getRowOffset(index);

                  return (
                    // The outer row never moves: it keeps the original slot geometry
                    // used to resolve the drop target while the inner content slides.
                    <div
                      className={styles.sortableItem}
                      key={item.id}
                      data-sortable-item
                      data-dragging={isDragged ? "true" : "false"}
                    >
                      <div
                        className={`${styles.sortableInner} ${isDragged ? styles.dragging : ""}`}
                        style={offset ? { transform: `translateY(${offset}px)` } : undefined}
                      >
                        <button
                          type="button"
                          className={styles.dragHandle}
                          draggable
                          aria-label={t("lists.dragToReorder", {}, "Drag to reorder this post")}
                          title={t("lists.dragToReorder", {}, "Drag to reorder this post")}
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => handleHandleKeyDown(event, item, index)}
                          onDragStart={(event) => {
                            event.dataTransfer.effectAllowed = "move";
                            event.dataTransfer.setData("text/plain", String(item.id));
                            const row = event.currentTarget.closest("[data-sortable-item]");
                            if (row) event.dataTransfer.setDragImage(row, 24, 24);
                            dragRef.current = {
                              id: item.id,
                              heights: Array.from(listRef.current?.children ?? []).map(
                                (element) => element.offsetHeight
                              ),
                            };
                            // Deferred so the browser captures the drag image before
                            // the row is restyled as the placeholder.
                            dragStartTimerRef.current = window.setTimeout(
                              () =>
                                setDrag((current) => current ?? { id: item.id, overIndex: index }),
                              0
                            );
                          }}
                          onDragEnd={finishDrag}
                        >
                          <i className="fa-solid fa-grip-vertical" aria-hidden="true"></i>
                        </button>
                        <PostItemList
                          type={POST_ITEM_TYPE.news}
                          items={[item]}
                          showEmptyState={false}
                          postBehaviorContract={postBehaviorContract}
                          onEditNews={onEditNews}
                        />
                      </div>
                    </div>
                  );
                })}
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
