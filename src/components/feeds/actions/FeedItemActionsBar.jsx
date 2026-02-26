import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import styles from "./FeedItemActions.module.css";
import ListEditorModal from "../../modals/ListEditorModal";
import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import { useUserLists } from "../../../shared/contexts/UserListsContext";
import { formatCompactNumber } from "../../../shared/utils/numbers";

const ACTION_ITEMS = [
  {
    key: "replies",
    label: "Responder",
    icon: "fa-regular fa-comment-dots",
    activeIcon: "fa-solid fa-comment-dots",
    interactive: true,
  },
  {
    key: "retweets",
    label: "Repostear",
    icon: "fa-regular fa-share-from-square",
    activeIcon: "fa-solid fa-share-from-square",
    interactive: true,
  },
  {
    key: "likes",
    label: "Me gusta",
    icon: "fa-regular fa-thumbs-up",
    activeIcon: "fa-solid fa-thumbs-up",
    interactive: true,
  },
  {
    key: "dislikes",
    label: "No me gusta",
    icon: "fa-regular fa-thumbs-down",
    activeIcon: "fa-solid fa-thumbs-down",
    interactive: true,
  },
  {
    key: "views",
    label: "Visualizaciones",
    icon: "fa-solid fa-chart-simple",
    activeIcon: "fa-solid fa-chart-simple",
    interactive: false,
  }
];

const TOGGLABLE_KEYS = new Set(["retweets", "likes", "dislikes"]);

const DEFAULT_ACTION_ITEMS = ACTION_ITEMS;

const formatCount = (value = 0) => formatCompactNumber(value);

