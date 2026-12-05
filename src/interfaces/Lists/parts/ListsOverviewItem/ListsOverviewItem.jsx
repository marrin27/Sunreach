import { getLinkLabel } from "@/features/lists/model/linkLabels";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import UserHandle from "@/components/uiUtils/UserHandle";
import YouBadge from "@/components/uiUtils/YouBadge";
import { useI18n } from "@/i18n/I18nContext";
import { getListPermissions } from "../../model/listPermissionsModel";
import { buildListPreviewModel } from "../../model/listPreviewModel";
import ListContextMenu from "../ListContextMenu/ListContextMenu";
import styles from "./ListsOverviewItem.module.css";

/**
 * Renders one row in the Lists overview.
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
 * @returns {import("react").ReactElement} Lists overview row.
 */
export default function ListsOverviewItem({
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
}) {
  const { t } = useI18n();
  const displayName = getListDisplayName(list, t);
  const { previewNews, previewLineClamp, canShowMediaPreview, metaLabel } = buildListPreviewModel(list, t);
  const { isWatchLater, canDelete, ...menuPermissions } = getListPermissions(list);
  const canRemoveSaved = menuPermissions.canRemoveSaved;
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
                    aria-label={isWatchLater || (!canDelete && !canRemoveSaved) ? t("lists.unavailableForDelete", {}, "Lists unavailable for removal") : t("lists.selectList", { name: displayName }, `Select ${displayName}`)}
                  />
                  <span className={styles.listEntryCheckboxIndicator}></span>
                </label>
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
                      onToggleMenu(list);
                    }}
                  >
                    <i className="fa-solid fa-ellipsis" aria-hidden="true"></i>
                  </button>
                  {isMenuOpen && (
                    <ListContextMenu
                      list={list}
                      permissions={menuPermissions}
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
              <span className={styles.previewEmpty}>{t("lists.noSavedPosts", {}, "There are not saved posts yet")}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
