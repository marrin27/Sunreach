import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import styles from "./PostItemActions.module.css";
import ListEditorModal from "../../modals/ListEditorModal/ListEditorModal";
import { useFeedback } from "@/components/feedback/contexts/FeedbackContext";
import { useUserLists } from "@/features/lists/contexts/ListsUserContext";
import { useI18n } from "@/i18n/I18nContext";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import { formatNumber } from "@/utils/numbers";
import { commonActions } from "./actionsFactory";

/**
 * Base action contract used by generic post items.
 *
 * `interactive` separates counters such as views from actions that can mutate
 * local interaction state or open UI.
 *
 * @type {Array<{key: string, labelKey: string, icon: string, activeIcon: string, interactive: boolean}>}
 */

const TOGGLABLE_KEYS = new Set(["retweets", "likes", "dislikes"]);

const formatCount = (value = 0) => formatNumber(value);

function buildNextInteractionState(previous, key) {
  if (key === "likes") {
    const nextActive = !previous.likes.active;
    const dislikeWasActive = previous.dislikes.active;

    return {
      ...previous,
      likes: {
        active: nextActive,
        count: Math.max((previous.likes.count ?? 0) + (nextActive ? 1 : -1), 0),
      },
      dislikes:
        dislikeWasActive && nextActive
          ? {
              active: false,
              count: Math.max((previous.dislikes.count ?? 0) - 1, 0),
            }
          : previous.dislikes,
    };
  }

  if (key === "dislikes") {
    const nextActive = !previous.dislikes.active;
    const likeWasActive = previous.likes.active;

    return {
      ...previous,
      dislikes: {
        active: nextActive,
        count: Math.max((previous.dislikes.count ?? 0) + (nextActive ? 1 : -1), 0),
      },
      likes:
        likeWasActive && nextActive
          ? {
              active: false,
              count: Math.max((previous.likes.count ?? 0) - 1, 0),
            }
          : previous.likes,
    };
  }

  if (key === "retweets") {
    const nextActive = !previous.retweets.active;

    return {
      ...previous,
      retweets: {
        active: nextActive,
        count: Math.max((previous.retweets.count ?? 0) + (nextActive ? 1 : -1), 0),
      },
    };
  }

  return previous;
}

function getVoteValueFromAction(key) {
  if (key === "likes") {
    return 1;
  }

  if (key === "dislikes") {
    return -1;
  }

  return 0;
}

function buildVoteStateFromResponse(previous, value) {
  const numericValue = Number(value);
  const nextLikesActive = numericValue === 1;
  const nextDislikesActive = numericValue === -1;

  return {
    ...previous,
    likes: {
      active: nextLikesActive,
      count: Math.max(
        (previous.likes.count ?? 0) +
          (nextLikesActive && !previous.likes.active ? 1 : 0) -
          (!nextLikesActive && previous.likes.active ? 1 : 0),
        0
      ),
    },
    dislikes: {
      active: nextDislikesActive,
      count: Math.max(
        (previous.dislikes.count ?? 0) +
          (nextDislikesActive && !previous.dislikes.active ? 1 : 0) -
          (!nextDislikesActive && previous.dislikes.active ? 1 : 0),
        0
      ),
    },
  };
}

function buildRepostStateFromResponse(previous, value) {
  const nextActive = Number(value) === 1;

  return {
    ...previous,
    retweets: {
      active: nextActive,
      count: Math.max(
        (previous.retweets.count ?? 0) +
          (nextActive && !previous.retweets.active ? 1 : 0) -
          (!nextActive && previous.retweets.active ? 1 : 0),
        0
      ),
    },
  };
}

/**
 * Renders post item counters, local reaction toggles, save-to-list controls, and
 * optional edit/contribution shortcuts.
 *
 * The component intentionally keeps like/dislike/renew state local for the mock
 * post interaction model, while list mutations go through `ListsUserContext` so
 * saved state remains shared across views.
 *
 * @param {Object} props - Action bar props.
 * @param {Object} props.item - Post item being acted on.
 * @param {Object} props.stats - Display stats for replies, renews, likes, dislikes, and views.
 * @param {Function} [props.onReply] - Opens the reply or comment UI.
 * @param {boolean} [props.showSave=true] - Whether to show the save-to-list control.
 * @param {boolean} [props.showContributionShortcut=false] - Whether to show the contribution shortcut.
 * @param {Function} [props.onOpenContribution] - Opens the contribution composer.
 * @param {boolean} [props.showEditShortcut=false] - Whether to show the edit shortcut.
 * @param {Function} [props.onEditNews] - Opens the edit flow for the current item.
 * @param {Function} [props.onVotePostItem] - Persists like/dislike vote changes.
 * @param {Function} [props.onDeletePostItemVote] - Removes the current vote.
 * @param {Function} [props.onRepostPostItem] - Persists repost changes.
 * @param {boolean} [props.replyActive=false] - Whether the reply action should appear active.
 * @param {"horizontal"|"vertical"} [props.layout="horizontal"] - Action layout mode.
 * @param {"default"|"compact"} [props.variant="default"] - Visual density variant.
 * @param {Array<Object>} [props.actionItems] - Optional action contract override.
 * @returns {import("react").ReactElement} Post action bar.
 */