export default function FeedItemActionsBar({
  item,
  stats,
  onReply,
  showSave = true,
  showDiscussionShortcut = false,
  onOpenDiscussion,
  showEditShortcut = false,
  onEditPost,
  replyActive = false,
  layout = "horizontal",
  variant = "default",
  actionItems,
}) {
  const feedItem = item;
  const isCompact = variant === "compact";
  const [interactions, setInteractions] = useState(() => ({
    likes: { active: false, count: stats?.likes ?? 0 },
    dislikes: { active: false, count: stats?.dislikes ?? 0 },
    retweets: { active: false, count: stats?.retweets ?? 0 },
  }));
  const {
    ownedLists,
    addPostToList,
    removePostFromList,
    createList,
    isPostSaved,
    isPostInList,
  } = useUserLists();
  const { showFeedback } = useFeedback();
  const [isSaveMenuOpen, setIsSaveMenuOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [listDraft, setListDraft] = useState({
    name: "",
    description: "",
    visibility: "private",
  });
  const menuRef = useRef(null);
  const saveButtonRef = useRef(null);

  const saveOptions = useMemo(() => {
    const postId = feedItem?.id;

    return [...ownedLists].sort((first, second) => {
      const firstSaved = postId ? isPostInList(postId, first.id) : false;
      const secondSaved = postId ? isPostInList(postId, second.id) : false;

      if (firstSaved !== secondSaved) {
        return firstSaved ? -1 : 1;
      }

      if (first.id === "ver-mas-tarde" && second.id !== "ver-mas-tarde") return -1;
      if (second.id === "ver-mas-tarde" && first.id !== "ver-mas-tarde") return 1;

      return first.name.localeCompare(second.name, "es", { sensitivity: "base" });
    });
  }, [ownedLists, isPostInList, feedItem?.id]);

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

  const isSaved = feedItem?.id ? isPostSaved(feedItem.id) : false;

  const toggleInteraction = (key) => {
    setInteractions((previous) => {
      if (key === "likes") {
        const nextActive = !previous.likes.active;
        const dislikeWasActive = previous.dislikes.active;

        return {
          ...previous,
          likes: {
            active: nextActive,
            count: Math.max(
              (previous.likes.count ?? 0) + (nextActive ? 1 : -1),
              0
            ),
          },
          dislikes: dislikeWasActive && nextActive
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
            count: Math.max(
              (previous.dislikes.count ?? 0) + (nextActive ? 1 : -1),
              0
            ),
          },
          likes: likeWasActive && nextActive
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
            count: Math.max(
              (previous.retweets.count ?? 0) + (nextActive ? 1 : -1),
              0
            ),
          },
        };
      }

      return previous;
    });
  };

  const handleToggleSaveMenu = (event) => {
    event.stopPropagation();
    setIsSaveMenuOpen((current) => !current);
  };

  const handleSaveToList = (listId) => {
    if (!feedItem?.id) return;
    const isAlreadySaved = isPostInList(feedItem.id, listId);
    const targetList = getListById(listId);
    const listName = targetList?.name ?? "lista";

    if (isAlreadySaved) {
      removePostFromList(feedItem.id, listId);
      showFeedback({
        message: `Quitado de "${listName}"`,
        actionLabel: "Deshacer",
        onAction: () => addPostToList(feedItem, listId),
      });
    } else {
      addPostToList(feedItem, listId);
      showFeedback({
        message: `Guardado en "${listName}"`,
        actionLabel: "Deshacer",
        onAction: () => removePostFromList(feedItem.id, listId),
      });
    }

  };

  const handleOpenCreateList = () => {
    setListDraft({ name: "", description: "", visibility: "private" });
    setIsSaveMenuOpen(false);
    setIsCreateModalOpen(true);
  };

  const handleConfirmCreateList = () => {
    if (!listDraft?.name?.trim()) {
      return;
    }

    const createdList = createList(listDraft, feedItem);
    showFeedback({
      message: `Lista "${createdList?.name ?? listDraft.name}" creada`,
    });
    setIsCreateModalOpen(false);
  };

  const handleCancelCreateList = () => {
    setIsCreateModalOpen(false);
  };

  const rowClassName = [
    styles.postActionsRow,
    layout === "vertical" ? styles.postActionsRowVertical : "",
    isCompact ? styles.postActionsRowCompact : "",
  ]
    .filter(Boolean)
    .join(" ");

  const actionsClassName = [
    styles.postActions,
    layout === "vertical" ? styles.postActionsVertical : "",
    isCompact ? styles.postActionsCompact : "",
  ]
    .filter(Boolean)
    .join(" ");
  const shouldShowEditShortcut =
    showEditShortcut && typeof onEditPost === "function";
  const shouldShowDiscussionShortcut =
    showDiscussionShortcut && !shouldShowEditShortcut;

  return (
    <div className={rowClassName}>
      <ul className={actionsClassName}>
        {(actionItems ?? DEFAULT_ACTION_ITEMS).map(({ key, label, icon, activeIcon, interactive }) => {
          const isTogglable = TOGGLABLE_KEYS.has(key) && interactive;
          const isReplyAction = key === "replies" && interactive;
          const state = interactions[key] ?? { active: false, count: stats?.[key] ?? 0 };
          const isActive = isReplyAction ? replyActive : isTogglable ? state.active : false;
          const count = isTogglable ? state.count : stats?.[key] ?? 0;
          const iconClass = isActive ? activeIcon : icon;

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
                className={`${styles.postActionButton} ${
                  isActive ? styles.postActionButtonActive : ""
                } ${isCompact ? styles.postActionButtonCompact : ""}`.trim()}
                aria-label={`${label} (${formatCount(count)})`}
                title={label}
                onClick={handleClick}
                aria-pressed={isTogglable ? isActive : undefined}
                aria-haspopup={isReplyAction ? "dialog" : undefined}
                data-action={key}
              >
                <i className={`${iconClass} ${styles.postActionIcon}`} aria-hidden="true"></i>
                <span className={styles.postActionCount}>{formatCount(count)}</span>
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
              className={`${styles.postActionButton} ${styles.discussionShortcutButton}`.trim()}
              aria-label="Editar noticia"
              title="Editar noticia"
              onClick={(event) => {
                event.stopPropagation();
                onEditPost?.(feedItem);
              }}
            >
              <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
            </button>
          ) : null}
          {shouldShowDiscussionShortcut ? (
            <button
              type="button"
              className={`${styles.postActionButton} ${styles.discussionShortcutButton}`.trim()}
              aria-label="Añadir aportacion"
              title="Añadir aportacion"
              onClick={(event) => {
                event.stopPropagation();
                onOpenDiscussion?.();
              }}
            >
              <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
            </button>
          ) : null}
          <button
            type="button"
            className={`${styles.postActionButton} ${styles.saveButton} ${
              isSaved ? styles.postActionButtonActive : ""
            }`.trim()}
            aria-label="Guardar en listas"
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
              <p className={styles.saveMenuHeader}>Tus listas</p>
              <div className={styles.saveMenuList}>
                {saveOptions.map((list) => (
                  <button
                    key={list.id}
                    type="button"
                    className={`${styles.saveMenuItem} ${
                      isPostInList(feedItem?.id, list.id) ? styles.saveMenuItemActive : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleSaveToList(list.id);
                    }}
                  >
                    <i
                      className={`${
                        isPostInList(feedItem?.id, list.id)
                          ? "fa-solid fa-bookmark"
                          : "fa-regular fa-bookmark"
                      } ${styles.saveMenuItemIcon}`}
                      aria-hidden="true"
                    ></i>
                    <span>{list.name}</span>
                  </button>
                ))}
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
                <span>Crear nueva lista</span>
              </button>
            </div>
          )}
        </div>
      ) : null}

      <ListEditorModal
        isOpen={isCreateModalOpen}
        title="Crear lista"
        confirmLabel="Crear"
        values={listDraft}
        onChange={setListDraft}
        onCancel={handleCancelCreateList}
        onConfirm={handleConfirmCreateList}
      />
    </div>
  );
}
