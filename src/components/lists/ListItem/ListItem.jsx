import { getLinkLabel } from "@/features/lists/model/linkLabels";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import UserHandle from "@/components/users/UserHandle";
import YouBadge from "@/components/users/YouBadge";
import { useI18n } from "@/i18n/I18nContext";
import { getListPermissions } from "@/features/lists/model/listPermissionsModel";
import { buildListPreviewModel } from "@/features/lists/model/listPreviewModel";
import ListContextMenu from "../ListContextMenu/ListContextMenu";
import styles from "./ListItem.module.css";

/**
 * Renders one list row: the Lists overview, and any other surface that lists
 * lists (for example the Lists tab of a profile).
 *
 * The whole text/preview block is the open target, while menu and checkbox
 * controls stop propagation to preserve a single, predictable row interaction.
 *
 * @param {Object} props - Overview item props.
 * @param {Object} props.list - List preview entity.
 * @param {boolean} props.isBulkDeleteMode - Whether bulk selection is active.
 * @param {boolean} props.isSelected - Whether this list is selected for bulk delete.
 * @param {boolean} props.isMenuOpen - Whether the context menu is open.
 * @param {Function} props.onOpenList - Opens list detail.
 * @param {Function} props.onToggleSelection - Toggles bulk selection.
 * @param {Function} props.onToggleMenu - Toggles the context menu.
 * @param {Function} props.onAddPost - Starts add-news flow.
 * @param {Function} props.onEdit - Opens edit modal.
 * @param {Function} props.onDelete - Requests delete confirmation.
 * @param {Function} props.onRemoveSaved - Requests saved-list removal.
 * @param {Function} [props.onSaveList] - Toggles saving this list; when given, a bookmark
 * button replaces the actions menu (used for other users' public lists).
 * @param {boolean} [props.isSaved] - Whether the list is already saved.
 * @returns {import("react").ReactElement} Lists overview row.
 */
export default function ListItem({
  list,
  isBulkDeleteMode,
  isSelected,
  isMenuOpen,
  onOpenList,
  onToggleSelection,
  onToggleMenu,
  onAddPost,
  onEdit,
  onDelete,
  onRemoveSaved,
  onSaveList,
  isSaved = false,
}) {
  const { t } = useI18n();
  const displayName = getListDisplayName(list, t);
  const { previewNews, previewLineClamp, canShowMediaPreview, metaLabel } = buildListPreviewModel(list, t);
  const permissions = getListPermissions(list);
  const { isWatchLater, canDelete, canRemoveSaved } = permissions;
  // Another user's public list is saved or unsaved with a bookmark in the corner,
  // wherever it is listed; the actions menu is only for the user's own lists.
  const isForeignPublicList =
    list?.visibility === "public" && !list?.createdBy?.isCurrentUser && !isWatchLater;
  const toggleSaved = onSaveList ?? (isForeignPublicList ? onRemoveSaved : null);
  const showSavedState = onSaveList ? isSaved : true;
  const handleOpenList = () => onOpenList(list.routeId ?? list.id);

  return (
    <article className={styles.listEntry}>
      <div
        role="button"
        tabIndex={0}
        className={styles.listEntryButton}
        onClick={handleOpenList}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          handleOpenList();
        }}
        aria-label={t("lists.openList", { name: displayName }, `Open the list ${displayName}`)}
      >
        <div className={styles.listEntryContent}>
          <div className={styles.listHeader}>
            <div className={styles.listInfo}>
              <h3 className={styles.listTitle}>{displayName}</h3>
              <p className={styles.listMeta}>{metaLabel}</p>
            </div>
            <div className={styles.listHeaderActions}>
              {isBulkDeleteMode ? (
                // The endpoint deletes owned lists and unsaves lists owned by others.
                <label className={styles.listEntryCheckbox} onClick={(event) => event.stopPropagation()}>
                  <input
                    type="checkbox"
                    className={styles.listEntryCheckboxInput}
                    checked={isSelected}
                    disabled={isWatchLater || (!canDelete && !canRemoveSaved)}
                    onChange={() => onToggleSelection(list)}
                    aria-label={isWatchLater || (!canDelete && !canRemoveSaved) ? t("lists.unavailableForDelete", {}, "List unavailable for deletion") : t("lists.selectList", { name: displayName }, `Select ${displayName}`)}
                  />
                  <span className={styles.listEntryCheckboxIndicator}></span>
                </label>
              ) : toggleSaved ? (
                <button
                  type="button"
                  className={styles.listEntryMenuButton}
                  aria-pressed={showSavedState}
                  aria-label={
                    showSavedState
                      ? t("lists.unsaveList", { name: displayName }, `Remove ${displayName} from saved`)
                      : t("lists.saveList", { name: displayName }, `Save ${displayName}`)
                  }
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleSaved(list);
                  }}
                >
                  <i className={showSavedState ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"} aria-hidden="true"></i>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className={styles.listEntryMenuButton}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    aria-label={t("lists.actionsFor", { name: displayName }, `Actions for ${displayName}`)}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleMenu?.(list);
                    }}
                  >
                    <i className="fa-solid fa-ellipsis" aria-hidden="true"></i>
                  </button>
                  {isMenuOpen && (
                    <ListContextMenu
                      list={list}
                      permissions={permissions}
                      onAddPost={onAddPost}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onRemoveSaved={onRemoveSaved}
                      className={styles.contextMenu}
                      itemClassName={styles.contextMenuItem}
                      dangerItemClassName={styles.contextMenuItemDanger}
                    />
                  )}
                </>
              )}
            </div>
          </div>
          <div className={styles.previewFrame}>
            {previewNews ? (
              <>
                <div className={styles.previewHeadline}>
                  <span className={styles.previewSource}>{previewNews.displayName}<YouBadge handle={previewNews.handle} /></span>
                  <UserHandle handle={previewNews.handle} className={styles.previewHandle} />
                </div>
                <p className={styles.previewExcerpt} style={{ WebkitLineClamp: previewLineClamp }}>{previewNews.text}</p>
                {canShowMediaPreview && (
                  // Media is preview-only here; the list row remains the only
                  // navigation target to avoid nested interactive media controls.
                  <div className={styles.previewMedia} aria-hidden>
                    {previewNews.media && <div className={styles.previewImage} style={{ backgroundImage: `url(${previewNews.media})` }} />}
                    {previewNews.video && <div className={styles.previewVideoPlaceholder}><i className="fa-solid fa-video"></i><span>{t("common.video", {}, "Video")}</span></div>}
                    {Array.isArray(previewNews.links) && previewNews.links.length > 0 && (
                      <div className={styles.previewLinks}>
                        {previewNews.links.slice(0, 2).map((link) => {
                          const label = getLinkLabel(link);
                          return label ? <span key={label} className={styles.previewLinkItem}>{label}</span> : null;
                        })}
                      </div>
                    )}
                  </div>
                )}
                <span className={styles.previewHint}>{t("lists.openFullList", {}, "Open full list")}</span>
              </>
            ) : (
              <span className={styles.previewEmpty}>{t("lists.noSavedPosts", {}, "No saved posts yet")}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