export default function PostItemActionsBar({
  item,
  stats,
  onReply,
  showSave = true,
  showContributionShortcut = false,
  onOpenContribution,
  showEditShortcut = false,
  onEditNews,
  onVotePostItem,
  onDeletePostItemVote,
  onRepostPostItem,
  replyActive = false,
  layout = "horizontal",
  variant = "default",
  actionItems,
}) {
  const { t } = useI18n();
  const postItem = item;
  const isCompact = variant === "compact";
  const [interactions, setInteractions] = useState(() => ({
    likes: { active: false, count: stats?.likes ?? 0 },
    dislikes: { active: false, count: stats?.dislikes ?? 0 },
    retweets: { active: false, count: stats?.retweets ?? 0 },
  }));
  const {
    ownedLists,
    addNewsToList,
    removeNewsFromList,
    createList,
    isNewsSaved,
    isNewsInList,
  } = useUserLists();
  const { showFeedback } = useFeedback();
  const [isSaveMenuOpen, setIsSaveMenuOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [pendingInteractionKey, setPendingInteractionKey] = useState(null);
  const [listDraft, setListDraft] = useState({
    name: "",
    description: "",
    visibility: "private",
  });
  const menuRef = useRef(null);
  const saveButtonRef = useRef(null);

  const hydratedActionItems = useMemo(() => {
    const baseItems = actionItems ?? commonActions();
    return baseItems.map((item) => ({
      ...item,
      label: item.labelKey ? t(item.labelKey, {}, item.key) : (item.label || item.key),
    }));
  }, [actionItems, t]);

  const saveOptions = useMemo(() => {
    const newsId = postItem?.id;

    return [...ownedLists].sort((first, second) => {
      const firstSaved = newsId ? isNewsInList(newsId, first.id) : false;
      const secondSaved = newsId ? isNewsInList(newsId, second.id) : false;

      if (firstSaved !== secondSaved) {
        return firstSaved ? -1 : 1;
      }

      if (first.id === "ver-mas-tarde" && second.id !== "ver-mas-tarde") return -1;
      if (second.id === "ver-mas-tarde" && first.id !== "ver-mas-tarde") return 1;

      return first.name.localeCompare(second.name, "es", { sensitivity: "base" });
    });
  }, [ownedLists, isNewsInList, postItem?.id]);

  const getListById = useCallback(
    (listId) => saveOptions.find((list) => list.id === listId) ?? null,
    [saveOptions]
  );

  useEffect(() => {
    setInteractions({
      likes: { active: false, count: stats?.likes ?? 0 },
      dislikes: { active: false, count: stats?.dislikes ?? 0 },
      retweets: { active: false, count: stats?.retweets ?? 0 },
    });
  }, [stats?.likes, stats?.dislikes, stats?.retweets]);

  useEffect(() => {
    if (!isSaveMenuOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        !saveButtonRef.current?.contains(event.target)
      ) {
        setIsSaveMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSaveMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isSaveMenuOpen]);

  const isSaved = postItem?.id ? isNewsSaved(postItem.id) : false;

  const toggleInteraction = async (key) => {
    if (pendingInteractionKey) {
      return;
    }

    // Apply the interaction optimistically for immediate feedback. The
    // rollback below restores the complete previous state if persistence fails.
    const previousInteractions = interactions;
    const nextInteractions = buildNextInteractionState(previousInteractions, key);
    setInteractions(nextInteractions);

    const isVoteRemoval =
      (key === "likes" && previousInteractions.likes.active) ||
      (key === "dislikes" && previousInteractions.dislikes.active);
    const mutation =
      key === "retweets"
        ? () => onRepostPostItem?.({ item: postItem })
        : isVoteRemoval
          ? () => onDeletePostItemVote?.({ item: postItem })
          : () =>
              onVotePostItem?.({
                item: postItem,
                value: getVoteValueFromAction(key),
              });

    if (typeof mutation !== "function") {
      return;
    }

    setPendingInteractionKey(key);

    try {
      const response = await mutation();

      if ((key === "likes" || key === "dislikes") && response?.value !== undefined) {
        setInteractions(buildVoteStateFromResponse(previousInteractions, response.value));
      }

      if (key === "retweets" && response?.value !== undefined) {
        setInteractions(buildRepostStateFromResponse(previousInteractions, response.value));
      }
    } catch (error) {
      setInteractions(previousInteractions);
      showFeedback({
        message: t("post.actions.error", {}, "The action could not be completed."),
      });
      // eslint-disable-next-line no-console
      console.warn("Post interaction failed", error);
    } finally {
      setPendingInteractionKey(null);
    }
  };

  const handleToggleSaveMenu = (event) => {
    event.stopPropagation();
    setIsSaveMenuOpen((current) => !current);
  };

  const handleSaveToList = async (listId) => {
    if (!postItem?.id) return;
    const isAlreadySaved = isNewsInList(postItem.id, listId);
    const targetList = getListById(listId);
    const listName = targetList?.name ?? "list";

    try {
      if (isAlreadySaved) {
        await removeNewsFromList(postItem.id, listId);
      } else {
        await addNewsToList(postItem, listId);
      }
      showFeedback({
        message: t(
          isAlreadySaved ? "lists.feedback.removedPost" : "lists.feedback.saved",
          { name: listName },
          isAlreadySaved ? `Post removed from "${listName}"` : `Post saved to "${listName}"`
        ),
        actionLabel: t("buttons.undo", {}, "Undo"),
        onAction: async () => {
          try {
            if (isAlreadySaved) {
              await addNewsToList(postItem, listId);
            } else {
              await removeNewsFromList(postItem.id, listId);
            }
          } catch (error) {
            showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
            // eslint-disable-next-line no-console
            console.error("List post undo failed", error);
          }
        },
      });
    } catch (error) {
      showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
      // eslint-disable-next-line no-console
      console.error("List post action failed", error);
    }
  };

  const handleOpenCreateList = () => {
    setListDraft({ name: "", description: "", visibility: "private" });
    setIsSaveMenuOpen(false);
    setIsCreateModalOpen(true);
  };

  const handleConfirmCreateList = async () => {
    if (!listDraft?.name?.trim()) {
      return;
    }

    try {
      const createdList = await createList(listDraft, postItem);
      showFeedback({
        message: t("lists.feedback.created", { name: createdList?.name ?? listDraft.name }, `List "${createdList?.name ?? listDraft.name}" created`),
      });
      setIsCreateModalOpen(false);
    } catch (error) {
      showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
      // eslint-disable-next-line no-console
      console.error("List creation failed", error);
    }
  };

  const handleCancelCreateList = () => {
    setIsCreateModalOpen(false);
  };

  const rowClassName = [
    styles.actionsRow,
    layout === "vertical" ? styles.actionsRowVertical : "",
    isCompact ? styles.actionsRowCompact : "",
  ]
    .filter(Boolean)
    .join(" ");

  const actionsClassName = [
    styles.actions,
    layout === "vertical" ? styles.actionsVertical : "",
    isCompact ? styles.actionsCompact : "",
  ]
    .filter(Boolean)
    .join(" ");
  const shouldShowEditShortcut =
    showEditShortcut && typeof onEditNews === "function";
  const shouldShowContributionShortcut =
    showContributionShortcut && !shouldShowEditShortcut;
  const editLabelKey =
    String(postItem?.type ?? "").toLowerCase() === "opinion"
      ? "post.editOpinionLabel"
      : "post.editPostLabel";
  const editLabelFallback =
    String(postItem?.type ?? "").toLowerCase() === "opinion"
      ? "Edit opinion"
      : "Edit post";

  return (
    <div className={rowClassName}>
      <ul className={actionsClassName}>
        {hydratedActionItems.map(({ key, label, icon, activeIcon, interactive }) => {
          const isTogglable = TOGGLABLE_KEYS.has(key) && interactive;
          const isReplyAction = key === "replies" && interactive;
          const state = interactions[key] ?? { active: false, count: stats?.[key] ?? 0 };
          const isActive = isReplyAction ? replyActive : isTogglable ? state.active : false;
          const count = isTogglable ? state.count : stats?.[key] ?? 0;
          const iconClass = isActive ? activeIcon : icon;
          const isPending = pendingInteractionKey === key;

          const handleClick = (event) => {
            if (!interactive) {
              return;
            }

            event.stopPropagation();
            if (isReplyAction) {
              onReply?.();
              return;
            }

            if (isTogglable) {
              toggleInteraction(key);
            }
          };

          return (
            <li key={key}>
              <button
                type="button"
                className={`${styles.actionButton} ${
                  isActive ? styles.actionButtonActive : ""
                } ${isCompact ? styles.actionButtonCompact : ""}`.trim()}
                aria-label={`${label} (${formatCount(count)})`}
                title={label}
                onClick={handleClick}
                disabled={isPending}
                aria-pressed={isTogglable ? isActive : undefined}
                aria-busy={isPending || undefined}
                aria-haspopup={isReplyAction ? "dialog" : undefined}
                data-action={key}
              >
                <i className={`${iconClass} ${styles.actionIcon}`} aria-hidden="true"></i>
                <span className={styles.actionCount}>{formatCount(count)}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {showSave ? (
        <div
          className={`${styles.saveActionWrapper} ${
            layout === "vertical" ? styles.saveActionWrapperVertical : ""
          }`.trim()}
        >
          {shouldShowEditShortcut ? (
            <button
              type="button"
              className={`${styles.actionButton} ${styles.secondaryShortcutButton}`.trim()}
              aria-label={t(editLabelKey, {}, editLabelFallback)}
              title={t(editLabelKey, {}, editLabelFallback)}
              onClick={(event) => {
                event.stopPropagation();
                onEditNews?.(postItem?.raw ?? postItem);
              }}
            >
              <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
            </button>
          ) : null}
          {shouldShowContributionShortcut ? (
            <button
              type="button"
              className={`${styles.actionButton} ${styles.secondaryShortcutButton}`.trim()}
              aria-label={t("post.addContributionLabel", {}, "Add contribution")}
              title={t("post.addContributionLabel", {}, "Add contribution")}
              onClick={(event) => {
                event.stopPropagation();
                onOpenContribution?.();
              }}
            >
              <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
            </button>
          ) : null}
          <button
            type="button"
            className={`${styles.actionButton} ${styles.saveButton} ${
              isSaved ? styles.actionButtonActive : ""
            }`.trim()}
            aria-label={t("lists.savePostLabel", {}, "Save to lists")}
            aria-haspopup="true"
            aria-expanded={isSaveMenuOpen}
            onClick={handleToggleSaveMenu}
            ref={saveButtonRef}
          >
            <i
              className={`${
                isSaved ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"
              } ${styles.saveButtonIcon}`}
              aria-hidden="true"
            ></i>
          </button>

          {isSaveMenuOpen && (
            <div className={styles.saveMenu} ref={menuRef} role="menu">
              <p className={styles.saveMenuHeader}>{t("lists.yourLists", {}, "Your lists")}</p>
              <div className={styles.saveMenuList}>
                {saveOptions.map((list) => {
                  const displayName = getListDisplayName(list, t);
                  return (
                    <button
                      key={list.id}
                      type="button"
                      className={`${styles.saveMenuItem} ${
                        isNewsInList(postItem?.id, list.id) ? styles.saveMenuItemActive : ""
                      }`}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleSaveToList(list.id);
                      }}
                    >
                      <i
                        className={`${
                          isNewsInList(postItem?.id, list.id)
                            ? "fa-solid fa-bookmark"
                            : "fa-regular fa-bookmark"
                        } ${styles.saveMenuItemIcon}`}
                        aria-hidden="true"
                      ></i>
                      <span>{displayName}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className={styles.saveMenuCreate}
                onClick={(event) => {
                  event.stopPropagation();
                  handleOpenCreateList();
                }}
              >
                <i className="fa-solid fa-plus" aria-hidden="true"></i>
                <span>{t("lists.createNew", {}, "Create new list")}</span>
              </button>
            </div>
          )}
        </div>
      ) : null}

      <ListEditorModal
        isOpen={isCreateModalOpen}
        title={t("lists.createList", {}, "Create list")}
        confirmLabel={t("buttons.create", {}, "Create")}
        values={listDraft}
        onChange={setListDraft}
        onCancel={handleCancelCreateList}
        onConfirm={handleConfirmCreateList}
      />
    </div>
  );
}
