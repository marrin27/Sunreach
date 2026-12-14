import IconButton from "@/components/buttons/IconButton";
import { useI18n } from "@/i18n/I18nContext";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import ListContextMenu from "@/components/lists/ListContextMenu/ListContextMenu";
import styles from "./ListDetailHeader.module.css";

/**
 * Fixed header for list detail.
 *
 * The context menu receives precomputed permissions so this header remains a UI
 * boundary and does not duplicate list ownership rules.
 *
 * @param {Object} props - Header props.
 * @param {Object} props.list - Active list entity.
 * @param {string} props.metaLabel - Creator/visibility/news count label.
 * @param {boolean} props.isMenuOpen - Whether the context menu is open.
 * @param {Object} props.permissions - Menu permission flags.
 * @param {Function} props.onBack - Back callback.
 * @param {Function} props.onOpenMenu - Menu toggle callback.
 * @param {Function} props.onEditList - Edit callback.
 * @param {Function} props.onDeleteList - Delete callback.
 * @param {Function} props.onRemoveSavedList - Remove saved-list callback.
 * @param {Function} props.onAddNewsToList - Add-news callback.
 * @param {boolean} [props.canSaveList] - Whether the list is another user's public list.
 * @param {boolean} [props.isListSaved] - Whether that list is currently saved.
 * @param {Function} [props.onToggleSaveList] - Saves or unsaves the list.
 * @returns {import("react").ReactElement} List detail header.
 */
export default function ListDetailHeader({
  list,
  metaLabel,
  isMenuOpen,
  permissions,
  onBack,
  onOpenMenu,
  onEditList,
  onDeleteList,
  onRemoveSavedList,
  onAddNewsToList,
  canSaveList = false,
  isListSaved = false,
  onToggleSaveList,
}) {
  const { t } = useI18n();
  const displayName = getListDisplayName(list, t);
  return (
    <header className={styles.detailHeader}>
      <IconButton
        className={styles.backButton}
        icon="fa-solid fa-arrow-left"
        label={t("lists.backToLists")}
        onClick={onBack}
      />
      <div className={styles.headerContent}>
        <div className={styles.headerTopRow}>
          <div className={styles.headerText}>
            <h1 className={styles.detailTitle}>{displayName}</h1>
            <p className={styles.detailMeta}>{metaLabel}</p>
          </div>

          <div className={styles.headerActions}>
            {canSaveList ? (
              <button
                type="button"
                className={styles.listEntryMenuButton}
                aria-pressed={isListSaved}
                aria-label={
                  isListSaved
                    ? t("lists.unsaveList", { name: displayName }, `Remove ${displayName} from saved`)
                    : t("lists.saveList", { name: displayName }, `Save ${displayName}`)
                }
                onClick={onToggleSaveList}
              >
                <i className={isListSaved ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"} aria-hidden="true"></i>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={styles.listEntryMenuButton}
                  aria-label={t("common.moreOptions")}
                  aria-expanded={isMenuOpen}
                  onClick={(event) => {
                    event.stopPropagation();
                    onOpenMenu?.(list);
                  }}
                >
                  <i className="fa-solid fa-ellipsis-vertical"></i>
                </button>

                {isMenuOpen && (
                  <ListContextMenu
                    list={list}
                    permissions={permissions}
                    onAddPost={onAddNewsToList}
                    onEdit={onEditList}
                    onDelete={onDeleteList}
                    onRemoveSaved={onRemoveSavedList}
                    className={styles.contextMenu}
                    itemClassName={styles.contextMenuItem}
                    dangerItemClassName={styles.contextMenuItemDanger}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
